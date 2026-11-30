import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js'
import * as kv from './kv_store.tsx'
import * as linkedin from './linkedin.tsx'

const app = new Hono()

// Helper function to delay execution (for rate limiting)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Resend rate limit: 2 requests per second = 500ms minimum between requests
const RATE_LIMIT_DELAY = 600 // 600ms to be safe

app.use('*', logger(console.log))
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))

// Health check endpoint
app.get('/make-server-df0cc4d6/health', (c) => {
  const resendConfigured = !!Deno.env.get('RESEND_API_KEY')
  
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'Server is running',
    services: {
      resend: {
        configured: resendConfigured,
        status: resendConfigured ? 'API key present' : 'API key missing',
        note: resendConfigured ? 
          'Domain verification required at https://resend.com/domains before emails can send' : 
          'Configure RESEND_API_KEY environment variable'
      },
      newsletter: {
        status: 'active',
        subscriptions: 'working',
        emails: resendConfigured ? 'pending domain verification' : 'not configured'
      },
      database: {
        status: 'active',
        type: 'Supabase KV Store'
      }
    },
    nextSteps: resendConfigured ? [
      '1. Visit https://resend.com/domains',
      '2. Add and verify studiostills.io domain',
      '3. Add DNS records (SPF, DKIM, DMARC)',
      '4. Wait for verification (usually 5-10 minutes)',
      '5. Test by subscribing to newsletter'
    ] : [
      '1. Get Resend API key from https://resend.com/api-keys',
      '2. Add RESEND_API_KEY to environment variables',
      '3. Verify domain at https://resend.com/domains'
    ]
  })
})

// Route to handle user signup
app.post('/make-server-df0cc4d6/signup', async (c) => {
  console.log('User signup endpoint hit')
  
  try {
    // Parse request body
    let signupData;
    try {
      signupData = await c.req.json()
      console.log('Successfully parsed signup data:', Object.keys(signupData))
    } catch (parseError) {
      console.error('Error parsing request body:', parseError)
      return c.json({ 
        success: false, 
        error: 'Invalid JSON in request body' 
      }, 400)
    }
    
    // Validate required fields
    if (!signupData.email || !signupData.password || !signupData.firstName || !signupData.lastName) {
      console.error('Missing required fields')
      return c.json({ 
        success: false, 
        error: 'Missing required fields: email, password, firstName, and lastName are required' 
      }, 400)
    }

    // Validate consent for new signups
    if (!signupData.acceptedTerms || !signupData.acceptedPrivacy) {
      console.error('Consent not provided')
      return c.json({ 
        success: false, 
        error: 'You must accept the Terms of Service and Privacy Policy to create an account' 
      }, 400)
    }
    
    // Create Supabase client with service role key for user creation
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    
    // Create new user
    const { data, error } = await supabase.auth.admin.createUser({
      email: signupData.email,
      password: signupData.password,
      user_metadata: { 
        firstName: signupData.firstName,
        lastName: signupData.lastName,
        company: signupData.company || '',
        full_name: `${signupData.firstName} ${signupData.lastName}`,
        // Consent tracking
        accepted_terms: signupData.acceptedTerms || false,
        accepted_privacy: signupData.acceptedPrivacy || false,
        terms_accepted_at: signupData.termsAcceptedAt || new Date().toISOString(),
        privacy_accepted_at: signupData.privacyAcceptedAt || new Date().toISOString(),
        terms_version: '1.0',
        privacy_version: '1.0',
        // Account metadata
        account_created_at: new Date().toISOString(),
        account_source: 'website_signup'
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })
    
    if (error) {
      console.error('Error creating user:', error)
      return c.json({ 
        success: false, 
        error: error.message || 'Failed to create user account' 
      }, 400)
    }
    
    console.log('User created successfully:', data.user.id)
    
    return c.json({ 
      success: true, 
      message: 'Account created successfully!',
      userId: data.user.id
    })
    
  } catch (error) {
    console.error('Unexpected error creating user account:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Route to handle B2C intake form submissions
app.post('/make-server-df0cc4d6/submit-b2c-form', async (c) => {
  console.log('B2C form submission endpoint hit')
  
  try {
    // Parse request body
    let formData;
    try {
      formData = await c.req.json()
      console.log('Successfully parsed form data:', Object.keys(formData))
    } catch (parseError) {
      console.error('Error parsing request body:', parseError)
      return c.json({ 
        success: false, 
        error: 'Invalid JSON in request body' 
      }, 400)
    }
    
    // Validate required fields
    if (!formData.artistName || !formData.email) {
      console.error('Missing required fields')
      return c.json({ 
        success: false, 
        error: 'Missing required fields: artistName and email are required' 
      }, 400)
    }
    
    // Generate a unique submission ID
    const submissionId = `b2c_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    console.log('Generated submission ID:', submissionId)
    
    // Store the form data in the KV store
    try {
      await kv.set(submissionId, {
        ...formData,
        submittedAt: new Date().toISOString(),
        status: 'new'
      })
      console.log('Form data stored successfully')
    } catch (kvError) {
      console.error('Error storing form data:', kvError)
      return c.json({ 
        success: false, 
        error: 'Failed to store form data' 
      }, 500)
    }
    
    // Store in an index for easy retrieval
    try {
      const existingSubmissions = await kv.get('b2c_submissions_index') || []
      await kv.set('b2c_submissions_index', [...existingSubmissions, submissionId])
      console.log('Updated submissions index')
    } catch (indexError) {
      console.error('Error updating submissions index:', indexError)
      // Don't fail the entire request for this
    }
    
    // Send email notifications using Resend
    console.log('Attempting to send email notifications...')
    
    let emailStatus = 'not_attempted';
    let emailMessage = '';
    
    try {
      const resendApiKey = Deno.env.get('RESEND_API_KEY')
      if (!resendApiKey) {
        console.error('RESEND_API_KEY not found in environment variables')
        emailStatus = 'no_api_key';
        emailMessage = 'Resend API key not configured';
      } else {
        // Email 1: Send notification to alyssa@studiostills.io with form details
        const adminEmailPayload = {
          from: 'hello@studiostills.io',
          to: 'alyssa@studiostills.io',
          subject: `New Creative Project Inquiry from ${formData.artistName || 'Unknown'}`,
          html: generateB2CEmailHtml(formData)
        }
        
        const adminEmailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(adminEmailPayload),
        })
        
        const adminEmailResult = await adminEmailResponse.json()
        console.log('Admin notification email result:', adminEmailResult)
        
        // Wait to avoid rate limiting (Resend: 2 req/sec max)
        await delay(RATE_LIMIT_DELAY)
        
        // Email 2: Send confirmation to the form submitter from strategy@studiostills.io
        const confirmationEmailPayload = {
          from: 'strategy@studiostills.io',
          to: formData.email,
          subject: 'Thank You for Your Creative Project Inquiry - RECKLYSS Studios',
          html: generateB2CConfirmationEmailHtml(formData)
        }
        
        const confirmationEmailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(confirmationEmailPayload),
        })
        
        const confirmationEmailResult = await confirmationEmailResponse.json()
        console.log('Confirmation email result:', confirmationEmailResult)
        
        // Check results of both emails
        if (adminEmailResponse.ok && confirmationEmailResponse.ok) {
          console.log('Both emails sent successfully')
          emailStatus = 'sent';
          emailMessage = 'Admin notification and confirmation emails sent successfully';
        } else if (adminEmailResponse.ok) {
          console.log('Admin email sent, but confirmation email failed')
          emailStatus = 'partial';
          emailMessage = `Admin notified, but confirmation email failed: ${confirmationEmailResult.message || 'Unknown error'}`;
        } else if (confirmationEmailResponse.ok) {
          console.log('Confirmation email sent, but admin notification failed')
          emailStatus = 'partial';
          emailMessage = `Confirmation sent, but admin notification failed: ${adminEmailResult.message || 'Unknown error'}`;
        } else {
          console.error('Both emails failed')
          emailStatus = 'failed';
          emailMessage = `Both emails failed. Admin: ${adminEmailResult.message || 'Unknown'}. Confirmation: ${confirmationEmailResult.message || 'Unknown'}`;
        }
      }
    } catch (emailError) {
      console.error('Error sending emails:', emailError)
      emailStatus = 'error';
      emailMessage = `Email error: ${emailError.message}`;
      // Don't fail the entire request for email errors
    }
    
    return c.json({ 
      success: true, 
      submissionId,
      message: 'Form submitted successfully! You will receive a response within 24 hours.',
      emailStatus,
      emailMessage
    })
    
  } catch (error) {
    console.error('Unexpected error processing B2C form submission:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Route to get all B2C form submissions (for admin use)
app.get('/make-server-df0cc4d6/b2c-submissions', async (c) => {
  try {
    const submissionIds = await kv.get('b2c_submissions_index') || []
    const submissions = await kv.mget(submissionIds)
    
    return c.json({ 
      success: true, 
      submissions: submissions.map((submission, index) => ({
        id: submissionIds[index],
        ...submission
      }))
    })
  } catch (error) {
    console.error('Error fetching B2C submissions:', error)
    return c.json({ success: false, error: 'Failed to fetch B2C submissions' }, 500)
  }
})

// Route to get all form submissions (for admin use)
app.get('/make-server-df0cc4d6/b2b-submissions', async (c) => {
  try {
    const submissionIds = await kv.get('b2b_submissions_index') || []
    const submissions = await kv.mget(submissionIds)
    
    return c.json({ 
      success: true, 
      submissions: submissions.map((submission, index) => ({
        id: submissionIds[index],
        ...submission
      }))
    })
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return c.json({ success: false, error: 'Failed to fetch submissions' }, 500)
  }
})

function generateB2CEmailHtml(formData: any): string {
  const formatBudget = (budget: number[]) => {
    if (!budget || budget.length === 0) return 'Not specified'
    return `$${budget[0].toLocaleString()}`
  }
  
  const formatArray = (arr: string[]) => {
    if (!arr || arr.length === 0) return 'None selected'
    return arr.join(', ')
  }
  
  return `
    <html>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 700px; margin: 0 auto; padding: 20px; background: #ffffff;">
          <div style="text-align: center; padding: 20px 0; border-bottom: 3px solid #7c3aed;">
            <h1 style="color: #7c3aed; margin: 0; font-size: 28px;">New Creative Project Inquiry</h1>
            <p style="color: #6b7280; margin: 10px 0 0 0;">RECKLYSS Studios</p>
          </div>
          
          <div style="margin: 30px 0;">
            <h2 style="color: #7c3aed; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🎵 Artist/Brand Identity</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; width: 30%; font-weight: bold;">Artist/Brand Name:</td><td>${formData.artistName || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Real Name:</td><td>${formData.realName || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Project Type:</td><td>${formData.projectType || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Genre/Category:</td><td>${formData.genre || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Current Stage:</td><td>${formData.currentStage || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Location:</td><td>${formData.location || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Email:</td><td>${formData.email || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Phone:</td><td>${formData.phone || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Website:</td><td>${formData.website || 'Not provided'}</td></tr>
              </table>
            </div>
            
            ${formData.socialMedia && formData.socialMedia.length > 0 ? `
            <div style="margin-bottom: 20px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Social Media Presence:</h4>
              <div style="background: #f3e8ff; padding: 15px; border-radius: 6px; border-left: 4px solid #7c3aed;">
                ${formatArray(formData.socialMedia)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #7c3aed; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🎨 Creative Vision</h2>
            
            ${formData.brandPersonality && formData.brandPersonality.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Brand Personality:</h4>
              <div style="background: #ddd6fe; padding: 15px; border-radius: 6px; border-left: 4px solid #7c3aed;">
                ${formatArray(formData.brandPersonality)}
              </div>
            </div>
            ` : ''}
            
            ${formData.aestheticPreferences && formData.aestheticPreferences.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Aesthetic Preferences:</h4>
              <div style="background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b;">
                ${formatArray(formData.aestheticPreferences)}
              </div>
            </div>
            ` : ''}
            
            ${formData.targetMood ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Target Mood/Feeling:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0ea5e9;">
                ${formData.targetMood}
              </div>
            </div>
            ` : ''}
            
            ${formData.colorPreferences ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Color Preferences:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0ea5e9;">
                ${formData.colorPreferences}
              </div>
            </div>
            ` : ''}
            
            ${formData.inspiredBy ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Inspirations:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0ea5e9;">
                ${formData.inspiredBy}
              </div>
            </div>
            ` : ''}
            
            ${formData.brandStory ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Brand Story:</h4>
              <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; border-left: 4px solid #059669;">
                ${formData.brandStory}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #7c3aed; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🎯 Audience & Goals</h2>
            
            ${formData.targetAudience ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Target Audience:</h4>
              <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; border-left: 4px solid #059669;">
                ${formData.targetAudience}
              </div>
            </div>
            ` : ''}
            
            ${formData.audienceAge && formData.audienceAge.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Target Age Groups:</h4>
              <div style="background: #ecfdf5; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.audienceAge)}
              </div>
            </div>
            ` : ''}
            
            ${formData.audiencePlatforms && formData.audiencePlatforms.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Primary Platforms:</h4>
              <div style="background: #ede9fe; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.audiencePlatforms)}
              </div>
            </div>
            ` : ''}
            
            ${formData.currentFollowing ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Current Following:</h4>
              <div style="background: #f8fafc; padding: 15px; border-radius: 6px;">
                ${formData.currentFollowing}
              </div>
            </div>
            ` : ''}
            
            ${formData.goals && formData.goals.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Primary Goals:</h4>
              <div style="background: #fef3c7; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.goals)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #7c3aed; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">⚡ Services & Requirements</h2>
            
            ${formData.servicesNeeded && formData.servicesNeeded.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Services Needed:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.servicesNeeded)}
              </div>
            </div>
            ` : ''}
            
            ${formData.priorityServices ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Top Priority Service:</h4>
              <div style="background: #fef2f2; padding: 15px; border-radius: 6px; border-left: 4px solid #dc2626;">
                ${formData.priorityServices}
              </div>
            </div>
            ` : ''}
            
            ${formData.contentNeeds && formData.contentNeeds.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Content Needs:</h4>
              <div style="background: #ede9fe; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.contentNeeds)}
              </div>
            </div>
            ` : ''}
            
            ${formData.timelineUrgency ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Timeline Urgency:</h4>
              <div style="background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b;">
                ${formData.timelineUrgency}
              </div>
            </div>
            ` : ''}
            
            ${formData.audioNeeds && formData.audioNeeds.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Audio Needs:</h4>
              <div style="background: #f3e8ff; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.audioNeeds)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #7c3aed; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">💰 Budget & Timeline</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; width: 30%; font-weight: bold;">Budget Range:</td><td>${formatBudget(formData.budget)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Timeline:</td><td>${formData.timeline || 'Not specified'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Launch Date:</td><td>${formData.launchDate || 'Not specified'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Working Style:</td><td>${formData.workStyle || 'Not specified'}</td></tr>
              </table>
            </div>
            
            ${formData.deliverables && formData.deliverables.length > 0 ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Expected Deliverables:</h4>
              <div style="background: #ecfdf5; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.deliverables)}
              </div>
            </div>
            ` : ''}
            
            ${formData.ongoingNeeds && formData.ongoingNeeds.length > 0 ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Ongoing Support Needs:</h4>
              <div style="background: #f3e8ff; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.ongoingNeeds)}
              </div>
            </div>
            ` : ''}
          </div>
          
          <div style="margin-top: 40px; padding: 20px; background: linear-gradient(135deg, #7c3aed, #0ea5e9); border-radius: 12px; text-align: center; color: white;">
            <h3 style="margin: 0 0 10px 0; color: white;">📅 Submission Details</h3>
            <p style="margin: 0; opacity: 0.9;">
              <strong>Submitted:</strong> ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
            </p>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 14px;">
              Response expected within 24 hours
            </p>
          </div>
        </div>
      </body>
    </html>
  `
}

function generateB2BEmailHtml(formData: any): string {
  const formatBudget = (budget: number[]) => {
    if (!budget || budget.length === 0) return 'Not specified'
    return `${budget[0].toLocaleString()}`
  }
  
  const formatArray = (arr: string[]) => {
    if (!arr || arr.length === 0) return 'None selected'
    return arr.join(', ')
  }
  
  return `
    <html>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 700px; margin: 0 auto; padding: 20px; background: #ffffff;">
          <div style="text-align: center; padding: 20px 0; border-bottom: 3px solid #059669;">
            <h1 style="color: #1e40af; margin: 0; font-size: 28px;">New B2B Strategy Inquiry</h1>
            <p style="color: #6b7280; margin: 10px 0 0 0;">RECKLYSS Studios & Studio Stills</p>
          </div>
          
          <div style="margin: 30px 0;">
            <h2 style="color: #059669; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🏢 Business Fundamentals</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; width: 30%; font-weight: bold;">Company:</td><td>${formData.companyName || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Industry:</td><td>${formData.industry || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Company Size:</td><td>${formData.companySize || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Website:</td><td>${formData.website || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Contact:</td><td>${formData.primaryContact || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Email:</td><td>${formData.email || 'Not provided'}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Phone:</td><td>${formData.phone || 'Not provided'}</td></tr>
              </table>
            </div>
            
            ${formData.businessGoals && formData.businessGoals.length > 0 ? `
            <div style="margin-bottom: 20px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Business Goals:</h4>
              <div style="background: #ecfdf5; padding: 15px; border-radius: 6px; border-left: 4px solid #059669;">
                ${formatArray(formData.businessGoals)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #059669; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🎨 Brand Identity</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; width: 30%; font-weight: bold;">Brand Status:</td><td>${formData.currentBrandStatus || 'Not specified'}</td></tr>
              </table>
            </div>
            
            ${formData.brandChallenges && formData.brandChallenges.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Brand Challenges:</h4>
              <div style="background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b;">
                ${formatArray(formData.brandChallenges)}
              </div>
            </div>
            ` : ''}
            
            ${formData.brandPersonality && formData.brandPersonality.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Desired Brand Personality:</h4>
              <div style="background: #ddd6fe; padding: 15px; border-radius: 6px; border-left: 4px solid #7c3aed;">
                ${formatArray(formData.brandPersonality)}
              </div>
            </div>
            ` : ''}
            
            ${formData.brandValues ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Core Values:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0ea5e9;">
                ${formData.brandValues}
              </div>
            </div>
            ` : ''}
            
            ${formData.brandVision ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Brand Vision:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0ea5e9;">
                ${formData.brandVision}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #059669; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">🎯 Target Market</h2>
            
            ${formData.targetAudience ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Primary Target Audience:</h4>
              <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; border-left: 4px solid #059669;">
                ${formData.targetAudience}
              </div>
            </div>
            ` : ''}
            
            ${formData.audienceDemographics && formData.audienceDemographics.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Target Demographics:</h4>
              <div style="background: #ecfdf5; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.audienceDemographics)}
              </div>
            </div>
            ` : ''}
            
            ${formData.customerPainPoints ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Customer Pain Points:</h4>
              <div style="background: #fef2f2; padding: 15px; border-radius: 6px; border-left: 4px solid #dc2626;">
                ${formData.customerPainPoints}
              </div>
            </div>
            ` : ''}
            
            ${formData.marketingChannels && formData.marketingChannels.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Current Marketing Channels:</h4>
              <div style="background: #ede9fe; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.marketingChannels)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #059669; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">⚡ Services & Goals</h2>
            
            ${formData.primaryServices && formData.primaryServices.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Primary Services:</h4>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.primaryServices)}
              </div>
            </div>
            ` : ''}
            
            ${formData.marketingGoals && formData.marketingGoals.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Marketing Goals:</h4>
              <div style="background: #fef3c7; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.marketingGoals)}
              </div>
            </div>
            ` : ''}
          </div>

          <div style="margin: 30px 0;">
            <h2 style="color: #059669; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 20px;">💰 Investment & Timeline</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; width: 30%; font-weight: bold;">Project Budget:</td><td>${formatBudget(formData.projectBudget)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Marketing Budget:</td><td>${formatBudget(formData.marketingBudget)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Timeline:</td><td>${formData.timeline || 'Not specified'}</td></tr>
              </table>
            </div>
            
            ${formData.deliverables && formData.deliverables.length > 0 ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #374151; margin-bottom: 10px;">Expected Deliverables:</h4>
              <div style="background: #ecfdf5; padding: 15px; border-radius: 6px;">
                ${formatArray(formData.deliverables)}
              </div>
            </div>
            ` : ''}
          </div>
          
          <div style="margin-top: 40px; padding: 20px; background: linear-gradient(135deg, #1e40af, #059669); border-radius: 12px; text-align: center; color: white;">
            <h3 style="margin: 0 0 10px 0; color: white;">📅 Submission Details</h3>
            <p style="margin: 0; opacity: 0.9;">
              <strong>Submitted:</strong> ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
            </p>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 14px;">
              Response expected within 24 hours
            </p>
          </div>
        </div>
      </body>
    </html>
  `
}

// ============== BLOG MANAGEMENT ROUTES ==============

// Get all blog posts (public)
app.get('/make-server-df0cc4d6/blog/posts', async (c) => {
  console.log('Fetching all blog posts')
  
  try {
    const postIds = await kv.get('blog_posts_index') || []
    const posts = await kv.mget(postIds)
    
    // Check for scheduled posts that should now be published
    const now = new Date()
    for (let i = 0; i < posts.length; i++) {
      const post = posts[i]
      if (post.status === 'scheduled' && post.scheduledFor) {
        const scheduledDate = new Date(post.scheduledFor)
        if (scheduledDate <= now) {
          // Publish the post
          const updatedPost = {
            ...post,
            published: true,
            status: 'published',
            publishedAt: scheduledDate.toISOString(),
            updatedAt: now.toISOString()
          }
          await kv.set(postIds[i], updatedPost)
          posts[i] = updatedPost
        }
      }
    }
    
    // Sort by published date (newest first)
    const sortedPosts = posts
      .map((post, index) => ({
        id: postIds[index],
        ...post
      }))
      .filter(post => post.published) // Only show published posts
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    
    return c.json({ 
      success: true, 
      posts: sortedPosts
    })
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    return c.json({ success: false, error: 'Failed to fetch blog posts' }, 500)
  }
})

// Get all posts including drafts (admin only)
app.get('/make-server-df0cc4d6/blog/admin/posts', async (c) => {
  console.log('Fetching all posts (admin)')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to fetch admin posts')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to access admin posts')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const postIds = await kv.get('blog_posts_index') || []
    const posts = await kv.mget(postIds)
    
    // Sort by updated date (newest first) and include all posts
    const sortedPosts = posts
      .map((post, index) => ({
        id: postIds[index],
        ...post
      }))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    
    return c.json({ 
      success: true, 
      posts: sortedPosts
    })
  } catch (error) {
    console.error('Error fetching admin posts:', error)
    return c.json({ success: false, error: 'Failed to fetch admin posts' }, 500)
  }
})

// Get all posts including drafts (admin only)
app.get('/make-server-df0cc4d6/blog/admin/posts', async (c) => {
  console.log('Fetching all posts (admin)')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to fetch admin posts')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const postIds = await kv.get('blog_posts_index') || []
    const posts = await kv.mget(postIds)
    
    // Return all posts with their IDs and status
    const allPosts = posts
      .map((post, index) => ({
        id: postIds[index],
        ...post
      }))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    
    return c.json({ 
      success: true, 
      posts: allPosts
    })
  } catch (error) {
    console.error('Error fetching admin posts:', error)
    return c.json({ success: false, error: 'Failed to fetch posts' }, 500)
  }
})

// Get single blog post by ID (public)
app.get('/make-server-df0cc4d6/blog/posts/:id', async (c) => {
  const postId = c.req.param('id')
  console.log('Fetching blog post:', postId)
  
  try {
    const post = await kv.get(postId)
    
    if (!post) {
      return c.json({ success: false, error: 'Post not found' }, 404)
    }
    
    // Increment view count
    const viewCount = (post.views || 0) + 1
    await kv.set(postId, { ...post, views: viewCount })
    
    return c.json({ 
      success: true, 
      post: {
        id: postId,
        ...post,
        views: viewCount
      }
    })
  } catch (error) {
    console.error('Error fetching blog post:', error)
    return c.json({ success: false, error: 'Failed to fetch blog post' }, 500)
  }
})

// Get blog post by slug (public)
app.get('/make-server-df0cc4d6/blog/slug/:slug', async (c) => {
  const slug = c.req.param('slug')
  console.log('Fetching blog post by slug:', slug)
  
  try {
    const postIds = await kv.get('blog_posts_index') || []
    const posts = await kv.mget(postIds)
    
    const postIndex = posts.findIndex(post => post.slug === slug)
    
    if (postIndex === -1) {
      return c.json({ success: false, error: 'Post not found' }, 404)
    }
    
    const postId = postIds[postIndex]
    const post = posts[postIndex]
    
    // Increment view count
    const viewCount = (post.views || 0) + 1
    await kv.set(postId, { ...post, views: viewCount })
    
    return c.json({ 
      success: true, 
      post: {
        id: postId,
        ...post,
        views: viewCount
      }
    })
  } catch (error) {
    console.error('Error fetching blog post by slug:', error)
    return c.json({ success: false, error: 'Failed to fetch blog post' }, 500)
  }
})

// Create new blog post (protected)
app.post('/make-server-df0cc4d6/blog/posts', async (c) => {
  console.log('Creating new blog post')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to create blog post')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to create blog post:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const postData = await c.req.json()
    
    // Validate required fields
    if (!postData.title || !postData.content) {
      return c.json({ 
        success: false, 
        error: 'Missing required fields: title and content are required' 
      }, 400)
    }
    
    // Generate post ID and slug
    const postId = `blog_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const slug = postData.slug || generateSlug(postData.title)
    
    // Create post object
    const post = {
      title: postData.title,
      slug,
      content: postData.content,
      excerpt: postData.excerpt || '',
      coverImage: postData.coverImage || '',
      category: postData.category || 'General',
      tags: postData.tags || [],
      author: {
        id: user.id,
        name: user.user_metadata?.full_name || user.email,
        email: user.email
      },
      published: postData.published || false,
      status: postData.status || 'draft',
      scheduledFor: postData.scheduledFor || null,
      scheduledDate: postData.scheduledFor || null, // Alias for cron job compatibility
      autoPostLinkedIn: postData.autoPostLinkedIn !== false, // Default to true
      publishedAt: postData.published ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      likes: 0,
      shares: 0
    }
    
    // Store the post
    await kv.set(postId, post)
    
    // Update index
    const existingPosts = await kv.get('blog_posts_index') || []
    await kv.set('blog_posts_index', [...existingPosts, postId])
    
    console.log('Blog post created successfully:', postId)
    
    // If published immediately and LinkedIn auto-post is enabled, post to LinkedIn
    if (postData.published && post.autoPostLinkedIn) {
      console.log('📝 Auto-posting to LinkedIn:', post.title)
      
      const linkedInText = linkedin.generateLinkedInPostText({
        title: post.title,
        excerpt: post.excerpt,
        slug: post.slug,
        category: post.category,
        tags: post.tags
      })
      
      const linkedInResult = await linkedin.postToLinkedIn(linkedInText)
      
      if (linkedInResult.success) {
        console.log('✅ Posted to LinkedIn successfully')
        // Update post with LinkedIn info
        await kv.set(postId, {
          ...post,
          linkedInPosted: true,
          linkedInPostedAt: new Date().toISOString()
        })
      } else {
        console.error('❌ Failed to post to LinkedIn:', linkedInResult.error)
      }
    }
    
    return c.json({ 
      success: true, 
      message: 'Post created successfully',
      postId,
      post
    })
    
  } catch (error) {
    console.error('Error creating blog post:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Update blog post (protected)
app.put('/make-server-df0cc4d6/blog/posts/:id', async (c) => {
  const postId = c.req.param('id')
  console.log('Updating blog post:', postId)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to update blog post')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to update blog post:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const existingPost = await kv.get(postId)
    
    if (!existingPost) {
      return c.json({ success: false, error: 'Post not found' }, 404)
    }
    
    const updates = await c.req.json()
    
    // Update post object
    const updatedPost = {
      ...existingPost,
      ...updates,
      updatedAt: new Date().toISOString(),
      // If publishing for the first time, set publishedAt
      publishedAt: (!existingPost.published && updates.published) 
        ? new Date().toISOString() 
        : existingPost.publishedAt,
      // Update scheduledDate alias if scheduledFor is updated
      scheduledDate: updates.scheduledFor !== undefined ? updates.scheduledFor : existingPost.scheduledDate
    }
    
    await kv.set(postId, updatedPost)
    
    console.log('Blog post updated successfully:', postId)
    
    // If this is being published for the first time and LinkedIn auto-post is enabled, post to LinkedIn
    const isBeingPublished = !existingPost.published && updates.published
    const shouldAutoPost = updatedPost.autoPostLinkedIn !== false
    const notAlreadyPosted = !updatedPost.linkedInPosted
    
    if (isBeingPublished && shouldAutoPost && notAlreadyPosted) {
      console.log('📝 Auto-posting to LinkedIn:', updatedPost.title)
      
      const linkedInText = linkedin.generateLinkedInPostText({
        title: updatedPost.title,
        excerpt: updatedPost.excerpt,
        slug: updatedPost.slug,
        category: updatedPost.category,
        tags: updatedPost.tags
      })
      
      const linkedInResult = await linkedin.postToLinkedIn(linkedInText)
      
      if (linkedInResult.success) {
        console.log('✅ Posted to LinkedIn successfully')
        // Update post with LinkedIn info
        const finalPost = {
          ...updatedPost,
          linkedInPosted: true,
          linkedInPostedAt: new Date().toISOString()
        }
        await kv.set(postId, finalPost)
        
        return c.json({ 
          success: true, 
          message: 'Post updated and posted to LinkedIn successfully',
          post: finalPost
        })
      } else {
        console.error('❌ Failed to post to LinkedIn:', linkedInResult.error)
      }
    }
    
    return c.json({ 
      success: true, 
      message: 'Post updated successfully',
      post: updatedPost
    })
    
  } catch (error) {
    console.error('Error updating blog post:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Delete blog post (protected)
app.delete('/make-server-df0cc4d6/blog/posts/:id', async (c) => {
  const postId = c.req.param('id')
  console.log('Deleting blog post:', postId)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to delete blog post')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to delete blog post:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Remove from KV store
    await kv.del(postId)
    
    // Update index
    const existingPosts = await kv.get('blog_posts_index') || []
    await kv.set('blog_posts_index', existingPosts.filter(id => id !== postId))
    
    console.log('Blog post deleted successfully:', postId)
    
    return c.json({ 
      success: true, 
      message: 'Post deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting blog post:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Like a blog post (public, tracked by IP or user)
app.post('/make-server-df0cc4d6/blog/posts/:id/like', async (c) => {
  const postId = c.req.param('id')
  console.log('Liking blog post:', postId)
  
  try {
    const post = await kv.get(postId)
    
    if (!post) {
      return c.json({ success: false, error: 'Post not found' }, 404)
    }
    
    // Increment likes
    const likes = (post.likes || 0) + 1
    await kv.set(postId, { ...post, likes })
    
    return c.json({ 
      success: true, 
      likes
    })
  } catch (error) {
    console.error('Error liking blog post:', error)
    return c.json({ success: false, error: 'Failed to like post' }, 500)
  }
})

// Track share (public)
app.post('/make-server-df0cc4d6/blog/posts/:id/share', async (c) => {
  const postId = c.req.param('id')
  console.log('Tracking share for blog post:', postId)
  
  try {
    const post = await kv.get(postId)
    
    if (!post) {
      return c.json({ success: false, error: 'Post not found' }, 404)
    }
    
    // Increment shares
    const shares = (post.shares || 0) + 1
    await kv.set(postId, { ...post, shares })
    
    return c.json({ 
      success: true, 
      shares
    })
  } catch (error) {
    console.error('Error tracking share:', error)
    return c.json({ success: false, error: 'Failed to track share' }, 500)
  }
})

// Helper function to generate URL-friendly slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// ============== TESTIMONIALS MANAGEMENT ROUTES ==============

// Get all testimonials (public, or all if authenticated admin)
app.get('/make-server-df0cc4d6/testimonials', async (c) => {
  console.log('Fetching all testimonials')
  
  try {
    // Check if requesting all testimonials (admin only)
    const includeAll = c.req.query('all') === 'true'
    let isAuthenticated = false
    
    if (includeAll) {
      const accessToken = c.req.header('Authorization')?.split(' ')[1]
      if (accessToken) {
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL'),
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
        )
        const { data: { user } } = await supabase.auth.getUser(accessToken)
        isAuthenticated = !!user
      }
    }
    
    const testimonialIds = await kv.get('testimonials_index') || []
    const testimonials = await kv.mget(testimonialIds)
    
    // Sort by created date (newest first) and filter published only (unless authenticated)
    const sortedTestimonials = testimonials
      .map((testimonial, index) => ({
        id: testimonialIds[index],
        ...testimonial
      }))
      .filter(testimonial => isAuthenticated ? true : testimonial.published)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    
    return c.json({ 
      success: true, 
      testimonials: sortedTestimonials
    })
  } catch (error) {
    console.error('Error fetching testimonials:', error)
    return c.json({ success: false, error: 'Failed to fetch testimonials' }, 500)
  }
})

// Get single testimonial by ID (public)
app.get('/make-server-df0cc4d6/testimonials/:id', async (c) => {
  const testimonialId = c.req.param('id')
  console.log('Fetching testimonial:', testimonialId)
  
  try {
    const testimonial = await kv.get(testimonialId)
    
    if (!testimonial) {
      return c.json({ success: false, error: 'Testimonial not found' }, 404)
    }
    
    return c.json({ 
      success: true, 
      testimonial: {
        id: testimonialId,
        ...testimonial
      }
    })
  } catch (error) {
    console.error('Error fetching testimonial:', error)
    return c.json({ success: false, error: 'Failed to fetch testimonial' }, 500)
  }
})

// Create new testimonial (protected)
app.post('/make-server-df0cc4d6/testimonials', async (c) => {
  console.log('Creating new testimonial')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to create testimonial')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to create testimonial:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const testimonialData = await c.req.json()
    
    // Validate required fields
    if (!testimonialData.clientName || !testimonialData.company) {
      return c.json({ 
        success: false, 
        error: 'Missing required fields: clientName and company are required' 
      }, 400)
    }
    
    // Generate testimonial ID
    const testimonialId = `testimonial_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Create testimonial object
    const testimonial = {
      clientName: testimonialData.clientName,
      company: testimonialData.company,
      title: testimonialData.title || '',
      industry: testimonialData.industry || 'General',
      serviceType: testimonialData.serviceType || [],
      testimonialText: testimonialData.testimonialText || '',
      caseStudyTitle: testimonialData.caseStudyTitle || '',
      caseStudyContent: testimonialData.caseStudyContent || '',
      metrics: {
        roiIncrease: testimonialData.metrics?.roiIncrease || null,
        leadIncrease: testimonialData.metrics?.leadIncrease || null,
        timeSavings: testimonialData.metrics?.timeSavings || null,
        revenueGrowth: testimonialData.metrics?.revenueGrowth || null,
        customMetric: testimonialData.metrics?.customMetric || null
      },
      logo: testimonialData.logo || '',
      image: testimonialData.image || '',
      featured: testimonialData.featured || false,
      published: testimonialData.published || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    // Store the testimonial
    await kv.set(testimonialId, testimonial)
    
    // Update index
    const existingTestimonials = await kv.get('testimonials_index') || []
    await kv.set('testimonials_index', [...existingTestimonials, testimonialId])
    
    console.log('Testimonial created successfully:', testimonialId)
    
    return c.json({ 
      success: true, 
      message: 'Testimonial created successfully',
      testimonialId,
      testimonial
    })
    
  } catch (error) {
    console.error('Error creating testimonial:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Update testimonial (protected)
app.put('/make-server-df0cc4d6/testimonials/:id', async (c) => {
  const testimonialId = c.req.param('id')
  console.log('Updating testimonial:', testimonialId)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to update testimonial')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to update testimonial:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const existingTestimonial = await kv.get(testimonialId)
    
    if (!existingTestimonial) {
      return c.json({ success: false, error: 'Testimonial not found' }, 404)
    }
    
    const updates = await c.req.json()
    
    // Update testimonial object
    const updatedTestimonial = {
      ...existingTestimonial,
      ...updates,
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(testimonialId, updatedTestimonial)
    
    console.log('Testimonial updated successfully:', testimonialId)
    
    return c.json({ 
      success: true, 
      message: 'Testimonial updated successfully',
      testimonial: updatedTestimonial
    })
    
  } catch (error) {
    console.error('Error updating testimonial:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Delete testimonial (protected)
app.delete('/make-server-df0cc4d6/testimonials/:id', async (c) => {
  const testimonialId = c.req.param('id')
  console.log('Deleting testimonial:', testimonialId)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to delete testimonial')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to delete testimonial:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Remove from KV store
    await kv.del(testimonialId)
    
    // Update index
    const existingTestimonials = await kv.get('testimonials_index') || []
    await kv.set('testimonials_index', existingTestimonials.filter(id => id !== testimonialId))
    
    console.log('Testimonial deleted successfully:', testimonialId)
    
    return c.json({ 
      success: true, 
      message: 'Testimonial deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting testimonial:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Reorder testimonials within a section (protected)
app.post('/make-server-df0cc4d6/testimonials/reorder', async (c) => {
  console.log('Reordering testimonials')
  
  try {
    // Verify user is authenticated and has admin access
    const authHeader = c.req.header('Authorization')
    if (!authHeader) {
      return c.json({ success: false, error: 'Unauthorized - Missing token' }, 401)
    }
    
    const token = authHeader.replace('Bearer ', '')
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      console.error('Auth error during testimonial reorder:', authError)
      return c.json({ success: false, error: 'Unauthorized - Invalid token' }, 401)
    }
    
    // Check if user is admin
    const adminEmail = 'alyssa@studiostills.io'
    if (user.email !== adminEmail) {
      return c.json({ success: false, error: 'Forbidden - Admin access required' }, 403)
    }
    
    const { section, testimonialIds } = await c.req.json()
    
    if (!section || !Array.isArray(testimonialIds)) {
      return c.json({ success: false, error: 'Invalid request - section and testimonialIds required' }, 400)
    }
    
    // Get all testimonials
    const allTestimonialIds = await kv.get('testimonials_index') || []
    const allTestimonials = await kv.mget(allTestimonialIds)
    
    // Create a map of testimonial ID to testimonial data
    const testimonialMap = new Map()
    allTestimonialIds.forEach((id, index) => {
      if (allTestimonials[index]) {
        testimonialMap.set(id, allTestimonials[index])
      }
    })
    
    // Filter testimonials by section
    const getSectionFilter = (t: any) => {
      if (section === 'featured') return t.featured && t.published
      if (section === 'published') return t.published && !t.featured
      return !t.published
    }
    
    // Get the testimonials not in this section (preserve their order)
    const otherTestimonials = allTestimonialIds.filter(id => {
      const t = testimonialMap.get(id)
      return t && !getSectionFilter(t)
    })
    
    // Combine: reordered section + other testimonials
    const newOrderedIds = [...testimonialIds, ...otherTestimonials]
    
    // Save the new order
    await kv.set('testimonials_index', newOrderedIds)
    
    console.log('Testimonials reordered successfully for section:', section)
    
    return c.json({ 
      success: true, 
      message: 'Testimonials reordered successfully'
    })
    
  } catch (error) {
    console.error('Error reordering testimonials:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// ============== NEWSLETTER MANAGEMENT ROUTES ==============
// 
// IMPORTANT: Email Domain Setup Required
// ==========================================
// To send emails from hello@studiostills.io, you MUST verify your domain in Resend:
// 1. Go to https://resend.com/domains
// 2. Click "Add Domain"
// 3. Add "studiostills.io"
// 4. Follow Resend's instructions to add DNS records (TXT, MX, etc.)
// 5. Wait for verification (usually takes a few minutes)
//
// Until the domain is verified, newsletter subscriptions will still work,
// but welcome emails and newsletter sends will fail with a "domain is not verified" error.
//
// The RESEND_API_KEY environment variable is already configured.
// ==========================================

// Subscribe to newsletter (public)
app.post('/make-server-df0cc4d6/newsletter/subscribe', async (c) => {
  console.log('Newsletter subscription endpoint hit')
  
  try {
    const { email, name, source } = await c.req.json()
    
    // Validate email
    if (!email || !email.includes('@')) {
      return c.json({ 
        success: false, 
        error: 'Valid email address is required' 
      }, 400)
    }
    
    // Check if already subscribed
    const existingSubscribers = await kv.get('newsletter_subscribers') || []
    const alreadySubscribed = existingSubscribers.some(
      (sub: any) => sub.email.toLowerCase() === email.toLowerCase()
    )
    
    if (alreadySubscribed) {
      return c.json({ 
        success: false, 
        error: 'This email is already subscribed' 
      }, 400)
    }
    
    // Create subscriber object
    const subscriber = {
      email: email.toLowerCase(),
      name: name || '',
      source: source || 'website',
      subscribedAt: new Date().toISOString(),
      active: true
    }
    
    // Add to subscribers list
    await kv.set('newsletter_subscribers', [...existingSubscribers, subscriber])
    
    // Send welcome email using Resend (optional - subscription succeeds either way)
    let emailStatus = 'pending'
    let emailNote = null
    
    try {
      const resendApiKey = Deno.env.get('RESEND_API_KEY')
      
      if (resendApiKey) {
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Studio Stills <hello@studiostills.io>',
            to: [email],
            subject: 'Welcome to Studio Stills Articles',
            html: await generateWelcomeEmail(name || email)
          }),
        })
        
        if (!resendResponse.ok) {
          const errorData = await resendResponse.json()
          
          // Check if it's a domain verification error
          if (errorData.message && errorData.message.includes('domain is not verified')) {
            emailStatus = 'domain_not_verified'
            emailNote = 'Welcome email pending: Domain verification required at https://resend.com/domains'
            
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            console.log('✅ NEWSLETTER SUBSCRIPTION: SUCCESS')
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            console.log('📧 Email:', email)
            console.log('💾 Saved to database: YES')
            console.log('✉️  Welcome email: PENDING (domain not verified)')
            console.log('')
            console.log('⚠️  This is NOT an error - the system is working correctly!')
            console.log('📝 Action needed: Verify studiostills.io at https://resend.com/domains')
            console.log('⏱️  Time required: ~5 minutes')
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          } else {
            emailStatus = 'failed'
            emailNote = 'Welcome email could not be sent, but your subscription is active'
            console.error('❌ Welcome email failed (unexpected error):', errorData.message)
            console.log('✅ Subscription still saved successfully')
          }
        } else {
          emailStatus = 'sent'
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          console.log('✅ NEWSLETTER SUBSCRIPTION: COMPLETE')
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          console.log('📧 Email:', email)
          console.log('💾 Database: SAVED')
          console.log('✉️  Welcome email: SENT')
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        }
      } else {
        emailStatus = 'no_api_key'
        emailNote = 'Welcome email not configured'
        console.warn('RESEND_API_KEY not configured - skipping welcome email')
      }
    } catch (emailError) {
      emailStatus = 'error'
      emailNote = 'Welcome email encountered an error, but your subscription is active'
      console.error('Error sending welcome email:', emailError)
    }
    
    if (emailStatus !== 'domain_not_verified') {
      console.log('✅ Newsletter subscription processed:', email, '| Email status:', emailStatus)
    }
    
    return c.json({ 
      success: true, 
      message: 'Successfully subscribed to newsletter!',
      subscriber,
      emailStatus,
      emailNote
    })
    
  } catch (error) {
    console.error('Error subscribing to newsletter:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Get all subscribers (protected)
app.get('/make-server-df0cc4d6/newsletter/subscribers', async (c) => {
  console.log('Fetching newsletter subscribers')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to view subscribers')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const subscribers = await kv.get('newsletter_subscribers') || []
    
    return c.json({ 
      success: true, 
      subscribers,
      count: subscribers.length,
      activeCount: subscribers.filter((s: any) => s.active).length
    })
    
  } catch (error) {
    console.error('Error fetching subscribers:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Remove subscriber (protected)
app.delete('/make-server-df0cc4d6/newsletter/subscribers/:email', async (c) => {
  const email = decodeURIComponent(c.req.param('email'))
  console.log('Removing newsletter subscriber:', email)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to remove subscriber')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to remove subscriber:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const subscribers = await kv.get('newsletter_subscribers') || []
    const updatedSubscribers = subscribers.filter(
      (sub: any) => sub.email.toLowerCase() !== email.toLowerCase()
    )
    
    await kv.set('newsletter_subscribers', updatedSubscribers)
    
    console.log('Subscriber removed successfully:', email)
    
    return c.json({ 
      success: true, 
      message: 'Subscriber removed successfully'
    })
    
  } catch (error) {
    console.error('Error removing subscriber:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Send newsletter to all subscribers (protected)
app.post('/make-server-df0cc4d6/newsletter/send', async (c) => {
  console.log('Sending newsletter to all subscribers')
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to send newsletter')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to send newsletter:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const { subject, content, previewText } = await c.req.json()
    
    if (!subject || !content) {
      return c.json({ 
        success: false, 
        error: 'Subject and content are required' 
      }, 400)
    }
    
    const subscribers = await kv.get('newsletter_subscribers') || []
    const activeSubscribers = subscribers.filter((sub: any) => sub.active)
    
    if (activeSubscribers.length === 0) {
      return c.json({ 
        success: false, 
        error: 'No active subscribers found' 
      }, 400)
    }
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY')
    
    if (!resendApiKey) {
      return c.json({ 
        success: false, 
        error: 'Email service not configured' 
      }, 500)
    }
    
    // Send emails (in batches to avoid rate limits)
    const results = {
      sent: 0,
      failed: 0,
      errors: [] as string[]
    }
    
    for (const subscriber of activeSubscribers) {
      try {
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Studio Stills <hello@studiostills.io>',
            to: [subscriber.email],
            subject: subject,
            html: generateNewsletterEmail(subscriber.name || subscriber.email, content, previewText)
          }),
        })
        
        if (resendResponse.ok) {
          results.sent++
          console.log('Newsletter sent to:', subscriber.email)
        } else {
          results.failed++
          const errorText = await resendResponse.text()
          results.errors.push(`${subscriber.email}: ${errorText}`)
          console.error('Failed to send to:', subscriber.email, errorText)
        }
        
        // Delay to avoid rate limiting (Resend: 2 req/sec max = 600ms between requests)
        await delay(RATE_LIMIT_DELAY)
        
      } catch (emailError) {
        results.failed++
        results.errors.push(`${subscriber.email}: ${emailError.message}`)
        console.error('Error sending to:', subscriber.email, emailError)
      }
    }
    
    console.log('Newsletter sending complete:', results)
    
    // Check if domain verification error occurred
    const domainErrors = results.errors.filter(e => e.includes('domain is not verified'))
    if (domainErrors.length > 0) {
      console.error('⚠️  DOMAIN VERIFICATION REQUIRED ⚠️')
      console.error('Please verify your domain at: https://resend.com/domains')
      console.error('Add and verify "studiostills.io" to send emails from hello@studiostills.io')
    }
    
    return c.json({ 
      success: true, 
      message: 'Newsletter sent',
      results: {
        total: activeSubscribers.length,
        sent: results.sent,
        failed: results.failed,
        errors: results.errors.length > 0 ? results.errors : undefined
      }
    })
    
  } catch (error) {
    console.error('Error sending newsletter:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// ============== EMAIL TEMPLATE MANAGEMENT ROUTES ==============

// Get current email template
app.get('/make-server-df0cc4d6/get-email-template', async (c) => {
  try {
    const template = await kv.get('email_template_welcome') || null
    return c.json({ 
      success: true, 
      template 
    })
  } catch (error) {
    console.error('Error fetching email template:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Save custom email template (protected)
app.post('/make-server-df0cc4d6/save-email-template', async (c) => {
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to save email template')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const { template } = await c.req.json()
    
    if (!template) {
      return c.json({ 
        success: false, 
        error: 'Template is required' 
      }, 400)
    }
    
    await kv.set('email_template_welcome', template)
    
    console.log('Email template saved successfully')
    
    return c.json({ 
      success: true, 
      message: 'Template saved successfully' 
    })
    
  } catch (error) {
    console.error('Error saving email template:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Send test email with custom template
app.post('/make-server-df0cc4d6/send-test-email', async (c) => {
  try {
    const { email, name, template } = await c.req.json()
    
    if (!email || !email.includes('@')) {
      return c.json({ 
        success: false, 
        error: 'Valid email address is required' 
      }, 400)
    }
    
    if (!template) {
      return c.json({ 
        success: false, 
        error: 'Template is required' 
      }, 400)
    }
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY')
    
    if (!resendApiKey) {
      console.error('RESEND_API_KEY not found in environment variables')
      return c.json({ 
        success: false, 
        error: 'Email service not configured' 
      }, 500)
    }
    
    // Replace template variables
    const emailHtml = template.replace(/\{\{name\}\}/g, name || email)
    
    console.log('Sending test email to:', email)
    
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Studio Stills <hello@studiostills.io>',
        to: [email],
        subject: 'Test: Studio Stills Newsletter Welcome',
        html: emailHtml
      }),
    })
    
    if (!resendResponse.ok) {
      const errorData = await resendResponse.json()
      console.error('Resend API error:', errorData)
      return c.json({ 
        success: false, 
        error: errorData.message || 'Failed to send test email' 
      }, resendResponse.status)
    }
    
    const resendData = await resendResponse.json()
    console.log('Test email sent successfully:', resendData)
    
    return c.json({ 
      success: true, 
      message: 'Test email sent successfully',
      emailId: resendData.id
    })
    
  } catch (error) {
    console.error('Error sending test email:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Helper function to generate welcome email HTML
async function generateWelcomeEmail(name: string): Promise<string> {
  // Check if there's a custom template saved
  const customTemplate = await kv.get('email_template_welcome')
  
  if (customTemplate) {
    // Replace template variables with actual values
    return customTemplate.replace(/\{\{name\}\}/g, name)
  }
  
  // Fall back to default template
  return getDefaultWelcomeEmailTemplate(name)
}

// Default welcome email template
function getDefaultWelcomeEmailTemplate(name: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
            line-height: 1.7; 
            color: #1f2937; 
            background: #f9fafb;
            margin: 0;
            padding: 0;
          }
          .email-wrapper {
            background: #f9fafb;
            padding: 40px 20px;
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
          }
          .header-image {
            width: 100%;
            height: 280px;
            object-fit: cover;
            display: block;
          }
          .header-overlay {
            background: linear-gradient(135deg, rgba(0, 212, 230, 0.95), rgba(0, 188, 212, 0.9));
            padding: 50px 40px;
            text-align: center;
            position: relative;
          }
          .header-overlay::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('https://images.unsplash.com/photo-1546548729-8dc861bd72ef?w=600&q=80') center/cover;
            opacity: 0.15;
            mix-blend-mode: overlay;
          }
          .logo-badge {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 12px;
            padding: 12px 24px;
            display: inline-block;
            margin-bottom: 20px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            backdrop-filter: blur(10px);
          }
          .logo-text {
            font-size: 18px;
            font-weight: 700;
            color: #00bcd4;
            margin: 0;
            letter-spacing: 0.5px;
          }
          .header-overlay h1 { 
            color: white; 
            margin: 0; 
            font-size: 32px;
            font-weight: 700;
            text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            position: relative;
            z-index: 1;
          }
          .header-overlay p {
            color: rgba(255, 255, 255, 0.95);
            margin: 12px 0 0 0;
            font-size: 16px;
            position: relative;
            z-index: 1;
          }
          .content { 
            background: white; 
            padding: 50px 40px;
          }
          .greeting {
            font-size: 20px;
            font-weight: 600;
            color: #111827;
            margin: 0 0 24px 0;
          }
          .main-text {
            font-size: 16px;
            color: #4b5563;
            line-height: 1.8;
            margin-bottom: 24px;
          }
          .benefits-section {
            background: linear-gradient(135deg, #f0fdff 0%, #e0f7fa 100%);
            border-left: 4px solid #00d4e6;
            border-radius: 12px;
            padding: 28px 32px;
            margin: 32px 0;
          }
          .benefits-title {
            font-size: 18px;
            font-weight: 600;
            color: #00838f;
            margin: 0 0 20px 0;
          }
          .benefits-list {
            margin: 0;
            padding: 0;
            list-style: none;
          }
          .benefits-list li {
            color: #1e40af;
            font-size: 15px;
            margin-bottom: 14px;
            padding-left: 28px;
            position: relative;
            line-height: 1.6;
          }
          .benefits-list li:before {
            content: "🌿";
            position: absolute;
            left: 0;
            font-size: 16px;
          }
          .benefits-list li:last-child {
            margin-bottom: 0;
          }
          .cta-section {
            text-align: center;
            margin: 40px 0 32px 0;
          }
          .button { 
            display: inline-block; 
            background: linear-gradient(135deg, #00d4e6, #00bcd4); 
            color: white; 
            padding: 16px 40px; 
            text-decoration: none; 
            border-radius: 12px; 
            font-weight: 600;
            font-size: 16px;
            box-shadow: 0 8px 24px rgba(0, 212, 230, 0.3);
            transition: all 0.3s ease;
          }
          .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 32px rgba(0, 212, 230, 0.4);
          }
          .divider {
            height: 1px;
            background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
            margin: 32px 0;
          }
          .contact-section {
            background: #f9fafb;
            border-radius: 12px;
            padding: 24px;
            text-align: center;
          }
          .contact-title {
            font-size: 14px;
            font-weight: 600;
            color: #6b7280;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .contact-methods {
            display: flex;
            justify-content: center;
            gap: 20px;
            flex-wrap: wrap;
          }
          .contact-item {
            color: #00bcd4;
            text-decoration: none;
            font-size: 15px;
            font-weight: 500;
            transition: color 0.2s ease;
          }
          .contact-item:hover {
            color: #00838f;
          }
          .footer { 
            background: linear-gradient(135deg, #1e293b, #0f172a);
            padding: 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          .footer::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('https://images.unsplash.com/photo-1598035305555-99d7be61509b?w=600&q=80') center/cover;
            opacity: 0.08;
          }
          .footer-content {
            position: relative;
            z-index: 1;
          }
          .footer-brand {
            font-size: 16px;
            font-weight: 700;
            color: white;
            margin: 0 0 8px 0;
          }
          .footer-tagline {
            color: rgba(255, 255, 255, 0.7);
            margin: 0 0 20px 0;
            font-size: 14px;
          }
          .footer-links {
            font-size: 13px;
            color: rgba(255, 255, 255, 0.6);
          }
          .footer-links a {
            color: #00d4e6;
            text-decoration: none;
            font-weight: 500;
          }
          .footer-links a:hover {
            color: #7dd3fc;
          }
          .plant-accent {
            display: inline-block;
            margin: 0 4px;
          }
          @media only screen and (max-width: 600px) {
            .email-wrapper { padding: 20px 10px; }
            .content { padding: 32px 24px; }
            .header-overlay { padding: 40px 24px; }
            .header-overlay h1 { font-size: 26px; }
            .benefits-section { padding: 20px 24px; }
            .contact-methods { flex-direction: column; gap: 12px; }
          }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          <div class="container">
            <!-- Header with Tropical Background -->
            <div class="header-overlay">
              <div class="logo-badge">
                <p class="logo-text">STUDIO STILLS</p>
              </div>
              <h1>Welcome to Studio Stills! <span class="plant-accent">🌿</span></h1>
              <p>Your Product Journey Starts Now</p>
            </div>
            
            <!-- Main Content -->
            <div class="content">
              <p class="greeting">Hi ${name},</p>
              
              <p class="main-text">
                Thank you for joining Studio Stills! You're now part of an exclusive community of founders and product leaders building lifestyle apps and digital products that people love.
              </p>
              
              <!-- Benefits Section -->
              <div class="benefits-section">
                <h3 class="benefits-title">What You'll Receive Monthly:</h3>
                <ul class="benefits-list">
                  <li><strong>Strategic insights</strong> tailored for product-led companies</li>
                  <li><strong>Real case studies</strong> from successful app launches</li>
                  <li><strong>Actionable systems</strong> you can implement immediately</li>
                  <li><strong>Product & growth trends</strong> and proven strategies</li>
                  <li><strong>Exclusive access</strong> to tools and templates</li>
                </ul>
              </div>
              
              <p class="main-text">
                Ready to build a product that people love? Visit our website to explore resources, read our latest insights, or schedule a consultation to discuss your product vision.
              </p>
              
              <!-- CTA Button -->
              <div class="cta-section">
                <a href="https://studiostills.io" class="button">Explore Studio Stills</a>
              </div>
              
              <div class="divider"></div>
              
              <!-- Contact Section -->
              <div class="contact-section">
                <p class="contact-title">Questions? We're Here to Help</p>
                <div class="contact-methods">
                  <a href="mailto:hello@studiostills.io" class="contact-item">hello@studiostills.io</a>
                  <span style="color: #d1d5db;">•</span>
                  <a href="tel:+12149068300" class="contact-item">(214) 906-8300</a>
                </div>
              </div>
            </div>
            
            <!-- Footer -->
            <div class="footer">
              <div class="footer-content">
                <p class="footer-brand">Studio Stills × RECKLYSS Studios</p>
                <p class="footer-tagline">Sharp strategy. Bold results. Advanced programming.</p>
                <p class="footer-links">
                  <a href="https://studiostills.io">studiostills.io</a> | 
                  <a href="mailto:hello@studiostills.io">hello@studiostills.io</a> | 
                  <a href="tel:+12149068300">(214) 906-8300</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `
}

// Helper function to generate newsletter email HTML
function generateNewsletterEmail(name: string, content: string, previewText?: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        ${previewText ? `<meta name="description" content="${previewText}">` : ''}
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #00d4e6, #00bcd4); padding: 30px 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .header img { max-width: 150px; }
          .content { background: white; padding: 40px 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
          .content img { max-width: 100%; height: auto; border-radius: 8px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          a { color: #00bcd4; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2 style="color: white; margin: 0;">Studio Stills Articles</h2>
          </div>
          <div class="content">
            <p style="font-size: 16px;">Hi ${name},</p>
            ${content}
            <p style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666;">
              Need help with your product vision? <a href="tel:+12149068300">Schedule a consultation</a> or <a href="mailto:info@recklyss.com">email us</a>.
            </p>
          </div>
          <div class="footer">
            <p><strong>Studio Stills</strong> × RECKLYSS Studios</p>
            <p style="font-size: 12px; margin-top: 10px;">
              <a href="mailto:info@recklyss.com" style="color: #00bcd4; text-decoration: none;">Unsubscribe</a>
            </p>
          </div>
        </div>
      </body>
    </html>
  `
}

// B2B Intake Form submission endpoint
app.post('/make-server-df0cc4d6/submit-b2b-form', async (c) => {
  console.log('Processing B2B intake form submission')
  
  try {
    const formData = await c.req.json()
    
    if (!formData || !formData.email) {
      return c.json({ success: false, error: 'Form data with email is required' }, 400)
    }
    
    // Store the B2B intake form submission
    const submissionId = formData.submissionId || `b2b_${Date.now()}`
    await kv.set(`b2b_submission_${submissionId}`, {
      ...formData,
      submittedAt: new Date().toISOString()
    })
    
    // Also add to submissions index
    const existingSubmissions = await kv.get('b2b_submissions_index') || []
    await kv.set('b2b_submissions_index', [...existingSubmissions, submissionId])
    
    console.log('B2B form submitted successfully:', submissionId)
    
    // If user is authenticated, also create/update their customer profile
    const userId = formData.userId
    const userEmail = formData.userEmail || formData.email
    
    if (userId) {
      const profileKey = `customer_profile_${userId}`
      
      // Map B2B form data to customer profile structure
      const customerProfile = {
        companyName: formData.companyName || '',
        industry: formData.industry || '',
        companySize: formData.companySize || '',
        yearsFounded: formData.yearsFounded || '',
        website: formData.website || '',
        primaryContact: formData.primaryContact || '',
        email: userEmail,
        phone: formData.phone || '',
        businessGoals: formData.businessGoals || [],
        currentBrandStatus: formData.currentBrandStatus || '',
        brandChallenges: formData.brandChallenges || [],
        brandValues: formData.brandValues || '',
        brandVision: formData.brandVision || '',
        targetAudience: formData.targetAudience || '',
        audienceDemographics: formData.audienceDemographics || [],
        customerPainPoints: formData.customerPainPoints || '',
        marketingChannels: formData.marketingChannels || [],
        primaryServices: formData.primaryServices || [],
        uniqueValueProp: formData.uniqueValueProp || '',
        pricingModel: formData.pricingModel || '',
        competitiveAdvantages: formData.competitiveAdvantages || '',
        marketingGoals: formData.marketingGoals || [],
        currentMarketing: formData.currentMarketing || [],
        marketingChallenges: formData.marketingChallenges || '',
        successMetrics: formData.successMetrics || [],
        marketingBudget: Array.isArray(formData.marketingBudget) ? formData.marketingBudget[0]?.toString() || '' : formData.marketingBudget?.toString() || '',
        websiteNeeds: formData.websiteNeeds || [],
        technicalIntegrations: formData.technicalIntegrations || [],
        platformPreferences: formData.platformPreferences || [],
        projectBudget: Array.isArray(formData.projectBudget) ? formData.projectBudget[0]?.toString() || '' : formData.projectBudget?.toString() || '',
        timeline: formData.timeline || '',
        deliverables: formData.deliverables || [],
        ongoingNeeds: formData.ongoingNeeds || [],
        decisionMakers: formData.decisionMakers || '',
        additionalInfo: '',
        userId: userId || null,
        userEmail: userEmail,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      await kv.set(profileKey, customerProfile)
      console.log('Customer profile created/updated from B2B intake:', userEmail)
    }
    
    // Send email notification to admin
    const resendApiKey = Deno.env.get('RESEND_API_KEY')
    
    if (resendApiKey) {
      try {
        const emailHtml = `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 800px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #00d4e6, #00bcd4); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
                .content { background: #f9fafb; padding: 30px; }
                .section { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #00bcd4; }
                .field { margin: 10px 0; }
                .label { font-weight: bold; color: #374151; }
                .value { color: #1f2937; }
                .array-item { background: #ecfdf5; padding: 8px 12px; border-radius: 4px; display: inline-block; margin: 4px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1 style="margin: 0;">🎉 New B2B Assessment Submission</h1>
                  <p style="margin: 10px 0 0 0; opacity: 0.9;">A new customer has completed the B2B assessment</p>
                </div>
                <div class="content">
                  <div class="section">
                    <h2>Contact Information</h2>
                    <div class="field"><span class="label">Company:</span> <span class="value">${formData.companyName || 'N/A'}</span></div>
                    <div class="field"><span class="label">Contact:</span> <span class="value">${formData.primaryContact || 'N/A'}</span></div>
                    <div class="field"><span class="label">Email:</span> <span class="value">${formData.email}</span></div>
                    <div class="field"><span class="label">Phone:</span> <span class="value">${formData.phone || 'N/A'}</span></div>
                    <div class="field"><span class="label">Website:</span> <span class="value">${formData.website || 'N/A'}</span></div>
                  </div>
                  
                  <div class="section">
                    <h2>Business Details</h2>
                    <div class="field"><span class="label">Industry:</span> <span class="value">${formData.industry || 'N/A'}</span></div>
                    <div class="field"><span class="label">Company Size:</span> <span class="value">${formData.companySize || 'N/A'}</span></div>
                    <div class="field"><span class="label">Years Founded:</span> <span class="value">${formData.yearsFounded || 'N/A'}</span></div>
                    <div class="field"><span class="label">Budget:</span> <span class="value">${Array.isArray(formData.projectBudget) ? formData.projectBudget[0] : formData.projectBudget || 'N/A'}</span></div>
                    <div class="field"><span class="label">Timeline:</span> <span class="value">${formData.timeline || 'N/A'}</span></div>
                  </div>
                  
                  ${formData.uniqueValueProp ? `
                  <div class="section">
                    <h2>Unique Value Proposition</h2>
                    <p>${formData.uniqueValueProp}</p>
                  </div>
                  ` : ''}
                  
                  ${formData.targetAudience ? `
                  <div class="section">
                    <h2>Target Audience</h2>
                    <p>${formData.targetAudience}</p>
                  </div>
                  ` : ''}
                  
                  <div class="section">
                    <p style="text-align: center; margin: 0;">
                      <a href="https://studiostills.io" style="background: #00bcd4; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Dashboard</a>
                    </p>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `
        
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: 'Studio Stills <notifications@studiostills.io>',
            to: ['alyssa@studiostills.io'],
            subject: `New B2B Assessment - ${formData.companyName || formData.email}`,
            html: emailHtml
          })
        })
        
        if (resendResponse.ok) {
          console.log('B2B submission notification email sent successfully')
        }
      } catch (emailError) {
        console.error('Error sending B2B notification email:', emailError)
        // Don't fail the request if email fails
      }
    }
    
    return c.json({
      success: true,
      message: 'B2B form submitted successfully',
      submissionId
    })
    
  } catch (error) {
    console.error('Error processing B2B form submission:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Log startup information
console.log('='.repeat(60))
console.log('🚀 Studio Stills Server Starting...')
console.log('='.repeat(60))

// Helper function to generate B2B confirmation email HTML (sent to form submitter)
function generateB2BConfirmationEmailHtml(formData: any): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1f2937; background: #f9fafb; margin: 0; padding: 0;">
        <div style="background: #f9fafb; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #00d4e6, #00bcd4); padding: 40px; text-align: center;">
              <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 12px 24px; display: inline-block; margin-bottom: 20px;">
                <p style="font-size: 18px; font-weight: 700; color: #00bcd4; margin: 0;">STUDIO STILLS</p>
              </div>
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Thank You for Your Inquiry</h1>
              <p style="color: rgba(255, 255, 255, 0.95); margin: 12px 0 0 0; font-size: 16px;">We've received your B2B strategy assessment</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px;">
              <p style="font-size: 18px; font-weight: 600; color: #111827; margin: 0 0 20px 0;">Hi ${formData.primaryContact || 'there'},</p>
              
              <p style="font-size: 16px; color: #4b5563; line-height: 1.8; margin-bottom: 20px;">
                Thank you for completing our B2B Strategy Assessment for <strong>${formData.companyName || 'your company'}</strong>. We've successfully received your information and our team is already reviewing your submission.
              </p>
              
              <!-- What Happens Next -->
              <div style="background: linear-gradient(135deg, #f0fdff 0%, #e0f7fa 100%); border-left: 4px solid #00d4e6; border-radius: 12px; padding: 24px; margin: 24px 0;">
                <h3 style="font-size: 18px; font-weight: 600; color: #00838f; margin: 0 0 16px 0;">What Happens Next:</h3>
                <ul style="margin: 0; padding: 0 0 0 20px; color: #1e40af;">
                  <li style="margin-bottom: 12px;">Our strategy team will review your assessment within 24-48 hours</li>
                  <li style="margin-bottom: 12px;">We'll analyze your industry, goals, and current marketing systems</li>
                  <li style="margin-bottom: 12px;">You'll receive a personalized follow-up with strategic recommendations</li>
                  <li style="margin-bottom: 0;">We'll schedule a consultation call to discuss your specific needs</li>
                </ul>
              </div>
              
              <p style="font-size: 16px; color: #4b5563; line-height: 1.8; margin: 24px 0;">
                In the meantime, feel free to explore our insights, case studies, and resources at <a href="https://studiostills.io" style="color: #00bcd4; text-decoration: none; font-weight: 600;">studiostills.io</a>.
              </p>
              
              <!-- Contact Section -->
              <div style="background: #f9fafb; border-radius: 12px; padding: 24px; text-align: center; margin-top: 32px;">
                <p style="font-size: 14px; font-weight: 600; color: #6b7280; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">Need to Talk Sooner?</p>
                <p style="margin: 8px 0;">
                  <a href="mailto:strategy@studiostills.io" style="color: #00bcd4; text-decoration: none; font-weight: 500;">strategy@studiostills.io</a>
                </p>
                <p style="margin: 8px 0;">
                  <a href="tel:+12149068300" style="color: #00bcd4; text-decoration: none; font-weight: 500;">(214) 906-8300</a>
                </p>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background: #f3f4f6; padding: 24px; text-align: center; font-size: 14px; color: #6b7280;">
              <p style="margin: 0 0 8px 0; font-weight: 600;">Studio Stills × RECKLYSS Studios</p>
              <p style="margin: 0;">Sharp strategy. Bold results. Advanced programming.</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `
}

// Helper function to generate B2C confirmation email HTML (sent to form submitter)
function generateB2CConfirmationEmailHtml(formData: any): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1f2937; background: #f9fafb; margin: 0; padding: 0;">
        <div style="background: #f9fafb; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #7c3aed, #0ea5e9); padding: 40px; text-align: center;">
              <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 12px 24px; display: inline-block; margin-bottom: 20px;">
                <p style="font-size: 18px; font-weight: 700; color: #7c3aed; margin: 0;">RECKLYSS STUDIOS</p>
              </div>
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Thank You for Your Inquiry</h1>
              <p style="color: rgba(255, 255, 255, 0.95); margin: 12px 0 0 0; font-size: 16px;">We've received your creative project assessment</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px;">
              <p style="font-size: 18px; font-weight: 600; color: #111827; margin: 0 0 20px 0;">Hi ${formData.artistName || formData.realName || 'there'},</p>
              
              <p style="font-size: 16px; color: #4b5563; line-height: 1.8; margin-bottom: 20px;">
                Thank you for completing our Creative Project Assessment. We've successfully received your information and our team is excited to review your vision for <strong>${formData.artistName || 'your project'}</strong>.
              </p>
              
              <!-- What Happens Next -->
              <div style="background: linear-gradient(135deg, #f3e8ff 0%, #ede9fe 100%); border-left: 4px solid #7c3aed; border-radius: 12px; padding: 24px; margin: 24px 0;">
                <h3 style="font-size: 18px; font-weight: 600; color: #6b21a8; margin: 0 0 16px 0;">What Happens Next:</h3>
                <ul style="margin: 0; padding: 0 0 0 20px; color: #5b21b6;">
                  <li style="margin-bottom: 12px;">Our creative team will review your project vision within 24-48 hours</li>
                  <li style="margin-bottom: 12px;">We'll analyze your aesthetic preferences, goals, and timeline</li>
                  <li style="margin-bottom: 12px;">You'll receive a personalized response with creative direction ideas</li>
                  <li style="margin-bottom: 0;">We'll schedule a creative consultation to discuss your project in detail</li>
                </ul>
              </div>
              
              <p style="font-size: 16px; color: #4b5563; line-height: 1.8; margin: 24px 0;">
                In the meantime, check out our portfolio and creative work at <a href="https://studiostills.io" style="color: #7c3aed; text-decoration: none; font-weight: 600;">studiostills.io</a> to see what we can create together.
              </p>
              
              <!-- Contact Section -->
              <div style="background: #f9fafb; border-radius: 12px; padding: 24px; text-align: center; margin-top: 32px;">
                <p style="font-size: 14px; font-weight: 600; color: #6b7280; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">Need to Talk Sooner?</p>
                <p style="margin: 8px 0;">
                  <a href="mailto:strategy@studiostills.io" style="color: #7c3aed; text-decoration: none; font-weight: 500;">strategy@studiostills.io</a>
                </p>
                <p style="margin: 8px 0;">
                  <a href="tel:+12149068300" style="color: #7c3aed; text-decoration: none; font-weight: 500;">(214) 906-8300</a>
                </p>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background: #f3f4f6; padding: 24px; text-align: center; font-size: 14px; color: #6b7280;">
              <p style="margin: 0 0 8px 0; font-weight: 600;">Studio Stills × RECKLYSS Studios</p>
              <p style="margin: 0;">Sharp strategy. Bold results. Advanced programming.</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `
}

const resendConfigured = !!Deno.env.get('RESEND_API_KEY')
console.log('📧 Newsletter System: ACTIVE')
console.log('🔑 Resend API Key:', resendConfigured ? '✅ Configured' : '❌ Not Configured')

if (resendConfigured) {
  console.log('')
  console.log('⚠️  IMPORTANT: Domain Verification Required')
  console.log('   To send emails from info@recklyss.com:')
  console.log('   1. Visit: https://resend.com/domains')
  console.log('   2. Add and verify domain: recklyss.com')
  console.log('   3. Configure DNS records as instructed')
  console.log('')
  console.log('   Newsletter subscriptions work now, but emails')
  console.log('   will fail until domain is verified.')
  console.log('')
}

console.log('='.repeat(60))

// Route to get customer profile
app.get('/make-server-df0cc4d6/customer-profile', async (c) => {
  console.log('Customer profile GET endpoint hit')
  
  try {
    // Get user from authorization header
    const authHeader = c.req.header('Authorization')
    if (!authHeader) {
      console.error('Missing authorization header in customer profile GET request')
      return c.json({ error: 'Missing authorization header' }, 401)
    }
    
    const accessToken = authHeader.replace('Bearer ', '')
    
    if (!accessToken || accessToken === 'undefined' || accessToken === 'null') {
      console.error('Invalid access token received in GET request:', accessToken)
      return c.json({ error: 'Invalid access token' }, 401)
    }
    
    // Create Supabase client with the user's access token to verify it
    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_ANON_KEY'),
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      }
    )
    
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
    
    if (authError || !user) {
      console.error('Authorization error while verifying user in customer profile GET:', authError?.message || 'User not found', 'Access token:', accessToken?.substring(0, 10) + '...')
      return c.json({ error: `Unauthorized: ${authError?.message || 'Invalid session'}` }, 401)
    }
    
    console.log('Authenticated user:', user.id)
    
    // Get profile from KV store
    const profileKey = `customer_profile_${user.id}`
    const profile = await kv.get(profileKey)
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }
    
    return c.json({ 
      success: true, 
      profile 
    })
    
  } catch (error) {
    console.error('Error getting customer profile:', error)
    return c.json({ 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Route to save/update customer profile
app.post('/make-server-df0cc4d6/customer-profile', async (c) => {
  console.log('Customer profile POST endpoint hit')
  
  try {
    // Get user from authorization header
    const authHeader = c.req.header('Authorization')
    if (!authHeader) {
      console.error('Missing authorization header in customer profile POST request')
      return c.json({ error: 'Missing authorization header' }, 401)
    }
    
    const accessToken = authHeader.replace('Bearer ', '')
    
    if (!accessToken || accessToken === 'undefined' || accessToken === 'null') {
      console.error('Invalid access token received:', accessToken)
      return c.json({ error: 'Invalid access token' }, 401)
    }
    
    // Create Supabase client with the user's access token to verify it
    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_ANON_KEY'),
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      }
    )
    
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
    
    if (authError || !user) {
      console.error('Authorization error while verifying user in customer profile POST:', authError?.message || 'User not found')
      return c.json({ error: `Unauthorized: ${authError?.message || 'Invalid session'}` }, 401)
    }
    
    console.log('Authenticated user:', user.id)
    
    // Parse request body
    let requestData
    try {
      requestData = await c.req.json()
      console.log('Successfully parsed profile data')
    } catch (parseError) {
      console.error('Error parsing request body:', parseError)
      return c.json({ error: 'Invalid JSON in request body' }, 400)
    }
    
    const { profile, changes, sendNotification } = requestData
    
    if (!profile) {
      return c.json({ error: 'Missing profile data' }, 400)
    }
    
    // Save profile to KV store
    const profileKey = `customer_profile_${user.id}`
    await kv.set(profileKey, {
      ...profile,
      userId: user.id,
      updatedAt: new Date().toISOString()
    })
    
    console.log('Profile saved successfully')
    
    // Send email notification ONLY if sendNotification is true and there were changes
    if (sendNotification && changes && changes.length > 0) {
      console.log('Profile was updated and notification requested, sending email...')
      
      try {
        const resendApiKey = Deno.env.get('RESEND_API_KEY')
        if (!resendApiKey) {
          console.error('RESEND_API_KEY not found - skipping email notification')
        } else {
          const changesHtml = changes.map(change => `<li>${change}</li>`).join('')
          
          const emailHtml = `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1f2937; background: #f9fafb; margin: 0; padding: 0;">
                <div style="background: #f9fafb; padding: 40px 20px;">
                  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);">
                    
                    <div style="background: linear-gradient(135deg, #00bcd4, #00acc1); padding: 40px; text-align: center;">
                      <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">Customer Profile Updated</h1>
                      <p style="color: rgba(255, 255, 255, 0.95); margin: 12px 0 0 0; font-size: 16px;">${profile.company || 'A customer'} updated their profile</p>
                    </div>
                    
                    <div style="padding: 40px;">
                      <p style="font-size: 16px; color: #4b5563; line-height: 1.8; margin-bottom: 20px;">
                        <strong>${profile.contactName || user.email}</strong> has updated their business profile.
                      </p>
                      
                      <div style="background: #f3f4f6; border-left: 4px solid #00bcd4; border-radius: 8px; padding: 20px; margin: 24px 0;">
                        <h3 style="font-size: 16px; font-weight: 600; color: #111827; margin: 0 0 12px 0;">Changes Made:</h3>
                        <ul style="margin: 0; padding: 0 0 0 20px; color: #4b5563;">
                          ${changesHtml}
                        </ul>
                      </div>
                      
                      <div style="background: #f9fafb; border-radius: 12px; padding: 24px; margin-top: 24px;">
                        <h3 style="font-size: 16px; font-weight: 600; color: #111827; margin: 0 0 16px 0;">Current Profile Information:</h3>
                        <table style="width: 100%; font-size: 14px;">
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Company:</strong></td><td style="padding: 8px 0;">${profile.company || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Contact:</strong></td><td style="padding: 8px 0;">${profile.contactName || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Email:</strong></td><td style="padding: 8px 0;">${profile.email || user.email}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Phone:</strong></td><td style="padding: 8px 0;">${profile.phone || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Industry:</strong></td><td style="padding: 8px 0;">${profile.industry || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Company Size:</strong></td><td style="padding: 8px 0;">${profile.companySize || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Budget:</strong></td><td style="padding: 8px 0;">${profile.budget || 'N/A'}</td></tr>
                          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Timeline:</strong></td><td style="padding: 8px 0;">${profile.timeline || 'N/A'}</td></tr>
                        </table>
                      </div>
                      
                      ${profile.marketingGoals ? `
                      <div style="margin-top: 20px;">
                        <h4 style="font-size: 14px; font-weight: 600; color: #6b7280; margin: 0 0 8px 0;">Marketing Goals:</h4>
                        <p style="font-size: 14px; color: #4b5563; margin: 0;">${profile.marketingGoals}</p>
                      </div>
                      ` : ''}
                      
                      ${profile.painPoints ? `
                      <div style="margin-top: 16px;">
                        <h4 style="font-size: 14px; font-weight: 600; color: #6b7280; margin: 0 0 8px 0;">Current Challenges:</h4>
                        <p style="font-size: 14px; color: #4b5563; margin: 0;">${profile.painPoints}</p>
                      </div>
                      ` : ''}
                    </div>
                    
                    <div style="background: #f3f4f6; padding: 24px; text-align: center; font-size: 14px; color: #6b7280;">
                      <p style="margin: 0 0 8px 0; font-weight: 600;">Studio Stills</p>
                      <p style="margin: 0;">This is an automated notification from your customer portal.</p>
                    </div>
                  </div>
                </div>
              </body>
            </html>
          `
          
          const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              from: 'Studio Stills <info@studiostills.io>',
              to: 'alyssa@studiostills.io',
              subject: `Customer Profile Updated: ${profile.company || profile.contactName || user.email}`,
              html: emailHtml
            })
          })
          
          if (emailResponse.ok) {
            console.log('✅ Profile update notification sent successfully')
          } else {
            const errorText = await emailResponse.text()
            console.error('❌ Failed to send profile update notification:', errorText)
          }
        }
      } catch (emailError) {
        console.error('Error sending notification email:', emailError)
        // Don't fail the request if email fails
      }
    }
    
    return c.json({ 
      success: true, 
      message: 'Profile saved successfully' 
    })
    
  } catch (error) {
    console.error('Error saving customer profile:', error)
    return c.json({ 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// ============== LINKEDIN INTEGRATION ROUTES ==============

// LinkedIn OAuth - Initiate authorization
app.get('/make-server-df0cc4d6/linkedin/auth', (c) => {
  const clientId = Deno.env.get('LINKEDIN_CLIENT_ID')
  
  if (!clientId) {
    return c.json({ 
      success: false, 
      error: 'LinkedIn Client ID not configured' 
    }, 400)
  }

  // Use the provided redirect URI or fallback to origin
  const redirectUri = c.req.query('redirectUri') || `${c.req.header('origin') || 'https://studiostills.io'}/admin/linkedin-callback`
  const state = Math.random().toString(36).substring(7)
  
  // Store state for validation
  kv.set(`linkedin_oauth_state_${state}`, {
    timestamp: Date.now(),
    redirectUri
  })
  
  const scope = 'r_liteprofile r_emailaddress w_member_social'
  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}`
  
  return c.json({ 
    success: true,
    authUrl,
    state
  })
})

// LinkedIn OAuth - Handle callback
app.post('/make-server-df0cc4d6/linkedin/callback', async (c) => {
  console.log('LinkedIn OAuth callback received')
  
  try {
    const { code, state, redirectUri } = await c.req.json()
    
    if (!code) {
      return c.json({ 
        success: false, 
        error: 'Authorization code not provided' 
      }, 400)
    }
    
    // Validate state (optional but recommended)
    if (state) {
      const storedState = await kv.get(`linkedin_oauth_state_${state}`)
      if (!storedState) {
        console.warn('Invalid OAuth state')
      } else {
        // Clean up used state
        await kv.del(`linkedin_oauth_state_${state}`)
      }
    }
    
    // Exchange code for access token
    const result = await linkedin.exchangeLinkedInCode(code, redirectUri)
    
    if (!result.success) {
      return c.json({ 
        success: false, 
        error: result.error 
      }, 400)
    }
    
    return c.json({ 
      success: true,
      message: 'LinkedIn connected successfully! You can now auto-post articles to LinkedIn.'
    })
    
  } catch (error) {
    console.error('Error handling LinkedIn callback:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// LinkedIn - Check connection status
app.get('/make-server-df0cc4d6/linkedin/status', async (c) => {
  try {
    const token = await linkedin.getLinkedInToken()
    const urn = await linkedin.getLinkedInAuthorURN()
    
    return c.json({ 
      success: true,
      connected: !!(token && urn),
      hasToken: !!token,
      hasURN: !!urn
    })
  } catch (error) {
    console.error('Error checking LinkedIn status:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// LinkedIn - Disconnect
app.post('/make-server-df0cc4d6/linkedin/disconnect', async (c) => {
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to disconnect LinkedIn')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to disconnect LinkedIn:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    await kv.del('linkedin_access_token')
    await kv.del('linkedin_author_urn')
    
    console.log('✅ LinkedIn disconnected successfully')
    return c.json({ 
      success: true,
      message: 'LinkedIn disconnected successfully'
    })
  } catch (error) {
    console.error('Error disconnecting LinkedIn:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// LinkedIn - Test post
app.post('/make-server-df0cc4d6/linkedin/test', async (c) => {
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to test LinkedIn post')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to test LinkedIn post:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    const testPost = "🚀 Testing LinkedIn automation from Studio Stills!\n\nOur automated posting system is now live. Stay tuned for insights on creative technology, digital products, and lifestyle apps.\n\n#StudioStills #CreativeTechnology #DigitalProducts"
    
    const result = await linkedin.postToLinkedIn(testPost)
    
    if (!result.success) {
      return c.json({ 
        success: false, 
        error: result.error 
      }, 400)
    }
    
    return c.json({ 
      success: true,
      message: 'Test post published to LinkedIn successfully!',
      data: result.data
    })
  } catch (error) {
    console.error('Error posting test to LinkedIn:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// ============== ARTICLE SCHEDULING & AUTOMATION ==============

// Cron job - Publish scheduled articles (call this every 5 minutes)
app.post('/make-server-df0cc4d6/cron/publish-scheduled', async (c) => {
  console.log('🕐 Running scheduled article publishing cron job')
  
  try {
    const now = new Date().toISOString()
    
    // Get all blog posts
    const postIds = await kv.get('blog_posts_index') || []
    const posts = await kv.mget(postIds)
    
    let publishedCount = 0
    let linkedInCount = 0
    const errors = []
    
    // Find scheduled posts that are ready to publish
    for (let i = 0; i < posts.length; i++) {
      const post = posts[i]
      const postId = postIds[i]
      
      if (!post) continue
      
      // Check if post is scheduled and ready to publish
      if (
        post.status === 'scheduled' && 
        post.scheduledDate && 
        post.scheduledDate <= now
      ) {
        console.log(`📝 Publishing scheduled article: ${post.title}`)
        
        try {
          // Update post status to published
          const updatedPost = {
            ...post,
            status: 'published',
            publishedAt: now,
            updatedAt: now
          }
          
          await kv.set(postId, updatedPost)
          publishedCount++
          
          // Auto-post to LinkedIn if enabled
          if (post.autoPostLinkedIn !== false) {
            console.log(`🔗 Auto-posting to LinkedIn: ${post.title}`)
            
            const linkedInText = linkedin.generateLinkedInPostText({
              title: post.title,
              excerpt: post.excerpt,
              slug: post.slug,
              category: post.category,
              tags: post.tags
            })
            
            const linkedInResult = await linkedin.postToLinkedIn(linkedInText)
            
            if (linkedInResult.success) {
              linkedInCount++
              console.log(`✅ Posted to LinkedIn: ${post.title}`)
              
              // Update post with LinkedIn info
              await kv.set(postId, {
                ...updatedPost,
                linkedInPosted: true,
                linkedInPostedAt: now
              })
            } else {
              console.error(`❌ Failed to post to LinkedIn: ${linkedInResult.error}`)
              errors.push({
                postId,
                title: post.title,
                error: linkedInResult.error
              })
            }
          }
        } catch (error) {
          console.error(`Error publishing post ${postId}:`, error)
          errors.push({
            postId,
            title: post.title,
            error: error.message
          })
        }
      }
    }
    
    console.log(`✅ Cron job complete: ${publishedCount} published, ${linkedInCount} posted to LinkedIn`)
    
    return c.json({ 
      success: true,
      message: `Published ${publishedCount} articles, posted ${linkedInCount} to LinkedIn`,
      publishedCount,
      linkedInCount,
      errors: errors.length > 0 ? errors : undefined
    })
    
  } catch (error) {
    console.error('Error in scheduled publishing cron job:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

// Manually trigger LinkedIn post for an article (admin only)
app.post('/make-server-df0cc4d6/blog/posts/:id/post-to-linkedin', async (c) => {
  const postId = c.req.param('id')
  console.log('Manually posting article to LinkedIn:', postId)
  
  try {
    // Check authentication
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (!user || authError) {
      console.error('Unauthorized attempt to post to LinkedIn')
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Only allow admin email
    if (user.email !== 'alyssa@studiostills.io') {
      console.error('Non-admin user attempting to post to LinkedIn:', user.email)
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    
    // Get the blog post
    const post = await kv.get(postId)
    if (!post) {
      return c.json({ success: false, error: 'Blog post not found' }, 404)
    }
    
    // Generate LinkedIn post text
    const linkedInText = linkedin.generateLinkedInPostText({
      title: post.title,
      excerpt: post.excerpt,
      slug: post.slug,
      category: post.category,
      tags: post.tags
    })
    
    // Post to LinkedIn
    const result = await linkedin.postToLinkedIn(linkedInText)
    
    if (!result.success) {
      return c.json({ 
        success: false, 
        error: result.error 
      }, 400)
    }
    
    // Update post with LinkedIn info
    await kv.set(postId, {
      ...post,
      linkedInPosted: true,
      linkedInPostedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
    
    console.log('✅ Article posted to LinkedIn successfully:', post.title)
    
    return c.json({ 
      success: true,
      message: 'Article posted to LinkedIn successfully!',
      linkedInText
    })
    
  } catch (error) {
    console.error('Error posting article to LinkedIn:', error)
    return c.json({ 
      success: false, 
      error: `Server error: ${error.message || 'Unknown error'}` 
    }, 500)
  }
})

Deno.serve(app.fetch)
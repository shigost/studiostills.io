// LinkedIn API integration for automated posting
import * as kv from './kv_store.tsx'

const LINKEDIN_API_BASE = 'https://api.linkedin.com/v2'

interface LinkedInPost {
  author: string
  lifecycleState: string
  specificContent: {
    'com.linkedin.ugc.ShareContent': {
      shareCommentary: {
        text: string
      }
      shareMediaCategory: string
    }
  }
  visibility: {
    'com.linkedin.ugc.MemberNetworkVisibility': string
  }
}

/**
 * Get stored LinkedIn access token
 */
export async function getLinkedInToken(): Promise<string | null> {
  try {
    const token = await kv.get('linkedin_access_token')
    return token as string | null
  } catch (error) {
    console.error('Error fetching LinkedIn token:', error)
    return null
  }
}

/**
 * Store LinkedIn access token
 */
export async function setLinkedInToken(token: string): Promise<void> {
  await kv.set('linkedin_access_token', token)
}

/**
 * Get LinkedIn organization/person URN
 */
export async function getLinkedInAuthorURN(): Promise<string | null> {
  try {
    const urn = await kv.get('linkedin_author_urn')
    return urn as string | null
  } catch (error) {
    console.error('Error fetching LinkedIn author URN:', error)
    return null
  }
}

/**
 * Store LinkedIn organization/person URN
 */
export async function setLinkedInAuthorURN(urn: string): Promise<void> {
  await kv.set('linkedin_author_urn', urn)
}

/**
 * Post content to LinkedIn
 */
export async function postToLinkedIn(
  text: string,
  accessToken?: string
): Promise<{ success: boolean; error?: string; data?: any }> {
  try {
    // Get access token
    const token = accessToken || await getLinkedInToken()
    if (!token) {
      return {
        success: false,
        error: 'LinkedIn access token not configured. Please authorize LinkedIn integration.'
      }
    }

    // Get author URN
    const authorURN = await getLinkedInAuthorURN()
    if (!authorURN) {
      return {
        success: false,
        error: 'LinkedIn author URN not configured. Please complete LinkedIn setup.'
      }
    }

    // Create post payload
    const postData: LinkedInPost = {
      author: authorURN,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: text
          },
          shareMediaCategory: 'NONE'
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    }

    console.log('Posting to LinkedIn with URN:', authorURN)

    // Post to LinkedIn
    const response = await fetch(`${LINKEDIN_API_BASE}/ugcPosts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify(postData)
    })

    const responseData = await response.json()

    if (!response.ok) {
      console.error('LinkedIn API error:', responseData)
      return {
        success: false,
        error: responseData.message || 'Failed to post to LinkedIn',
        data: responseData
      }
    }

    console.log('✅ Successfully posted to LinkedIn')
    return {
      success: true,
      data: responseData
    }
  } catch (error) {
    console.error('Error posting to LinkedIn:', error)
    return {
      success: false,
      error: error.message || 'Unknown error posting to LinkedIn'
    }
  }
}

/**
 * Generate LinkedIn post text for a blog article
 */
export function generateLinkedInPostText(article: {
  title: string
  excerpt: string
  slug: string
  category?: string
  tags?: string[]
}): string {
  const url = `https://studiostills.io/blog/${article.slug}`
  
  let text = `${article.title}\n\n`
  text += `${article.excerpt}\n\n`
  text += `Read more: ${url}\n\n`
  
  // Add hashtags
  const hashtags = ['#StudioStills', '#CreativeTechnology', '#DigitalProducts']
  
  if (article.category) {
    const categoryTag = article.category.replace(/\s+/g, '')
    hashtags.push(`#${categoryTag}`)
  }
  
  if (article.tags && article.tags.length > 0) {
    article.tags.slice(0, 3).forEach(tag => {
      const cleanTag = tag.replace(/\s+/g, '')
      hashtags.push(`#${cleanTag}`)
    })
  }
  
  text += hashtags.join(' ')
  
  return text
}

/**
 * Exchange LinkedIn authorization code for access token
 */
export async function exchangeLinkedInCode(
  code: string,
  redirectUri: string
): Promise<{ success: boolean; error?: string; accessToken?: string }> {
  try {
    const clientId = Deno.env.get('LINKEDIN_CLIENT_ID')
    const clientSecret = Deno.env.get('LINKEDIN_CLIENT_SECRET')

    if (!clientId || !clientSecret) {
      return {
        success: false,
        error: 'LinkedIn credentials not configured'
      }
    }

    const tokenUrl = 'https://www.linkedin.com/oauth/v2/accessToken'
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret
    })

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('LinkedIn token exchange error:', data)
      return {
        success: false,
        error: data.error_description || 'Failed to exchange authorization code'
      }
    }

    const accessToken = data.access_token

    // Store the token
    await setLinkedInToken(accessToken)

    // Get user profile to determine URN
    await fetchAndStoreLinkedInProfile(accessToken)

    console.log('✅ LinkedIn access token obtained and stored')
    return {
      success: true,
      accessToken
    }
  } catch (error) {
    console.error('Error exchanging LinkedIn code:', error)
    return {
      success: false,
      error: error.message || 'Unknown error during token exchange'
    }
  }
}

/**
 * Fetch LinkedIn profile and store URN
 */
async function fetchAndStoreLinkedInProfile(accessToken: string): Promise<void> {
  try {
    // First, try to get the person's profile
    const response = await fetch(`${LINKEDIN_API_BASE}/me`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Connection': 'Keep-Alive'
      }
    })

    if (response.ok) {
      const profile = await response.json()
      const personURN = `urn:li:person:${profile.id}`
      await setLinkedInAuthorURN(personURN)
      console.log('✅ Stored LinkedIn person URN:', personURN)
    } else {
      console.error('Failed to fetch LinkedIn profile')
    }
  } catch (error) {
    console.error('Error fetching LinkedIn profile:', error)
  }
}

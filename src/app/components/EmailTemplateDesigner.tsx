import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ArrowLeft, Send, Eye, Save, Smartphone, Monitor, RefreshCw, Code } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface EmailTemplateDesignerProps {
  onBack: () => void;
  user: any;
  onBackToNewsletter?: () => void;
}

export function EmailTemplateDesigner({ onBack, user, onBackToNewsletter }: EmailTemplateDesignerProps) {
  const [testEmail, setTestEmail] = useState(user?.email || '');
  const [testName, setTestName] = useState('Test User');
  const [isSending, setIsSending] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [htmlTemplate, setHtmlTemplate] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Default template (same as current welcome email)
  const defaultTemplate = `<!DOCTYPE html>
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
          <p class="greeting">Hi {{name}},</p>
          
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
</html>`;

  // Load template from server or use default
  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/get-email-template`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setHtmlTemplate(data.template || defaultTemplate);
        } else {
          setHtmlTemplate(defaultTemplate);
        }
      } catch (error) {
        console.error('Error loading template:', error);
        setHtmlTemplate(defaultTemplate);
      } finally {
        setIsLoading(false);
      }
    };

    loadTemplate();
  }, []);

  const handleSendTest = async () => {
    if (!testEmail) {
      alert('Please enter a test email address');
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/send-test-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: testEmail,
            name: testName,
            template: htmlTemplate
          })
        }
      );

      const result = await response.json();

      if (response.ok) {
        alert(`✅ Test email sent to ${testEmail}! Check your inbox.`);
      } else {
        alert(`❌ Error: ${result.error || 'Failed to send test email'}`);
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      alert('❌ Failed to send test email. Check console for details.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveTemplate = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/save-email-template`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            template: htmlTemplate
          })
        }
      );

      if (response.ok) {
        alert('✅ Template saved successfully!');
      } else {
        alert('❌ Failed to save template');
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert('❌ Failed to save template. Check console for details.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Are you sure you want to reset to the default template?')) {
      setHtmlTemplate(defaultTemplate);
    }
  };

  const renderPreview = () => {
    // Replace template variables with test values
    const previewHtml = htmlTemplate
      .replace(/\{\{name\}\}/g, testName);

    return (
      <iframe
        srcDoc={previewHtml}
        className={`w-full bg-white rounded-lg border border-border transition-all duration-300 ${
          previewMode === 'mobile' ? 'max-w-[375px] mx-auto' : 'w-full'
        }`}
        style={{ height: '600px' }}
        title="Email Preview"
      />
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading email template...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="premium-nav sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button onClick={onBackToNewsletter || onBack} variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {onBackToNewsletter ? 'Back to Newsletter Manager' : 'Back'}
              </Button>
              <div>
                <h1 className="text-lg font-semibold">Email Template Designer</h1>
                <p className="text-sm text-muted-foreground">Customize your newsletter welcome email</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleResetToDefault}
                variant="outline"
                size="sm"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button
                onClick={handleSaveTemplate}
                variant="default"
                size="sm"
                disabled={isSaving}
              >
                {isSaving ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Template
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <Tabs defaultValue="preview" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="preview">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="code">
              <Code className="h-4 w-4 mr-2" />
              Edit HTML
            </TabsTrigger>
          </TabsList>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Preview Controls */}
              <div className="lg:col-span-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Preview Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="testName">Recipient Name</Label>
                      <Input
                        id="testName"
                        value={testName}
                        onChange={(e) => setTestName(e.target.value)}
                        placeholder="Test User"
                      />
                    </div>

                    <div>
                      <Label>Preview Mode</Label>
                      <div className="flex gap-2 mt-2">
                        <Button
                          variant={previewMode === 'desktop' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setPreviewMode('desktop')}
                          className="flex-1"
                        >
                          <Monitor className="h-4 w-4 mr-2" />
                          Desktop
                        </Button>
                        <Button
                          variant={previewMode === 'mobile' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setPreviewMode('mobile')}
                          className="flex-1"
                        >
                          <Smartphone className="h-4 w-4 mr-2" />
                          Mobile
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Send Test Email</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="testEmail">Test Email Address</Label>
                      <Input
                        id="testEmail"
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="you+test@email.com"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        💡 Tip: Use +test1, +test2, etc. to test multiple times
                      </p>
                    </div>

                    <Button
                      onClick={handleSendTest}
                      disabled={isSending}
                      className="w-full"
                    >
                      {isSending ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 mr-2" />
                      )}
                      Send Test Email
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Template Variables</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">Available variables:</p>
                      <code className="block bg-muted p-2 rounded">
                        {`{{name}}`} - Recipient's name
                      </code>
                      <p className="text-xs text-muted-foreground mt-2">
                        Use these in your template to personalize emails
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Preview Panel */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {previewMode === 'desktop' ? 'Desktop' : 'Mobile'} Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderPreview()}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Code Editor Tab */}
          <TabsContent value="code">
            <Card>
              <CardHeader>
                <CardTitle>HTML Template Editor</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={htmlTemplate}
                  onChange={(e) => setHtmlTemplate(e.target.value)}
                  className="font-mono text-sm min-h-[600px]"
                  placeholder="Enter your HTML template..."
                />
                <div className="mt-4 flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Edit the HTML directly. Changes will be reflected in the preview.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleResetToDefault}
                      variant="outline"
                      size="sm"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reset to Default
                    </Button>
                    <Button
                      onClick={handleSaveTemplate}
                      variant="default"
                      size="sm"
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Save Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
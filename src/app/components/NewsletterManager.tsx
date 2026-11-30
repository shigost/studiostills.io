import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  ArrowLeft, 
  Mail, 
  Trash2, 
  Send, 
  Users, 
  TrendingUp,
  Calendar,
  Download,
  Palette
} from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface NewsletterManagerProps {
  onBack: () => void;
  user: any;
  onOpenEmailDesigner?: () => void;
}

export function NewsletterManager({ onBack, user, onOpenEmailDesigner }: NewsletterManagerProps) {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [systemHealth, setSystemHealth] = useState<any>(null);
  
  // Newsletter form
  const [subject, setSubject] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    fetchSubscribers();
    checkSystemHealth();
  }, []);

  const checkSystemHealth = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/health`
      );
      const data = await response.json();
      setSystemHealth(data);
    } catch (err) {
      console.error('Error checking system health:', err);
    }
  };

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to view subscribers');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/newsletter/subscribers`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setSubscribers(data.subscribers);
      } else {
        setError(data.error || 'Failed to load subscribers');
      }
    } catch (err) {
      console.error('Error fetching subscribers:', err);
      setError('Failed to load subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSubscriber = async (email: string) => {
    if (!confirm(`Remove ${email} from the newsletter?`)) {
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to remove subscribers');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/newsletter/subscribers/${encodeURIComponent(email)}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setSuccess(`Removed ${email}`);
        fetchSubscribers();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.error || 'Failed to remove subscriber');
      }
    } catch (err) {
      console.error('Error removing subscriber:', err);
      setError('Failed to remove subscriber');
    }
  };

  const handleSendNewsletter = async () => {
    if (!subject || !content) {
      setError('Subject and content are required');
      return;
    }

    if (!confirm(`Send newsletter to ${subscribers.filter(s => s.active).length} subscribers?`)) {
      return;
    }

    try {
      setSending(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to send newsletters');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/newsletter/send`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject,
            content,
            previewText
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        const message = `Newsletter sent! ${data.results.sent} sent successfully.`;
        const failedMsg = data.results.failed > 0 ? ` ${data.results.failed} failed.` : '';
        
        setSuccess(message + failedMsg);
        setSubject('');
        setPreviewText('');
        setContent('');
        
        if (data.results.errors && data.results.errors.length > 0) {
          console.error('Send errors:', data.results.errors);
          
          // Check for domain verification errors
          const hasDomainError = data.results.errors.some(e => 
            typeof e === 'string' && e.includes('domain is not verified')
          );
          
          if (hasDomainError) {
            setError('Some emails failed: Domain not verified in Resend. Visit https://resend.com/domains to verify your domain.');
          }
        }
      } else {
        setError(data.error || 'Failed to send newsletter');
      }
    } catch (err) {
      console.error('Error sending newsletter:', err);
      setError('Failed to send newsletter');
    } finally {
      setSending(false);
    }
  };

  const handleExportSubscribers = () => {
    const csv = [
      ['Email', 'Name', 'Source', 'Subscribed Date', 'Status'].join(','),
      ...subscribers.map(sub => [
        sub.email,
        sub.name || '',
        sub.source,
        new Date(sub.subscribedAt).toLocaleDateString(),
        sub.active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const activeSubscribers = subscribers.filter(s => s.active);
  const recentSubscribers = subscribers
    .sort((a, b) => new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime())
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Header */}
      <header className="fixed top-0 w-full premium-nav z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="glass-light rounded-lg p-2 hover:scale-105 transition-all duration-300"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-2xl tracking-tight">Newsletter Management</h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <Badge className="glass-accent-emerald text-cyan-600 dark:text-cyan-300">
                <Users className="h-3 w-3 mr-1" />
                {activeSubscribers.length} Active
              </Badge>
              {onOpenEmailDesigner && (
                <Button
                  onClick={onOpenEmailDesigner}
                  size="sm"
                  variant="default"
                  className="glass-accent-blue"
                >
                  <Palette className="h-4 w-4 mr-2" />
                  Email Designer
                </Button>
              )}
              <Button
                onClick={handleExportSubscribers}
                size="sm"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="pt-24 pb-12 container mx-auto px-6 max-w-7xl">
        {/* Domain Verification Notice */}
        <div className="mb-6 p-5 glass-accent-blue border-l-4 border-blue-500 rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="p-2 glass-white rounded-lg">
              <Mail className="h-5 w-5 text-blue-600 dark:text-blue-300" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <p className="font-medium text-blue-700 dark:text-blue-300">
                  📧 Email Domain Verification Pending
                </p>
                <Badge variant="outline" className="text-xs bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800">
                  5-Minute Setup
                </Badge>
                {systemHealth?.services?.newsletter?.subscriptions === 'working' && (
                  <Badge variant="outline" className="text-xs bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800">
                    Subscriptions Active
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                ✅ <strong>Subscriptions are working perfectly</strong> - all signups are being saved to your database.<br/>
                ⏳ <strong>Emails are queued</strong> - welcome emails and newsletters will automatically send once you verify <strong>recklyss.com</strong> in Resend.
              </p>
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 mb-3">
                <p className="text-xs text-blue-800 dark:text-blue-300 mb-1">
                  <strong>Why you're seeing this:</strong> This is NOT an error. Your system is working correctly and handling the pending verification gracefully.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <a 
                  href="https://resend.com/domains" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="glass-accent-emerald px-4 py-2 rounded-lg text-sm font-medium text-cyan-700 dark:text-cyan-300 hover:scale-105 transition-all duration-300 inline-flex items-center space-x-2"
                >
                  <span>Verify Domain Now</span>
                  <span>→</span>
                </a>
                <span className="text-sm text-muted-foreground">•</span>
                <button
                  onClick={checkSystemHealth}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Refresh Status
                </button>
                <span className="text-sm text-muted-foreground">•</span>
                <a 
                  href="/DOMAIN_VERIFICATION_QUICK_START.md"
                  target="_blank"
                  className="text-sm text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  Quick Start Guide
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Subscribers</p>
                  <p className="text-3xl">{subscribers.length}</p>
                </div>
                <Users className="h-8 w-8 text-cyan-600 dark:text-cyan-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Active</p>
                  <p className="text-3xl">{activeSubscribers.length}</p>
                </div>
                <Mail className="h-8 w-8 text-blue-600 dark:text-blue-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">This Month</p>
                  <p className="text-3xl">
                    {subscribers.filter(s => {
                      const subDate = new Date(s.subscribedAt);
                      const now = new Date();
                      return subDate.getMonth() === now.getMonth() && 
                             subDate.getFullYear() === now.getFullYear();
                    }).length}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600 dark:text-purple-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Growth Rate</p>
                  <p className="text-3xl">
                    {subscribers.length > 0 ? 
                      Math.round((subscribers.filter(s => {
                        const subDate = new Date(s.subscribedAt);
                        const now = new Date();
                        return subDate.getMonth() === now.getMonth();
                      }).length / subscribers.length) * 100) : 0}%
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-emerald-600 dark:text-emerald-300" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 glass-white border-l-4 border-destructive rounded-lg">
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 glass-accent-emerald border-l-4 border-cyan-500 rounded-lg">
            <p className="text-cyan-700 dark:text-cyan-300">{success}</p>
          </div>
        )}

        {/* Main Tabs */}
        <Tabs defaultValue="subscribers" className="space-y-6">
          <TabsList className="glass-white">
            <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
            <TabsTrigger value="send">Send Newsletter</TabsTrigger>
          </TabsList>

          {/* Subscribers Tab */}
          <TabsContent value="subscribers" className="space-y-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Card key={i} className="glass-white animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : subscribers.length === 0 ? (
              <Card className="glass-white">
                <CardContent className="p-12 text-center">
                  <Mail className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl mb-2">No subscribers yet</h3>
                  <p className="text-muted-foreground">
                    Subscribers will appear here once they sign up via your website.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {recentSubscribers.map((subscriber) => (
                  <Card key={subscriber.email} className="glass-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium">{subscriber.email}</h3>
                            {subscriber.active ? (
                              <Badge className="glass-accent-emerald text-xs">Active</Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs">Inactive</Badge>
                            )}
                            <Badge variant="outline" className="text-xs">{subscriber.source}</Badge>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            {subscriber.name && (
                              <span>{subscriber.name}</span>
                            )}
                            <span>•</span>
                            <span>Subscribed {new Date(subscriber.subscribedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleRemoveSubscriber(subscriber.email)}
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {subscribers.length > 10 && (
                  <p className="text-center text-sm text-muted-foreground">
                    Showing 10 most recent subscribers. Export CSV to see all {subscribers.length}.
                  </p>
                )}
              </div>
            )}
          </TabsContent>

          {/* Send Newsletter Tab */}
          <TabsContent value="send" className="space-y-6">
            <Card className="glass-white">
              <CardContent className="p-8">
                <h2 className="text-xl mb-6">Compose Newsletter</h2>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="subject">Subject Line *</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Your Monthly Product Articles"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="preview">Preview Text (optional)</Label>
                    <Input
                      id="preview"
                      value={previewText}
                      onChange={(e) => setPreviewText(e.target.value)}
                      placeholder="This appears in email previews..."
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="content">Email Content (HTML supported) *</Label>
                    <Textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="<p>Here's what's new this month...</p>"
                      rows={12}
                      className="mt-2 font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      HTML is supported. Use &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;, &lt;a&gt;, &lt;img&gt; tags for formatting.
                    </p>
                  </div>

                  {/* Preview */}
                  {content && (
                    <div className="p-4 glass-light rounded-lg">
                      <h3 className="text-sm font-medium mb-2">Preview:</h3>
                      <div 
                        className="prose prose-sm dark:prose-invert max-w-none"
                        dangerouslySetInnerHTML={{ __html: content }}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between p-4 glass-accent-blue rounded-lg">
                    <div>
                      <p className="font-medium text-blue-700 dark:text-blue-300">
                        Ready to send?
                      </p>
                      <p className="text-sm text-muted-foreground">
                        This will be sent to {activeSubscribers.length} active subscribers
                      </p>
                    </div>
                    <Button
                      onClick={handleSendNewsletter}
                      disabled={sending || !subject || !content || activeSubscribers.length === 0}
                      className="premium-button glass-accent-emerald"
                      size="lg"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {sending ? 'Sending...' : 'Send Newsletter'}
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

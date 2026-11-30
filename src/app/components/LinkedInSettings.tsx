import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { ArrowLeft, Linkedin, CheckCircle2, XCircle, Loader2, Send } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface LinkedInSettingsProps {
  user: any;
  onBack: () => void;
}

export function LinkedInSettings({ user, onBack }: LinkedInSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    connected: boolean;
    hasToken: boolean;
    hasURN: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [testingPost, setTestingPost] = useState(false);
  
  // Admin email - security check
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  useEffect(() => {
    checkLinkedInStatus();
    
    // Listen for OAuth callback
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'linkedin-oauth-success') {
        setSuccess('LinkedIn connected successfully!');
        checkLinkedInStatus();
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);
  
  // Check if already connected
  const checkLinkedInStatus = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/linkedin/status`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );
      
      const data = await response.json();
      if (data.success) {
        setStatus(data);
      }
    } catch (err) {
      console.error('Error checking LinkedIn status:', err);
    }
  };
  
  // Start OAuth flow
  const handleConnectLinkedIn = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      // Get auth URL from server
      const redirectUri = `${window.location.origin}/admin/linkedin-callback`;
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/linkedin/auth?redirectUri=${encodeURIComponent(redirectUri)}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );
      
      const data = await response.json();
      
      if (!data.success) {
        setError(data.error || 'Failed to initiate LinkedIn authorization');
        return;
      }
      
      // Open OAuth popup
      const popup = window.open(
        data.authUrl,
        'LinkedIn Authorization',
        'width=600,height=700,left=200,top=100'
      );
      
      // Poll for code from popup
      const pollTimer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(pollTimer);
          setLoading(false);
        }
      }, 500);
      
    } catch (err) {
      console.error('Error connecting LinkedIn:', err);
      setError('Failed to connect to LinkedIn');
    } finally {
      setLoading(false);
    }
  };
  
  // Disconnect LinkedIn
  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect LinkedIn? Auto-posting will be disabled.')) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to disconnect LinkedIn');
        return;
      }
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/linkedin/disconnect`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('LinkedIn disconnected successfully');
        setStatus({
          connected: false,
          hasToken: false,
          hasURN: false
        });
      } else {
        setError(data.error || 'Failed to disconnect LinkedIn');
      }
    } catch (err) {
      console.error('Error disconnecting LinkedIn:', err);
      setError('Failed to disconnect LinkedIn');
    } finally {
      setLoading(false);
    }
  };
  
  // Test posting to LinkedIn
  const handleTestPost = async () => {
    try {
      setTestingPost(true);
      setError(null);
      setSuccess(null);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to test LinkedIn posting');
        return;
      }
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/linkedin/test`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Test post published to LinkedIn! Check your LinkedIn page.');
      } else {
        setError(data.error || 'Failed to post to LinkedIn');
      }
    } catch (err) {
      console.error('Error testing LinkedIn post:', err);
      setError('Failed to post to LinkedIn');
    } finally {
      setTestingPost(false);
    }
  };
  
  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <h2 className="text-2xl mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            You do not have permission to manage LinkedIn settings.
          </p>
          <button
            onClick={onBack}
            className="premium-button glass-accent-blue px-6 py-3 rounded-lg"
          >
            Back
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto max-w-4xl px-6">
      {/* Header */}
      <div className="mb-8">
        <Button
          onClick={onBack}
          variant="outline"
          className="glass-white hover:glass-accent-blue mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex items-center space-x-3">
          <Linkedin className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-3xl">LinkedIn Integration</h2>
            <p className="text-muted-foreground">
              Auto-post articles to your Studio Stills LinkedIn account
            </p>
          </div>
        </div>
      </div>
      
      {/* Status Cards */}
      <div className="space-y-6">
        {/* Connection Status */}
        <div className="glass-white p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl mb-1">Connection Status</h3>
              <p className="text-sm text-muted-foreground">
                {status?.connected 
                  ? 'LinkedIn is connected and ready to auto-post' 
                  : 'Connect your LinkedIn account to enable auto-posting'
                }
              </p>
            </div>
            {status?.connected ? (
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            ) : (
              <XCircle className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          
          <div className="space-y-2 mb-6 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              {status?.hasToken ? (
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              ) : (
                <XCircle className="h-4 w-4 text-gray-400" />
              )}
              <span>Access Token</span>
            </div>
            <div className="flex items-center space-x-2">
              {status?.hasURN ? (
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              ) : (
                <XCircle className="h-4 w-4 text-gray-400" />
              )}
              <span>Account Profile</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {status?.connected ? (
              <>
                <Button
                  onClick={handleTestPost}
                  disabled={testingPost}
                  className="premium-button glass-accent-blue"
                >
                  {testingPost ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Test Post
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleDisconnect}
                  variant="outline"
                  disabled={loading}
                  className="glass-white hover:glass-accent-red"
                >
                  Disconnect LinkedIn
                </Button>
              </>
            ) : (
              <Button
                onClick={handleConnectLinkedIn}
                disabled={loading}
                className="premium-button glass-accent-blue"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Linkedin className="h-4 w-4 mr-2" />
                    Connect LinkedIn
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
        
        {/* How It Works */}
        <div className="glass-white p-6 rounded-lg">
          <h3 className="text-xl mb-4">How Auto-Posting Works</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="text-foreground">Schedule or publish an article</p>
                <p className="text-xs">In the blog editor, set a publish date or publish immediately</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="text-foreground">Auto-post is triggered</p>
                <p className="text-xs">When the article publishes, it's automatically posted to LinkedIn</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                3
              </div>
              <div>
                <p className="text-foreground">LinkedIn post goes live</p>
                <p className="text-xs">The post includes the title, excerpt, link, and relevant hashtags</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Setup Instructions */}
        {!status?.connected && (
          <div className="glass-white p-6 rounded-lg">
            <h3 className="text-xl mb-4">Setup Instructions</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>To enable LinkedIn integration:</p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Click "Connect LinkedIn" above</li>
                <li>You'll be redirected to LinkedIn to authorize Studio Stills</li>
                <li>After authorization, you'll be redirected back here</li>
                <li>Your LinkedIn account will be connected and ready for auto-posting</li>
              </ol>
              <p className="mt-4 text-xs">
                Note: Your LinkedIn credentials are securely stored and used only for auto-posting articles.
              </p>
            </div>
          </div>
        )}
        
        {/* Messages */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 p-4 rounded-lg">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-600 dark:text-green-400 p-4 rounded-lg">
            <p className="font-medium">Success</p>
            <p className="text-sm">{success}</p>
          </div>
        )}
      </div>
    </div>
  );
}

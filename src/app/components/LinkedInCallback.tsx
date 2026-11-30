import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function LinkedInCallback() {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Connecting to LinkedIn...');
  
  useEffect(() => {
    handleCallback();
  }, []);
  
  const handleCallback = async () => {
    try {
      // Get code and state from URL
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');
      const error = params.get('error');
      const errorDescription = params.get('error_description');
      
      if (error) {
        setStatus('error');
        setMessage(errorDescription || error || 'Authorization failed');
        return;
      }
      
      if (!code) {
        setStatus('error');
        setMessage('No authorization code received');
        return;
      }
      
      setMessage('Exchanging authorization code...');
      
      // Get the redirect URI (current URL without query params)
      const redirectUri = `${window.location.origin}/admin/linkedin-callback`;
      
      // Send code to server
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/linkedin/callback`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code,
            state,
            redirectUri
          })
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setStatus('success');
        setMessage('LinkedIn connected successfully!');
        
        // Notify parent window if opened as popup
        if (window.opener) {
          window.opener.postMessage({
            type: 'linkedin-oauth-success'
          }, window.location.origin);
          
          // Close popup after 2 seconds
          setTimeout(() => {
            window.close();
          }, 2000);
        } else {
          // If not a popup, redirect to settings after 2 seconds
          setTimeout(() => {
            window.location.href = '/admin/linkedin';
          }, 2000);
        }
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to connect LinkedIn');
      }
    } catch (err) {
      console.error('Error handling LinkedIn callback:', err);
      setStatus('error');
      setMessage('An error occurred while connecting to LinkedIn');
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="glass-white p-12 rounded-lg max-w-md w-full text-center">
        {status === 'processing' && (
          <>
            <Loader2 className="h-16 w-16 mx-auto mb-6 animate-spin text-blue-600" />
            <h2 className="text-2xl mb-2">Connecting LinkedIn</h2>
            <p className="text-muted-foreground">{message}</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <CheckCircle2 className="h-16 w-16 mx-auto mb-6 text-green-500" />
            <h2 className="text-2xl mb-2">Success!</h2>
            <p className="text-muted-foreground">{message}</p>
            <p className="text-sm text-muted-foreground mt-4">
              {window.opener ? 'This window will close automatically...' : 'Redirecting...'}
            </p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <XCircle className="h-16 w-16 mx-auto mb-6 text-red-500" />
            <h2 className="text-2xl mb-2">Connection Failed</h2>
            <p className="text-muted-foreground mb-6">{message}</p>
            <button
              onClick={() => window.close()}
              className="premium-button glass-accent-blue px-6 py-3 rounded-lg"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
}

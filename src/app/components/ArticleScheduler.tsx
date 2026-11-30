import { useState } from "react";
import { Button } from "./ui/button";
import { ArrowLeft, Clock, Play, CheckCircle2, AlertCircle } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface ArticleSchedulerProps {
  user: any;
  onBack: () => void;
}

export function ArticleScheduler({ user, onBack }: ArticleSchedulerProps) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Admin email - security check
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  const handleRunCron = async () => {
    try {
      setRunning(true);
      setError(null);
      setResult(null);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to run the scheduler');
        return;
      }
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/cron/publish-scheduled`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to run scheduler');
      }
    } catch (err) {
      console.error('Error running scheduler:', err);
      setError('Failed to run scheduler');
    } finally {
      setRunning(false);
    }
  };
  
  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <h2 className="text-2xl mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            You do not have permission to manage article scheduling.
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
          <Clock className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
          <div>
            <h2 className="text-3xl">Article Scheduler</h2>
            <p className="text-muted-foreground">
              Publish scheduled articles and auto-post to LinkedIn
            </p>
          </div>
        </div>
      </div>
      
      {/* Info Cards */}
      <div className="space-y-6">
        {/* How It Works */}
        <div className="glass-white p-6 rounded-lg">
          <h3 className="text-xl mb-4">How Automatic Publishing Works</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="text-foreground">Schedule an article</p>
                <p className="text-xs">In the blog editor, set a future publish date and time</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="text-foreground">Cron job checks every 5 minutes</p>
                <p className="text-xs">The system automatically checks for articles ready to publish</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                3
              </div>
              <div>
                <p className="text-foreground">Articles publish automatically</p>
                <p className="text-xs">When the scheduled time arrives, articles are published</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                4
              </div>
              <div>
                <p className="text-foreground">Auto-post to LinkedIn</p>
                <p className="text-xs">If enabled, the article is automatically shared to LinkedIn</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Manual Trigger */}
        <div className="glass-white p-6 rounded-lg">
          <h3 className="text-xl mb-4">Manual Trigger</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Use this button to manually check for and publish scheduled articles. 
            This is useful for testing or if you want to publish an article before the next automatic check.
          </p>
          
          <Button
            onClick={handleRunCron}
            disabled={running}
            className="premium-button glass-accent-cyan"
          >
            {running ? (
              <>
                <Clock className="h-4 w-4 mr-2 animate-spin" />
                Checking for scheduled articles...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Run Scheduler Now
              </>
            )}
          </Button>
        </div>
        
        {/* Results */}
        {result && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-600 dark:text-green-400 p-6 rounded-lg">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium mb-2">Scheduler completed successfully!</p>
                <div className="space-y-1 text-sm">
                  <p>✅ {result.publishedCount} article(s) published</p>
                  <p>📱 {result.linkedInCount} post(s) shared to LinkedIn</p>
                  {result.errors && result.errors.length > 0 && (
                    <div className="mt-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 p-3 rounded">
                      <p className="font-medium mb-1">Errors encountered:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {result.errors.map((err: any, i: number) => (
                          <li key={i}>{err.title}: {err.error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 p-6 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-6 w-6 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Setup Instructions */}
        <div className="glass-white p-6 rounded-lg">
          <h3 className="text-xl mb-4">Setting Up Automatic Publishing</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>To enable fully automatic publishing, you need to set up a cron job:</p>
            
            <div className="bg-muted p-4 rounded-lg mt-3">
              <h4 className="font-medium text-foreground mb-2">Option 1: Using Supabase Edge Functions (Recommended)</h4>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Go to your Supabase Dashboard → Edge Functions</li>
                <li>Click on "Cron Jobs" or "Scheduled Functions"</li>
                <li>Create a new cron job with the following settings:</li>
              </ol>
              <div className="bg-background p-3 rounded mt-2 font-mono text-xs">
                <p>Name: publish-scheduled-articles</p>
                <p>Schedule: */5 * * * * (every 5 minutes)</p>
                <p>Endpoint: /functions/v1/make-server-df0cc4d6/cron/publish-scheduled</p>
                <p>Method: POST</p>
              </div>
            </div>
            
            <div className="bg-muted p-4 rounded-lg mt-3">
              <h4 className="font-medium text-foreground mb-2">Option 2: Using External Cron Service</h4>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Use a service like cron-job.org or EasyCron</li>
                <li>Set up a job to call this URL every 5 minutes:</li>
              </ol>
              <div className="bg-background p-3 rounded mt-2 font-mono text-xs break-all">
                https://{projectId}.supabase.co/functions/v1/make-server-df0cc4d6/cron/publish-scheduled
              </div>
              <p className="mt-2 text-xs">Method: POST</p>
            </div>
            
            <div className="mt-4 p-3 bg-cyan-500/10 border border-cyan-500/30 rounded">
              <p className="text-xs text-cyan-600 dark:text-cyan-300">
                💡 Tip: Once set up, you won't need to manually trigger the scheduler. 
                Your articles will automatically publish and post to LinkedIn at their scheduled times!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

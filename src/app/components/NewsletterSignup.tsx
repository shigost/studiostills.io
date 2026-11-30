import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Mail, Check, ArrowRight } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface NewsletterSignupProps {
  variant?: 'default' | 'compact' | 'inline';
  source?: string;
  className?: string;
}

export function NewsletterSignup({ variant = 'default', source = 'website', className = '' }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/newsletter/subscribe`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            name,
            source
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setEmail('');
        setName('');
        
        // Log email status for transparency
        if (data.emailStatus && data.emailStatus !== 'sent') {
          console.log('Newsletter subscription successful, but welcome email status:', data.emailStatus);
          if (data.emailNote) {
            console.log('Note:', data.emailNote);
          }
        }
        
        // Reset success message after 5 seconds
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError(data.error || 'Failed to subscribe. Please try again.');
      }
    } catch (err) {
      console.error('Newsletter subscription error:', err);
      setError('Failed to subscribe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={`glass-accent-emerald p-6 rounded-lg text-center ${className}`}>
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="h-6 w-6 text-white" />
        </div>
        <h3 className="text-lg mb-2 text-cyan-700 dark:text-cyan-300">You're subscribed! 🎉</h3>
        <p className="text-sm text-muted-foreground mb-2">
          You'll receive monthly product and growth insights. Welcome aboard!
        </p>
        <p className="text-xs text-muted-foreground opacity-75">
          Note: Welcome emails are currently being set up. You won't miss any content!
        </p>
      </div>
    );
  }

  // Compact variant (single line with email only)
  if (variant === 'compact') {
    return (
      <form onSubmit={handleSubscribe} className={`${className}`}>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="flex-1"
            required
          />
          <Button 
            type="submit" 
            disabled={loading}
            className="premium-button glass-accent-emerald"
          >
            {loading ? 'Subscribing...' : 'Subscribe'}
          </Button>
        </div>
        {error && (
          <p className="text-sm text-destructive mt-2">{error}</p>
        )}
      </form>
    );
  }

  // Inline variant (single line with name + email)
  if (variant === 'inline') {
    return (
      <form onSubmit={handleSubscribe} className={`${className}`}>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            className="flex-1"
          />
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="flex-1"
            required
          />
          <Button 
            type="submit" 
            disabled={loading}
            className="premium-button glass-accent-emerald group"
          >
            <Mail className="h-4 w-4 mr-2" />
            {loading ? 'Subscribing...' : 'Subscribe'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
        {error && (
          <p className="text-sm text-destructive mt-2">{error}</p>
        )}
      </form>
    );
  }

  // Default variant (full card with name + email)
  return (
    <div className={`glass-white p-8 rounded-lg ${className}`}>
      <div className="text-center mb-6">
        <div className="w-16 h-16 glass-accent-blue rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Mail className="h-8 w-8 text-blue-600 dark:text-blue-300" />
        </div>
        <h3 className="text-xl mb-2">Get Monthly Product Articles</h3>
        <p className="text-muted-foreground">
          Join founders and product leaders who get practical insights on building and growing digital products.
        </p>
      </div>

      <form onSubmit={handleSubscribe} className="space-y-4">
        <div>
          <Input
            type="text"
            placeholder="Your name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
        </div>
        
        <div>
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        {error && (
          <div className="p-3 glass-white border-l-4 border-destructive rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full premium-button glass-accent-emerald group"
          size="lg"
        >
          <Mail className="h-4 w-4 mr-2" />
          {loading ? 'Subscribing...' : 'Subscribe to Articles'}
          <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </form>

      <p className="text-xs text-center text-muted-foreground mt-4">
        No spam. Unsubscribe anytime. We respect your inbox.
      </p>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { FileEdit, Calendar, Clock } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface Draft {
  id: string;
  title: string;
  excerpt: string;
  status: 'draft' | 'scheduled';
  scheduledFor?: string;
  updatedAt: string;
  createdAt: string;
  category: string;
}

interface DraftsListProps {
  onEditDraft: (draftId: string) => void;
}

export function DraftsList({ onEditDraft }: DraftsListProps) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [scheduled, setScheduled] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'drafts' | 'scheduled'>('drafts');

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to view drafts');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/admin/posts`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        // Separate drafts and scheduled posts
        const draftPosts = data.posts.filter((post: Draft) => post.status === 'draft');
        const scheduledPosts = data.posts.filter((post: Draft) => post.status === 'scheduled');
        
        setDrafts(draftPosts);
        setScheduled(scheduledPosts);
      } else {
        setError(data.error || 'Failed to load drafts');
      }
    } catch (err) {
      console.error('Error fetching drafts:', err);
      setError('Failed to load drafts');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6">
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="glass-white overflow-hidden animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-4"></div>
                <div className="h-8 bg-muted rounded mb-4"></div>
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-4xl px-6 text-center">
        <div className="glass-white p-12 rounded-lg">
          <p className="text-destructive mb-4">{error}</p>
          <Button 
            onClick={fetchDrafts}
            className="premium-button glass-accent-blue"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const currentList = activeTab === 'drafts' ? drafts : scheduled;

  return (
    <div className="container mx-auto max-w-6xl px-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl mb-4">Your Content</h2>
        <p className="text-muted-foreground mb-6">
          Manage your drafts and scheduled posts
        </p>

        {/* Tabs */}
        <div className="flex space-x-3">
          <button
            onClick={() => setActiveTab('drafts')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'drafts'
                ? 'glass-accent-emerald text-cyan-600 dark:text-cyan-300'
                : 'glass-white hover:glass-accent-emerald'
            }`}
          >
            <FileEdit className="h-4 w-4 inline mr-2" />
            Drafts ({drafts.length})
          </button>
          <button
            onClick={() => setActiveTab('scheduled')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'scheduled'
                ? 'glass-accent-emerald text-cyan-600 dark:text-cyan-300'
                : 'glass-white hover:glass-accent-emerald'
            }`}
          >
            <Calendar className="h-4 w-4 inline mr-2" />
            Scheduled ({scheduled.length})
          </button>
        </div>
      </div>

      {/* Drafts/Scheduled List */}
      {currentList.length === 0 ? (
        <div className="text-center glass-white p-12 rounded-lg">
          <p className="text-muted-foreground text-lg">
            {activeTab === 'drafts' 
              ? 'No drafts yet. Start writing your first article!' 
              : 'No scheduled posts. Schedule a post to see it here.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {currentList.map((post) => (
            <Card
              key={post.id}
              className="glass-white overflow-hidden hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
              onClick={() => onEditDraft(post.id)}
            >
              <CardContent className="p-6">
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-4">
                  <Badge 
                    className={
                      post.status === 'scheduled'
                        ? 'glass-accent-blue text-blue-600 dark:text-blue-300'
                        : 'glass-accent-emerald text-cyan-600 dark:text-cyan-300'
                    }
                  >
                    {post.status === 'scheduled' ? 'Scheduled' : 'Draft'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {post.category}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl mb-3 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                  {post.title || 'Untitled Draft'}
                </h3>

                {/* Excerpt */}
                {post.excerpt && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                )}

                {/* Meta Info */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-3 w-3" />
                    <span>Updated {formatRelativeTime(post.updatedAt)}</span>
                  </div>
                  
                  {post.status === 'scheduled' && post.scheduledFor && (
                    <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-300">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(post.scheduledFor)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

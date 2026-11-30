import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { ArrowLeft, Save, Eye, Trash2, Clock, Send, Calendar, Linkedin } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface BlogEditorProps {
  postId?: string | null;
  user: any;
  onBack: () => void;
  onSaveComplete: () => void;
}

export function BlogEditor({ postId, user, onBack, onSaveComplete }: BlogEditorProps) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [published, setPublished] = useState(false);
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'published'>('draft');
  const [scheduledFor, setScheduledFor] = useState('');
  const [autoPostLinkedIn, setAutoPostLinkedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [currentPostId, setCurrentPostId] = useState(postId);
  
  // Admin email - security check
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <h2 className="text-2xl mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            You do not have permission to create or edit articles.
          </p>
          <button
            onClick={onBack}
            className="premium-button glass-accent-blue px-6 py-3 rounded-lg"
          >
            Back to Articles
          </button>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (postId) {
      setCurrentPostId(postId);
      fetchPost();
    }
  }, [postId]);

  const fetchPost = async () => {
    if (!postId) return;

    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${postId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        const post = data.post;
        setTitle(post.title);
        setSlug(post.slug);
        setExcerpt(post.excerpt);
        setContent(post.content);
        setCoverImage(post.coverImage || '');
        setCategory(post.category);
        setTags(post.tags.join(', '));
        setPublished(post.published);
        setStatus(post.status || 'draft');
        setAutoPostLinkedIn(post.autoPostLinkedIn !== false); // Default to true
        // Format scheduledFor for datetime-local input
        if (post.scheduledFor) {
          const date = new Date(post.scheduledFor);
          const formatted = date.toISOString().slice(0, 16);
          setScheduledFor(formatted);
        }
      } else {
        setError(data.error || 'Failed to load post');
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  // Autosave draft function
  const autoSaveDraft = async () => {
    // Don't autosave if there's no content
    if (!title && !content) {
      return;
    }

    try {
      setAutoSaving(true);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        return;
      }

      const postData = {
        title: title || 'Untitled Draft',
        slug: slug || generateSlug(title || 'untitled-draft'),
        excerpt,
        content,
        coverImage,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        published: false,
        status: 'draft',
        scheduledFor: null
      };

      const url = currentPostId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${currentPostId}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`;

      const method = currentPostId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (data.success) {
        // If this was a new post, store the ID for future autosaves
        if (!currentPostId && data.postId) {
          setCurrentPostId(data.postId);
        }
        setLastSaved(new Date());
      }
    } catch (err) {
      console.error('Error autosaving draft:', err);
    } finally {
      setAutoSaving(false);
    }
  };

  // Handle field blur for autosave
  const handleFieldBlur = () => {
    autoSaveDraft();
  };

  const handleSave = async () => {
    if (!title || !content) {
      setError('Title and content are required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to save posts');
        return;
      }

      const postData = {
        title,
        slug: slug || generateSlug(title),
        excerpt,
        content,
        coverImage,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        published: false,
        status: 'draft',
        scheduledFor: null
      };

      const url = currentPostId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${currentPostId}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`;

      const method = currentPostId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (data.success) {
        if (!currentPostId && data.postId) {
          setCurrentPostId(data.postId);
        }
        setLastSaved(new Date());
        alert('Draft saved successfully!');
      } else {
        setError(data.error || 'Failed to save post');
      }
    } catch (err) {
      console.error('Error saving post:', err);
      setError('Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!title || !content) {
      setError('Title and content are required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to publish posts');
        return;
      }

      const postData = {
        title,
        slug: slug || generateSlug(title),
        excerpt,
        content,
        coverImage,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        published: true,
        status: 'published',
        scheduledFor: null,
        autoPostLinkedIn
      };

      const url = currentPostId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${currentPostId}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`;

      const method = currentPostId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (data.success) {
        alert('Post published successfully!');
        onSaveComplete();
      } else {
        setError(data.error || 'Failed to publish post');
      }
    } catch (err) {
      console.error('Error publishing post:', err);
      setError('Failed to publish post');
    } finally {
      setSaving(false);
    }
  };

  const handleSchedule = async () => {
    if (!title || !content) {
      setError('Title and content are required');
      return;
    }

    if (!scheduledFor) {
      setError('Please select a date and time to schedule the post');
      return;
    }

    const scheduledDate = new Date(scheduledFor);
    if (scheduledDate <= new Date()) {
      setError('Scheduled date must be in the future');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to schedule posts');
        return;
      }

      const postData = {
        title,
        slug: slug || generateSlug(title),
        excerpt,
        content,
        coverImage,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        published: false,
        status: 'scheduled',
        scheduledFor: scheduledDate.toISOString(),
        autoPostLinkedIn
      };

      const url = currentPostId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${currentPostId}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`;

      const method = currentPostId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Post scheduled for ${scheduledDate.toLocaleString()}!`);
        onSaveComplete();
      } else {
        setError(data.error || 'Failed to schedule post');
      }
    } catch (err) {
      console.error('Error scheduling post:', err);
      setError('Failed to schedule post');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!currentPostId) return;

    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to delete posts');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${currentPostId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        alert('Post deleted successfully!');
        onBack();
      } else {
        setError(data.error || 'Failed to delete post');
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      setError('Failed to delete post');
    } finally {
      setSaving(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    // Auto-generate slug if not manually set
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value));
    }
  };

  const formatLastSaved = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 10) return 'just now';
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-6">
        <div className="glass-white p-12 rounded-lg animate-pulse">
          <div className="h-8 bg-muted rounded mb-8"></div>
          <div className="space-y-4">
            <div className="h-12 bg-muted rounded"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (previewMode) {
    return (
      <div className="container mx-auto max-w-4xl px-6">
        <div className="mb-8 flex items-center justify-between">
          <Button
            onClick={() => setPreviewMode(false)}
            variant="ghost"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Editor
          </Button>
        </div>

        <article className="glass-white rounded-lg overflow-hidden p-12">
          {coverImage && (
            <div className="h-96 -mx-12 -mt-12 mb-8 overflow-hidden">
              <img
                src={coverImage}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="mb-4">
            <span className="glass-accent-emerald px-3 py-1 rounded-full text-sm text-cyan-600 dark:text-cyan-300">
              {category}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl mb-6">{title}</h1>
          
          <p className="text-xl text-muted-foreground mb-8">{excerpt}</p>

          <div 
            className="prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          {tags && (
            <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-border">
              {tags.split(',').map((tag, index) => (
                <span
                  key={index}
                  className="text-sm glass-light px-3 py-1 rounded-full"
                >
                  #{tag.trim()}
                </span>
              ))}
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-6">
      {/* Header Actions */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <Button
            onClick={onBack}
            variant="ghost"
            className="hover:scale-105 transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="flex items-center space-x-3">
            <Button
              onClick={() => setPreviewMode(true)}
              variant="outline"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            
            {currentPostId && (
              <Button
                onClick={handleDelete}
                variant="destructive"
                disabled={saving}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}

            <Button
              onClick={handleSave}
              disabled={saving || autoSaving}
              variant="outline"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Draft'}
            </Button>

            <Button
              onClick={handlePublish}
              disabled={saving || autoSaving}
              className="premium-button glass-accent-emerald"
            >
              <Send className="h-4 w-4 mr-2" />
              Publish Now
            </Button>
          </div>
        </div>
        
        {/* Autosave indicator */}
        <div className="flex justify-end">
          <div className="text-xs text-muted-foreground flex items-center space-x-2">
            {autoSaving ? (
              <>
                <Clock className="h-3 w-3 animate-spin" />
                <span>Saving...</span>
              </>
            ) : lastSaved ? (
              <>
                <Clock className="h-3 w-3" />
                <span>Last saved {formatLastSaved(lastSaved)}</span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 glass-white border-l-4 border-destructive rounded-lg">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {/* Editor Form */}
      <div className="glass-white rounded-lg p-8 space-y-6">
        {/* Title */}
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="Enter article title..."
            className="mt-2"
          />
        </div>

        {/* Slug */}
        <div>
          <Label htmlFor="slug">URL Slug</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="auto-generated-from-title"
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Leave blank to auto-generate from title
          </p>
        </div>

        {/* Excerpt */}
        <div>
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="Brief summary of the article..."
            rows={3}
            className="mt-2"
          />
        </div>

        {/* Cover Image */}
        <div>
          <Label htmlFor="coverImage">Cover Image URL</Label>
          <Input
            id="coverImage"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="https://example.com/image.jpg"
            className="mt-2"
          />
          {coverImage && (
            <div className="mt-3 rounded-lg overflow-hidden h-48">
              <img
                src={coverImage}
                alt="Cover preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Category */}
        <div>
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="e.g., Marketing Strategy, Lead Generation"
            className="mt-2"
          />
        </div>

        {/* Tags */}
        <div>
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="b2b, marketing, automation (comma-separated)"
            className="mt-2"
          />
        </div>

        {/* Content */}
        <div>
          <Label htmlFor="content">Content * (HTML supported)</Label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleFieldBlur}
            placeholder="Write your article content here... You can use HTML tags for formatting."
            rows={20}
            className="mt-2 font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Tip: Use HTML tags like &lt;h2&gt;, &lt;p&gt;, &lt;ul&gt;, &lt;strong&gt;, etc. for formatting
          </p>
        </div>

        {/* Scheduling Section */}
        <div className="border-t border-border pt-6">
          <h3 className="text-lg mb-4">Publishing Options</h3>
          
          <div className="space-y-4">
            {/* Schedule for later */}
            <div className="glass-light p-4 rounded-lg">
              <div className="flex items-center space-x-3 mb-3">
                <Calendar className="h-5 w-5 text-cyan-600 dark:text-cyan-300" />
                <Label htmlFor="scheduledFor">Schedule for Later</Label>
              </div>
              <Input
                type="datetime-local"
                id="scheduledFor"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="mt-2"
                min={new Date().toISOString().slice(0, 16)}
              />
              {scheduledFor && (
                <div className="mt-3">
                  <Button
                    onClick={handleSchedule}
                    disabled={saving || autoSaving}
                    className="premium-button glass-accent-blue"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Post
                  </Button>
                </div>
              )}
            </div>

            {status === 'scheduled' && scheduledFor && (
              <div className="glass-accent-emerald p-4 rounded-lg">
                <p className="text-sm text-cyan-600 dark:text-cyan-300">
                  ✓ This post is scheduled to publish on{' '}
                  {new Date(scheduledFor).toLocaleString()}
                </p>
              </div>
            )}

            {/* LinkedIn Auto-Post Toggle */}
            <div className="glass-light p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Linkedin className="h-5 w-5 text-blue-600" />
                  <div>
                    <Label htmlFor="autoPostLinkedIn" className="cursor-pointer">
                      Auto-post to LinkedIn
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Automatically share this article to your Studio Stills LinkedIn when published
                    </p>
                  </div>
                </div>
                <Switch
                  id="autoPostLinkedIn"
                  checked={autoPostLinkedIn}
                  onCheckedChange={setAutoPostLinkedIn}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

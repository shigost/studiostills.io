import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { NewsletterSignup } from "./NewsletterSignup";
import { 
  ArrowLeft, 
  Calendar, 
  Eye, 
  Heart, 
  Share2, 
  Clock,
  Edit,
  Linkedin,
  Twitter,
  Facebook,
  Link as LinkIcon
} from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BlogPostProps {
  postId: string;
  onBack: () => void;
  onEdit?: (postId: string) => void;
  user?: any;
  isAdmin?: boolean;
}

interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  coverImage?: string;
  category: string;
  tags: string[];
  author: {
    name: string;
    email: string;
  };
  publishedAt: string;
  views: number;
  likes: number;
  shares: number;
}

export function BlogPost({ postId, onBack, onEdit, user, isAdmin }: BlogPostProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLiked, setHasLiked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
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
        setPost(data.post);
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

  const handleLike = async () => {
    if (hasLiked || !post) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${postId}/like`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setPost({ ...post, likes: data.likes });
        setHasLiked(true);
        // Store in localStorage to prevent multiple likes
        localStorage.setItem(`liked_${postId}`, 'true');
      }
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleShare = async (platform: string) => {
    if (!post) return;

    const url = window.location.href;
    const text = `${post.title} - ${post.excerpt}`;

    // Track share
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${postId}/share`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );
      
      // Update local state
      setPost({ ...post, shares: (post.shares || 0) + 1 });
    } catch (err) {
      console.error('Error tracking share:', err);
    }

    // Open share dialog
    switch (platform) {
      case 'linkedin':
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          '_blank',
          'width=600,height=600'
        );
        break;
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          '_blank',
          'width=600,height=600'
        );
        break;
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          '_blank',
          'width=600,height=600'
        );
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        alert('Link copied to clipboard!');
        break;
    }

    setShowShareMenu(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const calculateReadTime = (content: string) => {
    const words = content?.split(/\s+/).length || 0;
    const minutes = Math.ceil(words / 200);
    return minutes;
  };

  useEffect(() => {
    // Check if user has already liked this post
    const liked = localStorage.getItem(`liked_${postId}`);
    if (liked) {
      setHasLiked(true);
    }
  }, [postId]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-6">
        <div className="glass-white p-12 rounded-lg animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="h-64 bg-muted rounded mb-8"></div>
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container mx-auto max-w-4xl px-6 text-center">
        <div className="glass-white p-12 rounded-lg">
          <p className="text-destructive mb-4">{error || 'Post not found'}</p>
          <Button onClick={onBack} className="premium-button glass-accent-blue">
            Back to Articles
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-6">
      {/* Back Button */}
      <div className="mb-8">
        <Button
          onClick={onBack}
          variant="ghost"
          className="glass-light hover:glass-accent-emerald hover:scale-105 transition-all duration-300"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Articles
        </Button>
      </div>

      {/* Article Content */}
      <article className="glass-white rounded-2xl overflow-hidden shadow-xl">
        {/* Cover Image with Gradient Overlay */}
        {post.coverImage && (
          <div className="h-[400px] md:h-[500px] overflow-hidden relative">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/50 to-transparent"></div>
            
            {/* Title Overlay on Image */}
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
              <Badge className="glass-frosted text-cyan-400 border-cyan-500/30 mb-4">
                {post.category}
              </Badge>
              <h1 className="text-4xl md:text-6xl mb-4 text-white drop-shadow-lg">
                {post.title}
              </h1>
            </div>
          </div>
        )}

        <div className="p-8 md:p-12 lg:px-16">
          {/* Title (if no cover image) */}
          {!post.coverImage && (
            <>
              <div className="mb-6">
                <Badge className="glass-accent-emerald text-cyan-600 dark:text-cyan-300">
                  {post.category}
                </Badge>
              </div>
              <h1 className="text-4xl md:text-6xl mb-8">
                {post.title}
              </h1>
            </>
          )}

          {/* Meta Info Bar */}
          <div className="glass-light rounded-xl p-6 mb-12">
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 glass-accent-emerald rounded-full flex items-center justify-center ring-2 ring-cyan-500/20">
                  <span className="text-cyan-600 dark:text-cyan-300">{post.author.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="font-medium">{post.author.name}</div>
                  <div className="text-xs text-muted-foreground">Author</div>
                </div>
              </div>
              
              <div className="h-8 w-px bg-border"></div>
              
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Calendar className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <span>{formatDate(post.publishedAt)}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Clock className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <span>{calculateReadTime(post.content)} min read</span>
              </div>
              
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Eye className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <span>{post.views} views</span>
              </div>
            </div>
          </div>

          {/* Content with Enhanced Typography */}
          <div 
            className="
              prose prose-lg dark:prose-invert max-w-none mb-12
              prose-headings:scroll-mt-20
              prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 
              prose-h2:pb-3 prose-h2:border-b prose-h2:border-cyan-500/20
              prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
              prose-h3:text-cyan-700 dark:prose-h3:text-cyan-400
              prose-p:leading-relaxed prose-p:mb-6
              prose-a:text-cyan-600 dark:prose-a:text-cyan-400 
              prose-a:no-underline prose-a:font-medium
              hover:prose-a:underline hover:prose-a:decoration-cyan-500
              prose-strong:text-foreground prose-strong:font-semibold
              prose-code:bg-cyan-50 dark:prose-code:bg-cyan-950/30
              prose-code:text-cyan-700 dark:prose-code:text-cyan-400
              prose-code:px-2 prose-code:py-0.5 prose-code:rounded
              prose-code:before:content-none prose-code:after:content-none
              prose-pre:glass-light prose-pre:border prose-pre:border-border
              prose-blockquote:glass-accent-emerald 
              prose-blockquote:border-l-4 prose-blockquote:border-cyan-500
              prose-blockquote:italic prose-blockquote:pl-6 prose-blockquote:py-4
              prose-ul:my-6 prose-ol:my-6
              prose-li:my-2 prose-li:leading-relaxed
              prose-img:rounded-xl prose-img:shadow-lg prose-img:my-8
            "
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Tags Section */}
          {post.tags && post.tags.length > 0 && (
            <div className="glass-light rounded-xl p-6 mb-8">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                <span className="text-sm text-muted-foreground">Topics Covered</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="glass-accent-emerald px-4 py-2 rounded-full text-sm text-cyan-700 dark:text-cyan-300 hover:scale-105 transition-transform duration-300 cursor-default"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Engagement Actions Bar */}
          <div className="glass-accent-emerald rounded-xl p-6 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleLike}
                  disabled={hasLiked}
                  className={`group flex items-center space-x-2 px-5 py-2.5 rounded-lg transition-all duration-300 ${
                    hasLiked
                      ? 'glass-frosted text-cyan-600 dark:text-cyan-300 cursor-not-allowed ring-2 ring-cyan-500/50'
                      : 'glass-white hover:glass-frosted hover:scale-105 hover:ring-2 hover:ring-cyan-500/30'
                  }`}
                >
                  <Heart className={`h-5 w-5 transition-all duration-300 ${hasLiked ? 'fill-current text-cyan-600 dark:text-cyan-400' : 'group-hover:scale-110'}`} />
                  <span className="font-medium">{post.likes}</span>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {hasLiked ? 'Liked' : 'Like'}
                  </span>
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="group flex items-center space-x-2 px-5 py-2.5 rounded-lg glass-white hover:glass-frosted hover:scale-105 hover:ring-2 hover:ring-cyan-500/30 transition-all duration-300"
                  >
                    <Share2 className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                    <span className="font-medium">{post.shares}</span>
                    <span className="text-xs text-muted-foreground hidden sm:inline">Share</span>
                  </button>

                  {showShareMenu && (
                    <div className="absolute top-full mt-3 left-0 glass-frosted rounded-xl p-2 shadow-xl z-10 min-w-[220px] border border-border">
                      <button
                        onClick={() => handleShare('linkedin')}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:glass-accent-blue transition-all duration-300 text-left group"
                      >
                        <Linkedin className="h-5 w-5 text-[#0077B5] group-hover:scale-110 transition-transform duration-300" />
                        <span>Share on LinkedIn</span>
                      </button>
                      <button
                        onClick={() => handleShare('twitter')}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:glass-accent-blue transition-all duration-300 text-left group"
                      >
                        <Twitter className="h-5 w-5 text-[#1DA1F2] group-hover:scale-110 transition-transform duration-300" />
                        <span>Share on Twitter</span>
                      </button>
                      <button
                        onClick={() => handleShare('facebook')}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:glass-accent-blue transition-all duration-300 text-left group"
                      >
                        <Facebook className="h-5 w-5 text-[#1877F2] group-hover:scale-110 transition-transform duration-300" />
                        <span>Share on Facebook</span>
                      </button>
                      <div className="h-px bg-border my-2"></div>
                      <button
                        onClick={() => handleShare('copy')}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:glass-accent-emerald transition-all duration-300 text-left group"
                      >
                        <LinkIcon className="h-5 w-5 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform duration-300" />
                        <span>Copy Link</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {isAdmin && onEdit && (
                <Button
                  onClick={() => onEdit(postId)}
                  className="glass-light hover:glass-accent-blue hover:scale-105 transition-all duration-300"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Article
                </Button>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Related Topics Callout */}
      <div className="mt-12 glass-accent-blue rounded-2xl p-8 md:p-10 border border-cyan-500/20">
        <div className="flex items-start space-x-4 mb-6">
          <div className="w-12 h-12 glass-accent-emerald rounded-xl flex items-center justify-center ring-2 ring-cyan-500/30 flex-shrink-0">
            <div className="w-3 h-3 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h3 className="text-2xl mb-2">Want More Articles Like This?</h3>
            <p className="text-muted-foreground">
              Subscribe to our newsletter for product strategy, growth tactics, and insights on building digital products that people love.
            </p>
          </div>
        </div>
        <NewsletterSignup source="blog-post" />
      </div>

      {/* Call to Action */}
      <div className="mt-8 glass-white rounded-2xl p-8 md:p-12 text-center border-2 border-cyan-500/20 hover:border-cyan-500/40 transition-all duration-500">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 glass-accent-emerald rounded-full px-4 py-2 mb-6">
            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-cyan-700 dark:text-cyan-300">Let's Work Together</span>
          </div>
          
          <h3 className="text-3xl md:text-4xl mb-4">
            Ready to Build Your Product?
          </h3>
          
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Get a strategic assessment of your product vision and discover how we can help you design, build, and grow a digital product that users love.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button className="premium-button glass-accent-emerald text-lg px-8 py-6 hover:scale-105 transition-all duration-300">
              Schedule a Consultation
            </Button>
            <Button 
              onClick={onBack}
              variant="outline" 
              className="glass-light hover:glass-accent-blue text-lg px-8 py-6 hover:scale-105 transition-all duration-300"
            >
              Read More Articles
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

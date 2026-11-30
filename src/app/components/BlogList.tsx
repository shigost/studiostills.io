import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Calendar, Eye, Heart, Share2, Clock } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BlogPost {
  id: string;
  title: string;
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

interface BlogListProps {
  onPostSelect: (postId: string) => void;
  user?: any;
  isAdmin?: boolean;
  onNewPost?: () => void;
}

export function BlogList({ onPostSelect, user, isAdmin, onNewPost }: BlogListProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setPosts(data.posts);
      } else {
        setError(data.error || 'Failed to load posts');
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(posts.map(post => post.category)))];
  
  const filteredPosts = selectedCategory === 'All' 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const calculateReadTime = (content: string) => {
    // Rough estimate: 200 words per minute
    const words = content?.split(/\s+/).length || 0;
    const minutes = Math.ceil(words / 200);
    return minutes;
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="glass-white overflow-hidden animate-pulse">
              <div className="h-48 bg-muted"></div>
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
          <button 
            onClick={fetchPosts}
            className="premium-button glass-accent-blue px-6 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-6">
      {/* Header Section */}
      <div className="text-center mb-16">
        <div className="glass-accent-emerald rounded-full px-5 py-2.5 text-cyan-600 dark:text-cyan-300 text-sm inline-flex items-center space-x-2 mb-6 hover:scale-105 transition-transform duration-300">
          <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-full animate-pulse"></div>
          <span>Expert Articles</span>
        </div>
        <h1 className="text-5xl md:text-6xl mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text">
          Product & Growth Articles
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          Strategic insights for founders building lifestyle apps and digital products—from product strategy and design to growth systems and launch execution.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3 mb-12 justify-center">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-5 py-2.5 rounded-xl transition-all duration-300 ${
              selectedCategory === category
                ? 'glass-accent-emerald text-cyan-600 dark:text-cyan-300 ring-2 ring-cyan-500/30 scale-105'
                : 'glass-white hover:glass-accent-emerald hover:scale-105'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="text-center glass-white p-12 rounded-lg">
          <p className="text-muted-foreground text-lg mb-4">
            {selectedCategory === 'All' 
              ? 'No articles published yet. Check back soon!' 
              : `No articles in "${selectedCategory}" category.`}
          </p>
          {isAdmin && onNewPost && selectedCategory === 'All' && (
            <button
              onClick={onNewPost}
              className="premium-button glass-accent-emerald px-6 py-3 rounded-lg"
            >
              Write the First Article
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <Card
              key={post.id}
              onClick={() => onPostSelect(post.id)}
              className="glass-white overflow-hidden cursor-pointer hover:scale-[1.03] hover:shadow-2xl hover:ring-2 hover:ring-cyan-500/20 transition-all duration-500 group rounded-2xl"
            >
              {/* Cover Image */}
              {post.coverImage && (
                <div className="h-56 overflow-hidden relative">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
                  <div className="absolute top-4 right-4">
                    <Badge className="glass-frosted text-xs border-cyan-500/30 text-cyan-400">
                      {post.category}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center space-x-3 text-xs text-white/90">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{formatDate(post.publishedAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{calculateReadTime(post.excerpt)} min</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <CardContent className="p-6">
                {/* Title */}
                <h3 className="text-xl mb-3 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors duration-300 leading-snug">
                  {post.title}
                </h3>

                {/* Excerpt */}
                <p className="text-muted-foreground mb-5 line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-5">
                    {post.tags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="text-xs glass-accent-emerald text-cyan-600 dark:text-cyan-300 px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {post.tags.length > 3 && (
                      <span className="text-xs glass-light px-3 py-1 rounded-full text-muted-foreground">
                        +{post.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Engagement Stats */}
                <div className="flex items-center justify-between glass-light rounded-lg px-4 py-3">
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1.5">
                      <Eye className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>{post.views || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Heart className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>{post.likes || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Share2 className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>{post.shares || 0}</span>
                    </div>
                  </div>
                  <div className="text-xs text-cyan-600 dark:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Read article →
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

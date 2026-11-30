import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { AlertCircle, CheckCircle2, RefreshCw, Eye, Save } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  publishedAt: string;
}

interface FormattedArticle extends Article {
  formattedContent: string;
  hasChanges: boolean;
}

interface ArticleBatchFormatterProps {
  user: any;
}

export function ArticleBatchFormatter({ user }: ArticleBatchFormatterProps) {
  const [articles, setArticles] = useState<FormattedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'before' | 'after'>('after');
  const [saveStatus, setSaveStatus] = useState<{ [key: string]: 'idle' | 'saving' | 'saved' | 'error' }>({});

  // Admin email - security check
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    fetchAndFormatArticles();
  }, []);

  const fetchAndFormatArticles = async () => {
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
        const formatted = data.posts.map((post: Article) => ({
          ...post,
          formattedContent: formatArticleContent(post.content),
          hasChanges: formatArticleContent(post.content) !== post.content
        }));
        setArticles(formatted);
      }
    } catch (err) {
      console.error('Error fetching articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatArticleContent = (html: string): string => {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Remove any existing formatting classes to start fresh
    const allElements = tempDiv.querySelectorAll('*');
    allElements.forEach(el => {
      el.classList.remove(
        'lead-paragraph', 'section-heading', 'subsection-heading', 
        'key-insight', 'stat-highlight', 'example-box', 'warning-box',
        'article-quote', 'styled-list', 'comparison-grid', 'cta-box'
      );
    });

    // Get all paragraphs
    const paragraphs = Array.from(tempDiv.querySelectorAll('p'));
    
    // Format first paragraph as lead if it's substantial
    if (paragraphs.length > 0 && paragraphs[0].textContent && paragraphs[0].textContent.length > 100) {
      const firstP = paragraphs[0];
      const wrapper = document.createElement('div');
      wrapper.className = 'lead-paragraph';
      firstP.parentNode?.insertBefore(wrapper, firstP);
      wrapper.appendChild(firstP);
    }

    // Format all H2 headings
    const h2s = tempDiv.querySelectorAll('h2');
    h2s.forEach(h2 => {
      if (!h2.className.includes('section-heading')) {
        h2.className = 'section-heading';
      }
    });

    // Format all H3 headings
    const h3s = tempDiv.querySelectorAll('h3');
    h3s.forEach(h3 => {
      if (!h3.className.includes('subsection-heading')) {
        h3.className = 'subsection-heading';
      }
    });

    // Format blockquotes
    const blockquotes = tempDiv.querySelectorAll('blockquote');
    blockquotes.forEach(bq => {
      if (!bq.className.includes('article-quote')) {
        bq.className = 'article-quote';
      }
    });

    // Format unordered lists
    const uls = tempDiv.querySelectorAll('ul');
    uls.forEach(ul => {
      // Don't format if already has a specific class or if it's inside another formatted element
      if (!ul.className && !ul.closest('.comparison-grid')) {
        ul.className = 'styled-list';
      }
    });

    // Format ordered lists
    const ols = tempDiv.querySelectorAll('ol');
    ols.forEach(ol => {
      if (!ol.className) {
        ol.className = 'styled-list numbered';
      }
    });

    // Look for divs or sections that might be callouts and format them
    const divs = tempDiv.querySelectorAll('div, section');
    divs.forEach(div => {
      const text = div.textContent?.toLowerCase() || '';
      const html = div.innerHTML.toLowerCase();
      
      // Skip if already formatted
      if (div.className.includes('lead-paragraph') || 
          div.className.includes('key-insight') ||
          div.className.includes('stat-highlight') ||
          div.className.includes('example-box') ||
          div.className.includes('warning-box') ||
          div.className.includes('cta-box')) {
        return;
      }

      // Detect stat/number highlights
      if ((/\d+%/.test(text) || /\d+x/.test(text)) && div.children.length <= 3 && text.length < 200) {
        div.className = 'stat-highlight';
        const firstText = div.firstChild;
        if (firstText && firstText.nodeType === 3) { // Text node
          const matches = firstText.textContent?.match(/(\d+%|\d+x)/);
          if (matches) {
            const number = matches[0];
            const rest = firstText.textContent?.replace(number, '').trim();
            firstText.textContent = '';
            const numDiv = document.createElement('div');
            numDiv.className = 'stat-number';
            numDiv.textContent = number;
            const labelDiv = document.createElement('div');
            labelDiv.className = 'stat-label';
            labelDiv.textContent = rest || '';
            div.appendChild(numDiv);
            div.appendChild(labelDiv);
          }
        }
      }
      
      // Detect key insights
      else if (text.includes('key') || text.includes('important') || text.includes('insight') || 
               text.includes('takeaway') || html.includes('💡') || html.includes('✨')) {
        if (!div.className.includes('key-insight') && div.children.length > 0) {
          div.className = 'key-insight';
          // Wrap content properly
          const content = div.innerHTML;
          div.innerHTML = `
            <div class="insight-icon">💡</div>
            <div class="insight-content">
              <h4 class="insight-title">Key Insight</h4>
              ${content}
            </div>
          `;
        }
      }
      
      // Detect examples
      else if (text.includes('example') || text.includes('case study') || text.includes('for instance')) {
        if (!div.className && div.children.length > 0) {
          div.className = 'example-box';
          const firstChild = div.firstElementChild;
          if (firstChild && (firstChild.tagName === 'H3' || firstChild.tagName === 'H4')) {
            firstChild.className = 'example-title';
          } else {
            const title = document.createElement('h4');
            title.className = 'example-title';
            title.textContent = 'Real-World Example';
            div.insertBefore(title, div.firstChild);
          }
        }
      }
      
      // Detect warnings
      else if (text.includes('warning') || text.includes('caution') || text.includes('important:') || 
               text.includes('note:') || html.includes('⚠') || html.includes('⚡')) {
        if (!div.className) {
          div.className = 'warning-box';
        }
      }
      
      // Detect CTAs
      else if ((text.includes('ready to') || text.includes('get started') || text.includes('contact') || 
                text.includes('schedule') || text.includes('learn more')) && 
               (div.querySelector('button') || div.querySelector('a') || text.length < 300)) {
        if (!div.className) {
          div.className = 'cta-box';
        }
      }
    });

    // Clean up empty class attributes
    tempDiv.querySelectorAll('[class=""]').forEach(el => {
      el.removeAttribute('class');
    });

    return tempDiv.innerHTML;
  };

  const saveFormattedArticle = async (articleId: string, formattedContent: string) => {
    setSaveStatus(prev => ({ ...prev, [articleId]: 'saving' }));
    
    try {
      // Get the user's access token
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;

      if (!accessToken) {
        throw new Error('No access token available. Please log in again.');
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts/${articleId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content: formattedContent
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server response error:', response.status, errorText);
        throw new Error(`Server returned ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      if (data.success) {
        console.log('Successfully saved article:', articleId);
        setSaveStatus(prev => ({ ...prev, [articleId]: 'saved' }));
        // Update the article in state to mark as no changes
        setArticles(prev => prev.map(a => 
          a.id === articleId ? { ...a, content: formattedContent, hasChanges: false } : a
        ));
        setTimeout(() => {
          setSaveStatus(prev => ({ ...prev, [articleId]: 'idle' }));
        }, 3000);
      } else {
        throw new Error(data.error || 'Unknown error from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Error saving article:', errorMessage);
      console.error('Full error:', err);
      setSaveStatus(prev => ({ ...prev, [articleId]: 'error' }));
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, [articleId]: 'idle' }));
      }, 3000);
    }
  };

  const saveAllArticles = async () => {
    setProcessing(true);
    const articlesToUpdate = articles.filter(a => a.hasChanges);
    
    for (const article of articlesToUpdate) {
      await saveFormattedArticle(article.id, article.formattedContent);
      // Small delay between saves to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setProcessing(false);
  };

  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <h2 className="text-2xl mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            You do not have permission to use the batch formatter.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <RefreshCw className="h-12 w-12 animate-spin mx-auto mb-4 text-cyan-600" />
          <p className="text-lg">Loading articles for formatting...</p>
        </div>
      </div>
    );
  }

  const selectedArticleData = selectedArticle 
    ? articles.find(a => a.id === selectedArticle) 
    : null;

  const articlesNeedingUpdate = articles.filter(a => a.hasChanges).length;

  return (
    <div className="container mx-auto max-w-7xl px-6 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl mb-4">Batch Article Formatter</h1>
        <p className="text-xl text-muted-foreground mb-6">
          Automatically apply consistent Studio Stills formatting to all published articles
        </p>
        
        {articlesNeedingUpdate > 0 ? (
          <div className="glass-accent-emerald rounded-xl p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-6 w-6 text-cyan-600 dark:text-cyan-400 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg mb-2">
                    {articlesNeedingUpdate} article{articlesNeedingUpdate !== 1 ? 's' : ''} ready for formatting
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Review the formatting changes below and save individual articles or apply all changes at once.
                  </p>
                </div>
              </div>
              <Button
                onClick={saveAllArticles}
                disabled={processing}
                className="premium-button glass-accent-emerald"
              >
                {processing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save All ({articlesNeedingUpdate})
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="glass-accent-blue rounded-xl p-6 mb-6">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400 mt-1" />
              <div>
                <h3 className="text-lg mb-1">All articles are formatted!</h3>
                <p className="text-muted-foreground">
                  All your published articles are using the consistent Studio Stills formatting.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Article List */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Panel - Article List */}
        <div className="space-y-4">
          <h2 className="text-2xl mb-4">Published Articles ({articles.length})</h2>
          
          {articles.map(article => (
            <Card
              key={article.id}
              onClick={() => setSelectedArticle(article.id)}
              className={`cursor-pointer transition-all duration-300 ${
                selectedArticle === article.id
                  ? 'glass-accent-emerald ring-2 ring-cyan-500/50'
                  : 'glass-white hover:glass-accent-blue'
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg flex-1">{article.title}</h3>
                  {article.hasChanges ? (
                    <Badge className="glass-accent-emerald text-cyan-600 dark:text-cyan-300 ml-2">
                      Needs Update
                    </Badge>
                  ) : (
                    <Badge className="glass-light ml-2">
                      ✓ Formatted
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{article.category}</span>
                  <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                </div>
                
                {article.hasChanges && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        saveFormattedArticle(article.id, article.formattedContent);
                      }}
                      disabled={saveStatus[article.id] === 'saving'}
                      className="w-full glass-accent-emerald hover:scale-105 transition-all duration-300"
                      size="sm"
                    >
                      {saveStatus[article.id] === 'saving' ? (
                        <>
                          <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : saveStatus[article.id] === 'saved' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 mr-2" />
                          Saved!
                        </>
                      ) : saveStatus[article.id] === 'error' ? (
                        <>
                          <AlertCircle className="h-3 w-3 mr-2" />
                          Error - Retry
                        </>
                      ) : (
                        <>
                          <Save className="h-3 w-3 mr-2" />
                          Save Formatting
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Right Panel - Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          {selectedArticleData ? (
            <Card className="glass-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl">Preview</h2>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => setPreviewMode('before')}
                      variant={previewMode === 'before' ? 'default' : 'outline'}
                      size="sm"
                      className={previewMode === 'before' ? 'glass-accent-blue' : 'glass-light'}
                    >
                      Before
                    </Button>
                    <Button
                      onClick={() => setPreviewMode('after')}
                      variant={previewMode === 'after' ? 'default' : 'outline'}
                      size="sm"
                      className={previewMode === 'after' ? 'glass-accent-emerald' : 'glass-light'}
                    >
                      After
                    </Button>
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="text-xl mb-2">{selectedArticleData.title}</h3>
                  <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                    <Badge className="glass-light">{selectedArticleData.category}</Badge>
                    <span>{new Date(selectedArticleData.publishedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="glass-light rounded-xl p-6 max-h-[600px] overflow-y-auto">
                  <div
                    className="prose prose-lg dark:prose-invert max-w-none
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
                      prose-img:rounded-xl prose-img:shadow-lg prose-img:my-8"
                    dangerouslySetInnerHTML={{ 
                      __html: previewMode === 'before' 
                        ? selectedArticleData.content 
                        : selectedArticleData.formattedContent 
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="glass-white">
              <CardContent className="p-12 text-center">
                <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-lg text-muted-foreground">
                  Select an article to preview formatting changes
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

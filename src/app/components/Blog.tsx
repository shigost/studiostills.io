import { useState, useEffect } from "react";
import { BlogList } from "./BlogList";
import { BlogPost } from "./BlogPost";
import { BlogEditor } from "./BlogEditor";
import { DraftsList } from "./DraftsList";
import { ArticleFormatter } from "./ArticleFormatter";
import { ArticleBatchFormatter } from "./ArticleBatchFormatter";
import { ArticleImporter } from "./ArticleImporter";
import { LinkedInSettings } from "./LinkedInSettings";
import { X, PenSquare, FileEdit, Palette, Wand2, Upload, Linkedin, MoreVertical, Settings } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "./ui/dropdown-menu";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

interface BlogProps extends SiteNavigationProps {
  onClose: () => void;
  user?: any;
}

export function Blog({ onClose, user, ...navProps }: BlogProps) {
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [showDrafts, setShowDrafts] = useState(false);
  const [showFormatter, setShowFormatter] = useState(false);
  const [showBatchFormatter, setShowBatchFormatter] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [showLinkedInSettings, setShowLinkedInSettings] = useState(false);
  const [linkedInConnected, setLinkedInConnected] = useState(false);
  
  // Admin email - only this user can create/edit articles
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (isAdmin) {
      checkLinkedInStatus();
    }
  }, [isAdmin]);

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
      if (data.success && data.connected) {
        setLinkedInConnected(true);
      }
    } catch (err) {
      console.error('Error checking LinkedIn status:', err);
    }
  };

  const handlePostSelect = (postId: string) => {
    setSelectedPost(postId);
  };

  const handleBack = () => {
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
    setShowFormatter(false);
    setShowBatchFormatter(false);
    setShowImporter(false);
    setShowLinkedInSettings(false);
    
    // Re-check LinkedIn status when returning to main view
    if (isAdmin) {
      checkLinkedInStatus();
    }
  };

  const handleNewPost = () => {
    setIsEditing(true);
    setEditingPostId(null);
    setSelectedPost(null);
    setShowDrafts(false);
  };

  const handleEditPost = (postId: string) => {
    setIsEditing(true);
    setEditingPostId(postId);
    setSelectedPost(null);
    setShowDrafts(false);
  };

  const handleSaveComplete = () => {
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
  };

  const handleViewDrafts = () => {
    setShowDrafts(true);
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowFormatter(false);
    setShowLinkedInSettings(false);
  };

  const handleShowFormatter = () => {
    setShowFormatter(true);
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
    setShowBatchFormatter(false);
  };

  const handleShowBatchFormatter = () => {
    setShowBatchFormatter(true);
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
    setShowFormatter(false);
    setShowImporter(false);
    setShowLinkedInSettings(false);
  };

  const handleShowImporter = () => {
    setShowImporter(true);
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
    setShowFormatter(false);
    setShowBatchFormatter(false);
    setShowLinkedInSettings(false);
  };

  const handleShowLinkedInSettings = () => {
    setShowLinkedInSettings(true);
    setSelectedPost(null);
    setIsEditing(false);
    setEditingPostId(null);
    setShowDrafts(false);
    setShowFormatter(false);
    setShowBatchFormatter(false);
    setShowImporter(false);
  };

  const handleImportComplete = () => {
    setShowImporter(false);
    setShowDrafts(true); // Show drafts after import
  };

  const getPageTitle = () => {
    if (isEditing) return 'Blog Editor';
    if (selectedPost) return 'Article';
    if (showLinkedInSettings) return 'LinkedIn Integration';
    if (showImporter) return 'Import Articles';
    if (showDrafts) return 'Drafts & Scheduled';
    if (showBatchFormatter) return 'Batch Formatter';
    if (showFormatter) return 'Content Formatter';
    return 'Blog & Articles';
  };

  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Full Navigation */}
      <SiteNavigation user={user} {...navProps} />

      {/* Content */}
      <div className="pt-24 pb-12">
        {/* Admin Toolbar - Only visible to admin and not in editing mode */}
        {isAdmin && !isEditing && !selectedPost && (
          <div className="container mx-auto px-6 mb-8 flex justify-between items-center">
             <h1 className="text-3xl font-bold tracking-tight">
                {getPageTitle()}
             </h1>
             
             <div className="flex items-center space-x-3">
                {!showDrafts && !showFormatter && !showBatchFormatter && !showImporter && !showLinkedInSettings && (
                  <>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="glass-white hover:glass-accent-blue"
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Management
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 glass-white">
                        <DropdownMenuLabel>Content Tools</DropdownMenuLabel>
                        <DropdownMenuItem onClick={handleViewDrafts} className="cursor-pointer">
                          <FileEdit className="h-4 w-4 mr-2" />
                          View Drafts
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleShowImporter} className="cursor-pointer">
                          <Upload className="h-4 w-4 mr-2" />
                          Import Articles
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Formatting</DropdownMenuLabel>
                        <DropdownMenuItem onClick={handleShowBatchFormatter} className="cursor-pointer">
                          <Wand2 className="h-4 w-4 mr-2" />
                          Auto-Format
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleShowFormatter} className="cursor-pointer">
                          <Palette className="h-4 w-4 mr-2" />
                          Style Guide
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Integrations</DropdownMenuLabel>
                        <DropdownMenuItem onClick={handleShowLinkedInSettings} className="cursor-pointer">
                          <Linkedin className={`h-4 w-4 mr-2 ${linkedInConnected ? 'text-blue-600' : ''}`} />
                          {linkedInConnected ? 'LinkedIn Connected' : 'Connect LinkedIn'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                      onClick={handleNewPost}
                      className="premium-button glass-accent-emerald"
                    >
                      <PenSquare className="h-4 w-4 mr-2" />
                      New Article
                    </Button>
                  </>
                )}
                {(showDrafts || showFormatter || showBatchFormatter || showImporter || showLinkedInSettings) && (
                  <Button
                    onClick={handleBack}
                    variant="outline"
                    className="glass-white hover:glass-accent-emerald"
                  >
                    View Published
                  </Button>
                )}
              </div>
          </div>
        )}

        {/* Views */}
        {isEditing ? (
          <BlogEditor
            postId={editingPostId}
            user={user}
            onBack={handleBack}
            onSaveComplete={handleSaveComplete}
          />
        ) : selectedPost ? (
          <BlogPost
            postId={selectedPost}
            onBack={handleBack}
            onEdit={isAdmin ? handleEditPost : undefined}
            user={user}
            isAdmin={isAdmin}
          />
        ) : showLinkedInSettings ? (
          <LinkedInSettings
            user={user}
            onBack={handleBack}
          />
        ) : showImporter ? (
          <ArticleImporter
            user={user}
            onBack={handleBack}
            onImportComplete={handleImportComplete}
          />
        ) : showBatchFormatter ? (
          <ArticleBatchFormatter user={user} />
        ) : showFormatter ? (
          <ArticleFormatter onClose={handleBack} />
        ) : showDrafts ? (
          <DraftsList onEditDraft={handleEditPost} />
        ) : (
          <BlogList
            onPostSelect={handlePostSelect}
            user={user}
            isAdmin={isAdmin}
            onNewPost={isAdmin ? handleNewPost : undefined}
          />
        )}
      </div>
    </div>
  );
}

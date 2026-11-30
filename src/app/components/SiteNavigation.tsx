import { Button } from "./ui/button";
import { 
  ArrowRight, 
  Mail, 
  Linkedin, 
  Phone, 
  Menu, 
  X, 
  Settings, 
  LogIn, 
  Image, 
  Heart, 
  Sparkles, 
  Quote, 
  Brain, 
  FileText 
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useState } from "react";
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';

export interface SiteNavigationProps {
  currentUser?: any;
  user?: any;
  onNavigate: (page: string) => void;
  activePage?: string;
  onLogin?: () => void;
  onStartAssessment?: () => void;
  onClose?: () => void;
}

export function SiteNavigation({ currentUser, user, onNavigate, activePage, onLogin, onStartAssessment, onClose }: SiteNavigationProps) {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Normalize user prop (support both currentUser and user props)
  const effectiveUser = currentUser || user;

  const contactInfo = {
    phone: "(214) 906-8300",
  };

  const navItems = [
    { id: 'gallery', label: 'Gallery', icon: Image },
    { id: 'about', label: 'About', icon: Heart },
    { id: 'blog', label: 'Blog', icon: Sparkles },
    { id: 'reviews', label: 'Reviews', icon: Quote },
    { id: 'archive', label: 'Project Archive', icon: Brain },
  ];

  const handleNav = (page: string) => {
    onNavigate(page);
    setShowMobileMenu(false);
    if (onClose) onClose();
  };

  return (
    <nav className="fixed top-0 w-full premium-nav z-50 transition-all duration-300">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <div 
            className="flex items-center space-x-3 group cursor-pointer"
            onClick={() => handleNav('home')}
          >
            <div className="w-8 h-8 glass-premium rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <img 
                src={studioStillsLogoFilled} 
                alt="Studio Stills" 
                className="h-6 w-auto object-contain"
              />
            </div>
            <div className="tracking-tight group-hover:text-primary transition-colors duration-300 font-medium">
              Studio Stills
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            {/* Secondary Actions */}
            <div className="flex items-center space-x-4">
              {navItems.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-1 ${activePage === item.id ? 'text-primary font-medium' : ''}`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              ))}
              
              <button 
                onClick={() => onStartAssessment ? onStartAssessment() : handleNav('assessment')}
                className="glass-accent-emerald rounded-lg px-4 py-2 text-cyan-600 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-100 transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-2 font-medium"
              >
                <FileText className="h-4 w-4" />
                <span>Start Assessment</span>
              </button>
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-border"></div>

            {/* Settings & Contact */}
            <div className="flex items-center space-x-3">
              <ThemeToggle variant="ghost" size="sm" />
              <a 
                href={`tel:${contactInfo.phone}`}
                className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-1"
              >
                <Phone className="h-4 w-4" />
                <span className="hidden xl:inline">{contactInfo.phone}</span>
              </a>
              {effectiveUser ? (
                <button
                  onClick={() => handleNav('dashboard')}
                  className="glass-accent-emerald rounded-lg px-4 py-2 text-cyan-600 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-100 transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-2 font-medium"
                >
                  <Settings className="h-4 w-4" />
                  <span>My Dashboard</span>
                </button>
              ) : (
                <button
                  onClick={() => onLogin ? onLogin() : handleNav('login')}
                  className="glass-accent-blue rounded-lg px-4 py-2 text-blue-600 dark:text-blue-300 hover:text-blue-700 dark:hover:text-blue-100 transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-2 font-medium"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Log In</span>
                </button>
              )}
            </div>
            
            {/* Close Button for Overlays */}
            {onClose && (
               <Button 
                variant="ghost" 
                size="icon"
                onClick={onClose}
                className="rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300 ml-2"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
             {onClose && (
               <Button 
                variant="ghost" 
                size="icon"
                onClick={onClose}
                className="rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="glass-light rounded-lg p-2 hover:scale-105 transition-all duration-300"
            >
              {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="lg:hidden mt-4 glass-frosted rounded-lg p-4 space-y-4">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left text-muted-foreground hover:text-primary transition-all duration-300 py-2 flex items-center space-x-2 ${activePage === item.id ? 'text-primary font-medium' : ''}`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              ))}
              
              <button 
                onClick={() => onStartAssessment ? onStartAssessment() : handleNav('assessment')}
                className="w-full text-left glass-accent-emerald rounded-lg px-3 py-2 text-cyan-600 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-100 transition-all duration-300 flex items-center space-x-2 font-medium"
              >
                <FileText className="h-4 w-4" />
                <span>Start Assessment</span>
              </button>
            </div>
            
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <ThemeToggle variant="ghost" size="sm" showLabel={true} />
                <a 
                  href={`tel:${contactInfo.phone}`}
                  className="text-muted-foreground hover:text-primary transition-all duration-300 flex items-center space-x-2"
                >
                  <Phone className="h-4 w-4" />
                  <span>{contactInfo.phone}</span>
                </a>
              </div>
              {effectiveUser ? (
                <button
                  onClick={() => handleNav('dashboard')}
                  className="w-full glass-accent-emerald rounded-lg px-4 py-2 text-cyan-600 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-100 transition-all duration-300 flex items-center justify-center space-x-2 font-medium"
                >
                  <Settings className="h-4 w-4" />
                  <span>My Dashboard</span>
                </button>
              ) : (
                <button
                  onClick={() => onLogin ? onLogin() : handleNav('login')}
                  className="w-full glass-accent-blue rounded-lg px-4 py-2 text-blue-600 dark:text-blue-300 hover:text-blue-700 dark:hover:text-blue-100 transition-all duration-300 flex items-center justify-center space-x-2 font-medium"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Log In</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
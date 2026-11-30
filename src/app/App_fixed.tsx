import { useState, useEffect, useRef } from "react";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { ArrowRight, Palette, Globe, TrendingUp, Mail, Linkedin, BarChart3, Zap, Target, ExternalLink, Smartphone, Network, Image, Camera, Clock, Music, Headphones, Waves, Gamepad2, Phone, Code, Box, Headphones as AudioWave, Users, FileText, Menu, X } from "lucide-react";
import { MediaGallery } from "./components/MediaGallery";
import { ThemeToggle } from "./components/ThemeToggle";
import { B2BIntake } from "./components/B2BIntake";
import { AuthPortal } from "./components/AuthPortal";
import { TextTrail } from "./components/TextTrail";
import { useTheme } from "./hooks/useTheme";
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './utils/supabase/info';
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import studioStillsLogoWhite from 'figma:asset/a0906b94a2f7639347c37a285a4ae8df153b95ef.png';
import studioStillsBadge from 'figma:asset/215d66c8d5642f02f8280c781fa8b8ca808b5448.png';
import recklyssBadge from 'figma:asset/790351b4d3b4557383134716ec25ae40c8a9eacd.png';

export default function App() {
  const [showGallery, setShowGallery] = useState(false);
  const [showB2BIntake, setShowB2BIntake] = useState(false);
  const [showAuthPortal, setShowAuthPortal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  // Initialize theme system
  const { theme, resolvedTheme } = useTheme();

  // Initialize Supabase client
  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  );

  // Contact information
  const contactInfo = {
    phone: "(214) 906-8300",
    email: "info@recklyss.com",
    linkedin: "https://www.linkedin.com/in/alyssastills/"
  };

  // Check for existing authentication session
  useEffect(() => {
    const checkAuthSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error checking auth session:', error);
        } else if (session?.user) {
          setCurrentUser(session.user);
        }
      } catch (error) {
        console.error('Auth session check failed:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuthSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.id);
      setCurrentUser(session?.user || null);
      setIsCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Handle B2B intake access
  const handleB2BIntakeAccess = () => {
    if (currentUser) {
      setShowB2BIntake(true);
    } else {
      setShowAuthPortal(true);
    }
  };

  // Handle successful authentication
  const handleAuthenticated = (user: any) => {
    setCurrentUser(user);
    setShowAuthPortal(false);
    setShowB2BIntake(true);
  };

  // Enhanced theme initialization with smooth transitions
  useEffect(() => {
    // Add preload class to prevent transition flicker on initial load
    document.documentElement.classList.add('preload');
    
    // Small delay to ensure theme is applied before removing preload
    const timer = setTimeout(() => {
      document.documentElement.classList.remove('preload');
    }, 150);

    return () => clearTimeout(timer);
  }, []);

  // Mouse tracking for interactive effects
  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  // Interactive White Glass Card Component
  const WhiteGlassCard = ({ children, className = "", variant = "white", ...props }: any) => {
    const [isHovered, setIsHovered] = useState(false);
    const [transform, setTransform] = useState('');
    const cardRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
      if (!cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const rotateX = (e.clientY - centerY) / 20;
      const rotateY = (centerX - e.clientX) / 20;
      
      setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    };

    const glassVariants = {
      white: "glass-white",
      frosted: "glass-frosted",
      subtle: "glass-subtle",
      premium: "glass-premium",
      "accent-emerald": "glass-accent-emerald",
      "accent-blue": "glass-accent-blue",
      "accent-purple": "glass-accent-purple"
    };

    return (
      <div 
        ref={cardRef}
        className={`${glassVariants[variant]} glass-interactive transition-all duration-400 ease-out ${className}`}
        style={{ 
          transform: isHovered ? transform : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transformStyle: 'preserve-3d'
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        {...props}
      >
        {children}
      </div>
    );
  };

  if (showGallery) {
    return <MediaGallery onClose={() => setShowGallery(false)} />;
  }

  if (showB2BIntake) {
    return <B2BIntake onClose={() => setShowB2BIntake(false)} user={currentUser} />;
  }

  if (showAuthPortal) {
    return <AuthPortal onClose={() => setShowAuthPortal(false)} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden theme-transition">
      {/* Enhanced White Glass Background with Subtle Floating Elements */}
      <div 
        className="fixed inset-0 pointer-events-none transition-transform duration-100"
        style={{
          transform: `translate(${mousePosition.x * 0.003}px, ${mousePosition.y * 0.003}px)`
        }}
      >
        {/* Subtle White Glass Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 glass-white rounded-full blur-3xl opacity-30 animate-pulse premium-glow"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 glass-white rounded-full blur-3xl opacity-25 animate-pulse delay-1000 premium-glow"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 glass-white rounded-full blur-3xl opacity-20 animate-pulse delay-2000 premium-glow"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 glass-white rounded-full blur-3xl opacity-15 animate-pulse delay-3000 premium-glow"></div>
        
        {/* Refined Floating Particles */}
        <div 
          className="absolute w-4 h-4 bg-gradient-to-r from-white to-gray-100 rounded-full premium-floating-dot glass-float"
          style={{
            top: '20%',
            left: '15%',
            transform: `translate(${mousePosition.x * 0.015}px, ${mousePosition.y * 0.015}px)`
          }}
        ></div>
        <div 
          className="absolute w-3 h-3 bg-gradient-to-r from-gray-50 to-white rounded-full premium-floating-dot glass-float"
          style={{
            top: '60%',
            right: '20%',
            transform: `translate(${mousePosition.x * -0.01}px, ${mousePosition.y * -0.01}px)`,
            animationDelay: '2s'
          }}
        ></div>
        <div 
          className="absolute w-2 h-2 bg-gradient-to-r from-white to-blue-50 rounded-full premium-floating-dot glass-float"
          style={{
            bottom: '30%',
            left: '70%',
            transform: `translate(${mousePosition.x * 0.008}px, ${mousePosition.y * 0.008}px)`,
            animationDelay: '4s'
          }}
        ></div>
        <div 
          className="absolute w-5 h-5 bg-gradient-to-r from-gray-100 to-white rounded-full premium-floating-dot glass-float"
          style={{
            top: '80%',
            left: '80%',
            transform: `translate(${mousePosition.x * -0.008}px, ${mousePosition.y * -0.008}px)`,
            animationDelay: '1s'
          }}
        ></div>
      </div>

      {/* Clean Premium Navigation */}
      <nav className="fixed top-0 w-full premium-nav z-50 transition-all duration-300">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo Section */}
            <div className="flex items-center space-x-3 group cursor-pointer">
              <div className="w-8 h-8 glass-premium rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <img 
                  src={studioStillsLogoFilled} 
                  alt="Studio Stills" 
                  className="h-6 w-auto object-contain"
                />
              </div>
              <div className="tracking-tight group-hover:text-primary transition-colors duration-300">
                Studio Stills
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              {/* Primary Navigation */}
              <div className="flex items-center space-x-6">
                <a href="#services" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 premium-nav-link">
                  Services
                </a>
                <a href="#work" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 premium-nav-link">
                  Work
                </a>
                <a href="#about" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 premium-nav-link">
                  About
                </a>
                <a href="#contact" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 premium-nav-link">
                  Contact
                </a>
              </div>

              {/* Divider */}
              <div className="w-px h-6 bg-border"></div>

              {/* Secondary Actions */}
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setShowGallery(true)}
                  className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-1"
                >
                  <Image className="h-4 w-4" />
                  <span>Projects</span>
                </button>
                <button 
                  onClick={handleB2BIntakeAccess}
                  className="glass-accent-emerald rounded-lg px-3 py-1.5 text-cyan-800 dark:text-cyan-300 hover:text-cyan-900 dark:hover:text-cyan-100 transition-all duration-300 hover:scale-105 text-sm flex items-center space-x-1 font-medium"
                >
                  <FileText className="h-4 w-4" />
                  <span>B2B Intake</span>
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
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden glass-light rounded-lg p-2 hover:scale-105 transition-all duration-300"
            >
              {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {showMobileMenu && (
            <div className="lg:hidden mt-4 glass-frosted rounded-lg p-4 space-y-4">
              <div className="space-y-2">
                <a href="#services" className="block text-muted-foreground hover:text-primary transition-all duration-300 py-2">
                  Services
                </a>
                <a href="#work" className="block text-muted-foreground hover:text-primary transition-all duration-300 py-2">
                  Work
                </a>
                <a href="#about" className="block text-muted-foreground hover:text-primary transition-all duration-300 py-2">
                  About
                </a>
                <a href="#contact" className="block text-muted-foreground hover:text-primary transition-all duration-300 py-2">
                  Contact
                </a>
              </div>
              
              <div className="border-t border-border pt-4 space-y-2">
                <button 
                  onClick={() => {
                    setShowGallery(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full text-left text-muted-foreground hover:text-primary transition-all duration-300 py-2 flex items-center space-x-2"
                >
                  <Image className="h-4 w-4" />
                  <span>Projects</span>
                </button>
                <button 
                  onClick={() => {
                    handleB2BIntakeAccess();
                    setShowMobileMenu(false);
                  }}
                  className="w-full text-left glass-accent-emerald rounded-lg px-3 py-2 text-cyan-800 dark:text-cyan-300 hover:text-cyan-900 dark:hover:text-cyan-100 transition-all duration-300 flex items-center space-x-2 font-medium"
                >
                  <FileText className="h-4 w-4" />
                  <span>B2B Intake</span>
                </button>
              </div>
              
              <div className="border-t border-border pt-4 flex items-center justify-between">
                <ThemeToggle variant="ghost" size="sm" showLabel={true} />
                <a 
                  href={`tel:${contactInfo.phone}`}
                  className="text-muted-foreground hover:text-primary transition-all duration-300 flex items-center space-x-2"
                >
                  <Phone className="h-4 w-4" />
                  <span>{contactInfo.phone}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Enhanced White Glass Hero Section with Text Trail Effect */}
      <section ref={heroRef} className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative z-10 space-y-6">
              <div className="glass-accent-emerald rounded-full px-4 py-2 text-cyan-700 dark:text-cyan-300 text-sm inline-flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full animate-pulse"></div>
                <span>Creative Studio</span>
              </div>
              <h1 className="text-4xl md:text-6xl mb-6 tracking-tight leading-tight">
                <span className="inline-block hover:text-primary transition-colors duration-300 cursor-default">Sharp Strategy.</span>
                <br />
                <TextTrail 
                  text="Bold Results."
                  className="hover:scale-105 transition-transform duration-300 cursor-default"
                  trailLength={8}
                  trailSpeed={20}
                />
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Transforming brands across industries through precision design, strategic thinking, 
                and creative solutions that drive measurable growth—from B2B industrial leaders to cutting-edge music artists and authentic lifestyle brands.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="group hover:scale-105 transition-all duration-300 premium-button glass-accent-emerald" asChild>
                  <button onClick={handleB2BIntakeAccess} className="flex items-center">
                    <FileText className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                    Start B2B Assessment
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Button>
                <Button size="lg" className="group hover:scale-105 transition-all duration-300 premium-button glass-accent-blue" asChild>
                  <a href={`tel:${contactInfo.phone}`} className="flex items-center">
                    <Phone className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                    Call Now
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </Button>
              </div>
            </div>
            
            <div className="relative">
              {/* Enhanced White Glass Showcase */}
              <WhiteGlassCard 
                variant="premium"
                className="p-8 relative overflow-hidden premium-showcase"
                style={{
                  transform: `perspective(1000px) rotateY(${mousePosition.x * 0.005}deg) rotateX(${mousePosition.y * -0.005}deg)`
                }}
              >
                <img 
                  src={studioStillsBadge} 
                  alt="Studio Stills Digital Services Badge" 
                  className="w-full h-[400px] object-contain rounded-2xl shadow-2xl transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Subtle White Glass Orbs */}
                <div className="absolute top-4 right-4 w-12 h-12 glass-white rounded-full blur-xl animate-pulse opacity-50"></div>
                <div className="absolute bottom-4 left-4 w-16 h-16 glass-white rounded-full blur-2xl animate-pulse delay-1000 opacity-40"></div>
                
                {/* Premium Chrome Corner Element */}
                <div className="absolute top-6 left-6 w-8 h-8 glass-premium rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <img src={studioStillsLogoWhite} alt="" className="h-4 w-auto object-contain filter drop-shadow-lg" />
                </div>
                
                {/* Refined White Glass Dots */}
                <div className="absolute top-1/2 right-6 w-3 h-3 glass-white rounded-full animate-pulse delay-500 premium-dot"></div>
                <div className="absolute bottom-1/3 left-6 w-2 h-2 glass-white rounded-full animate-pulse delay-700 premium-dot"></div>
                <div className="absolute top-1/4 right-1/4 w-2.5 h-2.5 glass-white rounded-full animate-pulse delay-1200 premium-dot"></div>
              </WhiteGlassCard>
              
              {/* Enhanced White Glass Excellence Grid */}
              <div className="mt-8 grid grid-cols-3 gap-4">
                <WhiteGlassCard variant="accent-emerald" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full mx-auto mb-2 animate-pulse"></div>
                  <div className="text-cyan-800 dark:text-cyan-300 mb-1">Strategic</div>
                  <div className="text-xs text-muted-foreground">Design Excellence</div>
                </WhiteGlassCard>
                
                <WhiteGlassCard variant="accent-blue" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full mx-auto mb-2 animate-pulse delay-300"></div>
                  <div className="text-blue-800 dark:text-blue-300 mb-1">Creative</div>
                  <div className="text-xs text-muted-foreground">Innovation</div>
                </WhiteGlassCard>
                
                <WhiteGlassCard variant="accent-purple" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full mx-auto mb-2 animate-pulse delay-600"></div>
                  <div className="text-purple-800 dark:text-purple-300 mb-1">Multi-Industry</div>
                  <div className="text-xs text-muted-foreground">Expertise</div>
                </WhiteGlassCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer with Authentication Status */}
      <footer className="py-12 px-6 premium-footer relative overflow-hidden">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0 group">
              <div className="flex items-center space-x-3 mb-2 cursor-pointer">
                <div className="w-6 h-6 glass-premium rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <img 
                    src={studioStillsLogoFilled} 
                    alt="Studio Stills" 
                    className="h-4 w-auto object-contain"
                  />
                </div>
                <div className="tracking-tight group-hover:text-primary transition-colors duration-300">Studio Stills</div>
                <span className="text-muted-foreground mx-2">×</span>
                <div className="w-6 h-6 glass-frosted rounded-full overflow-hidden">
                  <img src={recklyssBadge} alt="RECKLYSS" className="w-full h-full object-cover" />
                </div>
                <div className="tracking-tight text-transparent bg-gradient-to-r from-cyan-600 to-purple-600 bg-clip-text">RECKLYSS</div>
              </div>
              <div className="text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                Sharp strategy. Bold results. Advanced programming.
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                <a href={`tel:${contactInfo.phone}`} className="hover:text-primary transition-colors duration-300">
                  {contactInfo.phone}
                </a>
                <span className="mx-2">•</span>
                <a href={`mailto:${contactInfo.email}`} className="hover:text-primary transition-colors duration-300">
                  {contactInfo.email}
                </a>
                {currentUser && (
                  <>
                    <span className="mx-2">•</span>
                    <span className="text-cyan-600">Signed in as {currentUser.email}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-muted-foreground">
              <button onClick={() => setShowGallery(true)} className="hover:text-primary transition-all duration-300 hover:scale-105">
                Projects
              </button>
              <button onClick={handleB2BIntakeAccess} className="hover:text-primary transition-all duration-300 hover:scale-105">
                B2B Assessment
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
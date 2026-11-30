import { useState, useEffect, useRef } from "react";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { ArrowRight, Palette, Globe, TrendingUp, Mail, Linkedin, BarChart3, Zap, Target, ExternalLink, Smartphone, Network, Image, Camera, Clock, Music, Headphones, Waves, Gamepad2, Phone, Code, Box, Headphones as AudioWave, Users, FileText, Menu, X, Repeat, Shield, Check, Cpu, Layers, Lightbulb, Heart, Settings } from "lucide-react";
import { MediaGallery } from "./components/MediaGallery";
import { ThemeToggle } from "./components/ThemeToggle";
import { B2BIntake } from "./components/B2BIntake";
import { AuthPortal } from "./components/AuthPortal";
import { TextTrail } from "./components/TextTrail";
import { ProjectArchive } from "./components/ProjectArchive";
import { SuccessStoriesPage } from "./components/SuccessStoriesPage";
import { Testimonials } from "./components/Testimonials";
import { NewsletterSignup } from "./components/NewsletterSignup";
import { Blog } from "./components/Blog";
import { CustomerDashboard } from "./components/CustomerDashboard";
import { SiteNavigation } from "./components/SiteNavigation";
import { LinkedInCallback } from "./components/LinkedInCallback";
import { PrivacyPolicy } from "./components/PrivacyPolicy";
import { TermsOfService } from "./components/TermsOfService";
import { About } from "./components/About";
import { useTheme } from "./hooks/useTheme";
import { supabase } from "./utils/supabase/client";
import { ImageWithFallback } from "./components/figma/ImageWithFallback";

// Images
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import studioStillsLogoWhite from 'figma:asset/a0906b94a2f7639347c37a285a4ae8df153b95ef.png';
import studioStillsBadge from 'figma:asset/215d66c8d5642f02f8280c781fa8b8ca808b5448.png';
import recklyssBadge from 'figma:asset/790351b4d3b4557383134716ec25ae40c8a9eacd.png';
import projectArchiveBrainLogo from 'figma:asset/0f7928caa67f25d6c898738b06c53c0cc0fe4480.png';

// Showcase Images
import quartelSoftwareDev from 'figma:asset/5f852b4ecd97b66eb818359060e7053b15fdebec.png';
import quartelFinancialViz from 'figma:asset/bb0e7e803e22d1e9eb14de437e1034219c420088.png';
import quartelTaxConsulting from 'figma:asset/99bb67503750074dc6edc5117318bfa4cf5f916c.png';
import systemsAutomatedInHand from 'figma:asset/faffa030ee2ccdea3d70efa94d0276ca6ee0ff83.png';
import systemsAutomatedCard from 'figma:asset/eb2b8ded735f891debddb527a316c8e4b68bf7f7.png';
import systemsAutomatedBrochure from 'figma:asset/9f501c171b14da9366598d3194e935ec4c2dec39.png';

export default function App() {
  const [showGallery, setShowGallery] = useState(false);
  const [showB2BIntake, setShowB2BIntake] = useState(false);
  const [showAuthPortal, setShowAuthPortal] = useState(false);
  const [showProjectArchive, setShowProjectArchive] = useState(false);
  const [showBlog, setShowBlog] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showLinkedInCallback, setShowLinkedInCallback] = useState(false);
  
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  // Initialize theme system
  const { theme, resolvedTheme } = useTheme();

  // Contact information
  const contactInfo = {
    phone: "(214) 906-8300",
    email: "info@recklyss.com",
    linkedin: "https://www.linkedin.com/in/alyssastills/"
  };

  // Check for URL-based routing (e.g. LinkedIn callback)
  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes('/admin/linkedin-callback')) {
      setShowLinkedInCallback(true);
    }
  }, []);

  // Check for existing authentication session
  useEffect(() => {
    const checkAuthSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          if (error.message && (error.message.includes('AbortError') || error.message.includes('signal is aborted'))) return;
          console.error('Error checking auth session:', error);
        } else if (session?.user) {
          setCurrentUser(session.user);
        }
      } catch (error: any) {
        if (error?.name === 'AbortError' || error?.message?.includes('AbortError') || error?.message?.includes('signal is aborted')) return;
        console.error('Auth session check failed:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuthSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUser(session?.user || null);
      setIsCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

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
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setShowDashboard(false);
  };

  // Navigation Handler
  const handleNavigate = (page: string) => {
    setShowGallery(false);
    setShowB2BIntake(false);
    setShowAuthPortal(false);
    setShowProjectArchive(false);
    setShowBlog(false);
    setShowDashboard(false);
    setShowReviews(false);
    setShowPrivacy(false);
    setShowTerms(false);
    setShowAbout(false);

    switch (page) {
      case 'home':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'gallery':
        setShowGallery(true);
        break;
      case 'archive':
        setShowProjectArchive(true);
        break;
      case 'blog':
        setShowBlog(true);
        break;
      case 'reviews':
        setShowReviews(true);
        break;
      case 'privacy':
        setShowPrivacy(true);
        break;
      case 'terms':
        setShowTerms(true);
        break;
      case 'assessment':
        handleB2BIntakeAccess();
        break;
      case 'login':
        setShowAuthPortal(true);
        break;
      case 'dashboard':
        setShowDashboard(true);
        break;
      case 'about':
        setShowAbout(true);
        break;
      default:
        break;
    }
  };

  // Enhanced theme initialization with smooth transitions
  useEffect(() => {
    document.documentElement.classList.add('preload');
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

  // Flip Card Component for Services
  const FlipCard = ({ front, back, variant = "glass-white", className = "" }: { front: React.ReactNode, back: React.ReactNode, variant?: string, className?: string }) => {
    return (
      <div className={`group [perspective:1000px] ${className || 'h-[320px]'}`}>
        <div className="relative h-full w-full transition-all duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
          {/* Front Face */}
          <div className={`absolute inset-0 h-full w-full [backface-visibility:hidden] ${variant} rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg`}>
            {front}
          </div>
          
          {/* Back Face */}
          <div className={`absolute inset-0 h-full w-full [backface-visibility:hidden] [transform:rotateY(180deg)] ${variant} rounded-2xl p-8 flex flex-col items-center justify-center shadow-lg bg-white/90 dark:bg-black/90 backdrop-blur-xl border border-primary/20`}>
            {back}
          </div>
        </div>
      </div>
    );
  };

  if (showLinkedInCallback) {
    return <LinkedInCallback />;
  }

  if (showProjectArchive) {
    return <ProjectArchive onClose={() => setShowProjectArchive(false)} />;
  }

  if (showGallery) {
    return <MediaGallery onClose={() => setShowGallery(false)} currentUser={currentUser} onNavigate={handleNavigate} activePage="gallery" />;
  }

  if (showB2BIntake) {
    return <B2BIntake onClose={() => setShowB2BIntake(false)} user={currentUser} onNavigate={handleNavigate} activePage="assessment" />;
  }

  if (showAuthPortal) {
    return <AuthPortal onClose={() => setShowAuthPortal(false)} onAuthenticated={handleAuthenticated} onNavigate={handleNavigate} user={currentUser} activePage="login" />;
  }
  
  if (showBlog) {
    return <Blog onClose={() => setShowBlog(false)} user={currentUser} onNavigate={handleNavigate} activePage="blog" />;
  }
  
  if (showDashboard) {
    return <CustomerDashboard onClose={() => setShowDashboard(false)} user={currentUser} onLogout={handleLogout} onNavigate={handleNavigate} activePage="dashboard" />;
  }

  if (showReviews) {
    return <SuccessStoriesPage onClose={() => setShowReviews(false)} user={currentUser} onNavigate={handleNavigate} activePage="reviews" />;
  }

  if (showPrivacy) {
    return (
      <PrivacyPolicy 
        onClose={() => setShowPrivacy(false)} 
        onBack={() => setShowPrivacy(false)}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        activePage="privacy"
        onLogin={() => setShowAuthPortal(true)}
        onStartAssessment={handleB2BIntakeAccess}
      />
    );
  }

  if (showTerms) {
    return (
      <TermsOfService 
        onClose={() => setShowTerms(false)} 
        onBack={() => setShowTerms(false)}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        activePage="terms"
        onLogin={() => setShowAuthPortal(true)}
        onStartAssessment={handleB2BIntakeAccess}
      />
    );
  }

  if (showAbout) {
    return (
      <About 
        onClose={() => setShowAbout(false)}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        activePage="about"
        onLogin={() => setShowAuthPortal(true)}
        onStartAssessment={handleB2BIntakeAccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden theme-transition">
      {/* Site Navigation */}
      <SiteNavigation 
        currentUser={currentUser} 
        onNavigate={handleNavigate} 
        activePage="home" 
        onLogin={() => setShowAuthPortal(true)}
        onStartAssessment={handleB2BIntakeAccess}
      />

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

      {/* Enhanced White Glass Hero Section */}
      <section ref={heroRef} className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative z-10 space-y-6">
              <div className="glass-accent-emerald rounded-full px-4 py-2 text-cyan-700 dark:text-cyan-300 text-sm inline-flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full animate-pulse"></div>
                <span>Creative Technology Studio</span>
              </div>
              <h1 className="text-4xl md:text-6xl mb-6 tracking-tight leading-tight font-medium">
                <span className="inline-block hover:text-primary transition-colors duration-300 cursor-default text-foreground">Design. Build.</span>
                <br />
                <TextTrail text="Launch & Grow." className="inline-block text-cyan-500" />
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Transforming brands across industries through precision design, strategic thinking, 
                and creative solutions that drive measurable growth—from B2B industrial leaders to cutting-edge music artists and authentic lifestyle brands.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="group hover:scale-105 transition-all duration-300 premium-button glass-accent-emerald" asChild>
                  <button onClick={handleB2BIntakeAccess} className="flex items-center">
                    <FileText className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                    Start Assessment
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
              {/* Enhanced Flipping Hero Card */}
              <FlipCard 
                variant="premium"
                className="h-[400px] w-full"
                front={
                  <div className="relative w-full h-full flex items-center justify-center p-8">
                    <img 
                      src={studioStillsBadge} 
                      alt="Studio Stills Digital Services Badge" 
                      className="w-full h-full object-contain drop-shadow-2xl"
                    />
                    
                    {/* Subtle White Glass Orbs on Front */}
                    <div className="absolute top-4 right-4 w-12 h-12 glass-white rounded-full blur-xl animate-pulse opacity-50"></div>
                    <div className="absolute bottom-4 left-4 w-16 h-16 glass-white rounded-full blur-2xl animate-pulse delay-1000 opacity-40"></div>
                    
                    {/* Premium Chrome Corner Element */}
                    <div className="absolute top-6 left-6 w-8 h-8 glass-premium rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110">
                      <img src={studioStillsLogoWhite} alt="" className="h-4 w-auto object-contain filter drop-shadow-lg" />
                    </div>
                  </div>
                }
                back={
                   <div className="relative w-full h-full flex flex-col items-center justify-center p-8">
                      <div className="w-32 h-32 mb-6 glass-premium rounded-full flex items-center justify-center">
                        <img 
                          src={recklyssBadge} 
                          alt="RECKLYSS" 
                          className="w-24 h-24 object-contain" 
                        />
                      </div>
                      <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-purple-600">
                        RECKLYSS
                      </h3>
                      <p className="text-sm text-muted-foreground mt-2">Creative Technology</p>
                   </div>
                }
              />
              
              {/* Enhanced White Glass Excellence Grid */}
              <div className="mt-8 grid grid-cols-3 gap-4">
                <WhiteGlassCard variant="accent-emerald" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full mx-auto mb-2 animate-pulse"></div>
                  <div className="text-cyan-800 dark:text-cyan-300 mb-1 font-medium">Strategic</div>
                  <div className="text-xs text-muted-foreground">Design Excellence</div>
                </WhiteGlassCard>
                
                <WhiteGlassCard variant="accent-blue" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full mx-auto mb-2 animate-pulse delay-300"></div>
                  <div className="text-blue-800 dark:text-blue-300 mb-1 font-medium">Creative</div>
                  <div className="text-xs text-muted-foreground">Innovation</div>
                </WhiteGlassCard>
                
                <WhiteGlassCard variant="accent-purple" className="p-4 text-center premium-excellence-card">
                  <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full mx-auto mb-2 animate-pulse delay-600"></div>
                  <div className="text-purple-800 dark:text-purple-300 mb-1 font-medium">Multi-Industry</div>
                  <div className="text-xs text-muted-foreground">Expertise</div>
                </WhiteGlassCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Stats Section */}
      <section className="py-12 relative z-10">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="glass-white p-6 rounded-2xl text-center hover:scale-105 transition-all duration-300 border border-cyan-100 dark:border-cyan-900/30 shadow-lg hover:shadow-cyan-500/10">
              <div className="text-4xl font-bold text-cyan-600 mb-2 drop-shadow-sm">85%</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">ROI Improvement</div>
            </div>
            <div className="glass-white p-6 rounded-2xl text-center hover:scale-105 transition-all duration-300 border border-blue-100 dark:border-blue-900/30 shadow-lg hover:shadow-blue-500/10">
              <div className="text-4xl font-bold text-blue-600 mb-2 drop-shadow-sm">2.5x</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Growth Rate</div>
            </div>
            <div className="glass-white p-6 rounded-2xl text-center hover:scale-105 transition-all duration-300 border border-purple-100 dark:border-purple-900/30 shadow-lg hover:shadow-purple-500/10">
              <div className="text-4xl font-bold text-purple-600 mb-2 drop-shadow-sm">40+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Digital Products</div>
            </div>
            <div className="glass-white p-6 rounded-2xl text-center hover:scale-105 transition-all duration-300 border border-emerald-100 dark:border-emerald-900/30 shadow-lg hover:shadow-emerald-500/10">
              <div className="text-4xl font-bold text-emerald-600 mb-2 drop-shadow-sm">100%</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Client Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Product & Growth Systems */}
      <section className="py-20 relative z-10" id="services">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="glass-accent-emerald rounded-full px-4 py-2 text-cyan-700 dark:text-cyan-300 text-sm inline-flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-default mb-6">
               <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full animate-pulse"></div>
               <span>What We Do</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Product & Growth Systems</h2>
            <p className="text-muted-foreground max-w-3xl mx-auto">
              We design and build digital products that people love, then create the systems that help them grow. From product strategy and app development to brand identity and growth infrastructure, we're your embedded product and growth partner.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            
            {/* Card 1: App Design & Development */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-blue flex items-center justify-center mb-6">
                    <Smartphone className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">App Design & Development</h3>
                  <div className="mt-4 glass-accent-blue px-4 py-1.5 rounded-full text-xs font-bold text-blue-600 uppercase tracking-wider">Products People Love</div>
                </>
              }
              back={
                <div className="text-left w-full px-2">
                  <h4 className="font-bold text-lg mb-3 text-blue-600">Lifestyle App Development</h4>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    We design and build consumer-facing apps from scratch for iOS, Android, and web. From initial product strategy to launch-ready builds, we create digital products that users love.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-blue-600">
                        <Check className="w-3 h-3" />
                      </div>
                      Product strategy & UX design
                    </li>
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-blue-600">
                        <Check className="w-3 h-3" />
                      </div>
                      React Native & Web Apps
                    </li>
                  </ul>
                </div>
              }
            />

            {/* Card 2: Brand Strategy */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-purple flex items-center justify-center mb-6">
                    <Palette className="w-10 h-10 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Brand Strategy</h3>
                  <p className="mt-4 text-muted-foreground text-sm">Tap to view features</p>
                </>
              }
              back={
                <ul className="space-y-4 text-left w-full px-4">
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Identity & Positioning
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Visual Identity Systems
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Brand Voice & Tone
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Growth Strategy
                  </li>
                </ul>
              }
            />

            {/* Card 3: Growth Systems */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-emerald flex items-center justify-center mb-6">
                    <BarChart3 className="w-10 h-10 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Growth Systems</h3>
                  <p className="mt-4 text-muted-foreground text-sm">Tap to view features</p>
                </>
              }
              back={
                <ul className="space-y-4 text-left w-full px-4">
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-emerald-500 flex-shrink-0" />
                    Marketing Automation
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-emerald-500 flex-shrink-0" />
                    CRM Integration
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-emerald-500 flex-shrink-0" />
                    Analytics & Reporting
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-emerald-500 flex-shrink-0" />
                    Lead Generation
                  </li>
                </ul>
              }
            />

            {/* Card 4: Web Platforms */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-blue flex items-center justify-center mb-6">
                    <Globe className="w-10 h-10 text-cyan-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Web Platforms</h3>
                  <div className="mt-4 glass-accent-blue px-4 py-1.5 rounded-full text-xs font-bold text-cyan-600 uppercase tracking-wider">High Performance</div>
                </>
              }
              back={
                <div className="text-left w-full px-2">
                  <h4 className="font-bold text-lg mb-3 text-cyan-600">Marketing & Web Apps</h4>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    Marketing sites and web apps that convert visitors into users. SEO-optimized, fast, and built for growth using modern tech stacks.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-cyan-600">
                        <Check className="w-3 h-3" />
                      </div>
                      Next.js & React Builds
                    </li>
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-cyan-600">
                        <Check className="w-3 h-3" />
                      </div>
                      CMS & E-commerce
                    </li>
                  </ul>
                </div>
              }
            />

            {/* Card 5: Content Systems */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-purple flex items-center justify-center mb-6">
                    <FileText className="w-10 h-10 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Content Systems</h3>
                  <div className="mt-4 glass-accent-purple px-4 py-1.5 rounded-full text-xs font-bold text-purple-600 uppercase tracking-wider">Storytelling</div>
                </>
              }
              back={
                <ul className="space-y-4 text-left w-full px-4">
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Content Strategy
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Email Marketing
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Social Media Kits
                  </li>
                  <li className="flex items-center text-sm font-medium">
                    <Check className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0" />
                    Copywriting
                  </li>
                </ul>
              }
            />

            {/* Card 6: Launch Strategy */}
            <FlipCard 
              variant="glass-white"
              front={
                <>
                  <div className="w-20 h-20 rounded-2xl glass-accent-emerald flex items-center justify-center mb-6">
                    <Target className="w-10 h-10 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Launch Strategy</h3>
                  <div className="mt-4 glass-accent-emerald px-4 py-1.5 rounded-full text-xs font-bold text-emerald-600 uppercase tracking-wider">Go-To-Market</div>
                </>
              }
              back={
                <div className="text-left w-full px-2">
                  <h4 className="font-bold text-lg mb-3 text-emerald-600">Go-To-Market Plans</h4>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    Comprehensive launch plans to get your product in front of the right people. We handle the noise so you can focus on the product.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-emerald-600">
                        <Check className="w-3 h-3" />
                      </div>
                      GTM Planning
                    </li>
                    <li className="flex items-center text-sm font-medium">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mr-2 flex-shrink-0 text-emerald-600">
                        <Check className="w-3 h-3" />
                      </div>
                      Beta Testing Mgmt
                    </li>
                  </ul>
                </div>
              }
            />
          </div>
        </div>
      </section>

      {/* Product Studio, Not Agency */}
      <section className="py-20 relative overflow-hidden" id="about">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="glass-accent-purple rounded-full px-4 py-2 text-purple-700 dark:text-purple-300 text-sm inline-flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-default mb-6">
               <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full animate-pulse"></div>
               <span>Why Studio Stills</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Product Studio, Not Agency</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="glass-white p-8 group hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] hover:border-cyan-400 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-14 h-14 rounded-2xl bg-cyan-100 dark:bg-cyan-900/30 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center mb-6 text-cyan-600 shadow-[0_0_20px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_30px_rgba(6,182,212,0.6)] group-hover:scale-110 transition-all duration-500 relative z-10">
                <Target className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3 relative z-10">Product-First Thinking</h3>
              <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
                We build complete product experiences. Every decision is rooted in user behavior, market validation, and long-term product vision.
              </p>
            </Card>
            <Card className="glass-white p-8 group hover:shadow-[0_0_40px_rgba(59,130,246,0.4)] hover:border-blue-400 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 flex items-center justify-center mb-6 text-blue-600 shadow-[0_0_20px_rgba(59,130,246,0.4)] group-hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] group-hover:scale-110 transition-all duration-500 relative z-10">
                <BarChart3 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3 relative z-10">Build & Grow</h3>
              <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
                We build your product and create the growth systems to support it. Websites, content, launches, and ongoing iteration.
              </p>
            </Card>
            <Card className="glass-white p-8 group hover:shadow-[0_0_40px_rgba(168,85,247,0.4)] hover:border-purple-400 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 flex items-center justify-center mb-6 text-purple-600 shadow-[0_0_20px_rgba(168,85,247,0.4)] group-hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] group-hover:scale-110 transition-all duration-500 relative z-10">
                <Settings className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3 relative z-10">Founder-to-Founder</h3>
              <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
                We speak founder language. No agency jargon, no unnecessary complexity. Just clear communication, honest feedback, and execution that moves your product forward.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Automation Strategy Growth */}
      <section className="py-20 relative z-10 bg-gradient-to-b from-transparent to-blue-50/50 dark:to-blue-950/20">
         <div className="container mx-auto px-6">
           <div className="flex flex-col lg:flex-row items-center gap-12">
             <div className="lg:w-1/2">
               <div className="glass-accent-blue inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6">
                  <Repeat className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">Automation Strategy Growth</span>
               </div>
               <h2 className="text-3xl font-bold mb-6">Systems, Not Campaigns</h2>
               <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                 Stop relying on manual tasks and one-off campaigns. We build automated systems that work 24/7 to grow your business, nurture leads, and streamline operations.
               </p>
               <Button className="premium-button glass-accent-blue group" onClick={handleB2BIntakeAccess}>
                 Explore Automation
                 <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
               </Button>
             </div>
             <div className="lg:w-1/2">
               <Card className="glass-white p-8 border-l-4 border-l-blue-500 shadow-xl hover:shadow-2xl transition-all duration-300">
                 <div className="space-y-8">
                   <div className="flex items-center gap-5 group">
                     <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shadow-lg shadow-blue-500/10 group-hover:shadow-blue-500/20 transition-all duration-300 group-hover:scale-110">
                       <Zap className="w-6 h-6 text-blue-600" />
                     </div>
                     <div>
                       <h4 className="font-bold text-lg mb-1 group-hover:text-blue-600 transition-colors">Instant Lead Response</h4>
                       <p className="text-sm text-muted-foreground">Engage prospects the moment they show interest.</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-5 group">
                     <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shadow-lg shadow-purple-500/10 group-hover:shadow-purple-500/20 transition-all duration-300 group-hover:scale-110">
                       <Mail className="w-6 h-6 text-purple-600" />
                     </div>
                     <div>
                       <h4 className="font-bold text-lg mb-1 group-hover:text-purple-600 transition-colors">Nurture Sequences</h4>
                       <p className="text-sm text-muted-foreground">Personalized email journeys based on user behavior.</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-5 group">
                     <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shadow-lg shadow-emerald-500/10 group-hover:shadow-emerald-500/20 transition-all duration-300 group-hover:scale-110">
                       <BarChart3 className="w-6 h-6 text-emerald-600" />
                     </div>
                     <div>
                       <h4 className="font-bold text-lg mb-1 group-hover:text-emerald-600 transition-colors">Performance Tracking</h4>
                       <p className="text-sm text-muted-foreground">Real-time dashboards for actionable insights.</p>
                     </div>
                   </div>
                 </div>
               </Card>
             </div>
           </div>
         </div>
      </section>

      {/* Project Archive Featured Section */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-teal-900 to-emerald-900 text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
                <Shield className="w-4 h-4 text-teal-300" />
                <span className="text-sm font-medium text-teal-100">Featured Product</span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center p-3 shadow-xl">
                  <img src={projectArchiveBrainLogo} alt="Project Archive" className="w-full h-full object-contain" />
                </div>
                <h2 className="text-4xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-teal-200">
                  Project Archive
                </h2>
              </div>
              
              <p className="text-xl text-teal-100/90 leading-relaxed">
                A private, subscription-based digital home for your inner circle. 
                Preserve memories, share moments, and connect authentically away from social media algorithms.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  size="lg" 
                  onClick={() => setShowProjectArchive(true)}
                  className="bg-white text-teal-900 hover:bg-teal-50 border-0"
                >
                  Explore Project Archive
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                  onClick={() => window.open('https://projectarchive.app', '_blank')}
                >
                  Visit Website
                  <ExternalLink className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
            
            <div className="lg:w-1/2 relative">
              <div className="relative z-10 bg-white/5 backdrop-blur-md rounded-2xl p-2 border border-white/10 shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-500">
                <div className="aspect-video rounded-xl overflow-hidden bg-gray-900 relative group cursor-pointer" onClick={() => setShowProjectArchive(true)}>
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-emerald-500/20 group-hover:opacity-0 transition-opacity duration-500" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-white font-medium">View</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-500/30 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/30 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>
          </div>
        </div>
      </section>

      {/* App Development Showcase */}
      <section className="py-20 bg-background" id="work">
        <div className="container mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-2">App Development</h2>
              <p className="text-muted-foreground">High-performance digital products</p>
            </div>
            <Button variant="outline" onClick={() => setShowGallery(true)}>
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="group relative rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="aspect-[4/3]">
                <ImageWithFallback 
                  src={quartelFinancialViz} 
                  alt="Financial App Visualization" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-bold text-white mb-2">FinTech Dashboard</h3>
                <p className="text-white/80">Complex data visualization and real-time analytics.</p>
              </div>
            </div>
            
            <div className="group relative rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="aspect-[4/3]">
                <ImageWithFallback 
                  src={quartelSoftwareDev} 
                  alt="Software Development" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-bold text-white mb-2">SaaS Platform</h3>
                <p className="text-white/80">Scalable cloud infrastructure and user management.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interface Design Showcase */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-2">Interface Design</h2>
              <p className="text-muted-foreground">Branding and physical-digital systems</p>
            </div>
            <Button variant="outline" onClick={() => setShowGallery(true)}>
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
              <div className="aspect-square">
                <ImageWithFallback 
                  src={systemsAutomatedInHand} 
                  alt="Brand Materials" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-medium border border-white/50 px-4 py-2 rounded-full backdrop-blur-md">Brand Systems</span>
              </div>
            </div>
            
            <div className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
              <div className="aspect-square">
                <ImageWithFallback 
                  src={systemsAutomatedCard} 
                  alt="Digital Card" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-medium border border-white/50 px-4 py-2 rounded-full backdrop-blur-md">NFC Integration</span>
              </div>
            </div>
            
            <div className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
              <div className="aspect-square">
                <ImageWithFallback 
                  src={systemsAutomatedBrochure} 
                  alt="Marketing Assets" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-medium border border-white/50 px-4 py-2 rounded-full backdrop-blur-md">Print & Digital</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Reviews */}
      <section className="py-20" id="reviews-section">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Client Reviews</h2>
            <p className="text-muted-foreground">Trusted by founders and industry leaders</p>
          </div>
          <Testimonials limit={3} />
          
          <div className="mt-12 text-center">
            <Button 
              variant="outline" 
              onClick={() => handleNavigate('reviews')}
              className="premium-button glass-white hover:glass-accent-emerald"
            >
              Read All Success Stories
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-6 max-w-4xl">
          <NewsletterSignup />
        </div>
      </section>

      {/* Build Your Marketing System CTA */}
      <section className="py-24 relative overflow-hidden" id="contact">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900 to-blue-900 opacity-90" />
        <div className="container mx-auto px-6 relative z-10 text-center text-white">
          <h2 className="text-4xl font-bold mb-6">Ready to Build Your System?</h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Stop guessing and start growing. Our B2B assessment will identify your gaps and provide a roadmap for growth.
          </p>
          <Button 
            size="lg" 
            onClick={handleB2BIntakeAccess}
            className="bg-white text-blue-900 hover:bg-blue-50 text-lg px-8 py-6 h-auto shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            Start Your Assessment
            <ArrowRight className="ml-2 w-6 h-6" />
          </Button>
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
              <button onClick={() => setShowProjectArchive(true)} className="hover:text-primary transition-all duration-300 hover:scale-105">
                Project Archive
              </button>
              <button onClick={handleB2BIntakeAccess} className="hover:text-primary transition-all duration-300 hover:scale-105">
                Start Assessment
              </button>
              <button onClick={() => setShowPrivacy(true)} className="hover:text-primary transition-all duration-300 hover:scale-105">
                Privacy
              </button>
              <button onClick={() => setShowTerms(true)} className="hover:text-primary transition-all duration-300 hover:scale-105">
                Terms
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
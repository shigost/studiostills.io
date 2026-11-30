import { Button } from "./ui/button";
import { 
  X, 
  Sparkles, 
  Target, 
  Heart, 
  Lightbulb,
  ArrowRight,
  Linkedin,
  Mail,
  Zap,
  Code,
  Palette,
  TrendingUp,
  Layers,
  Cpu,
  Leaf,
  Brain,
  Check
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useState, useEffect } from "react";
import founderImage from "figma:asset/407cfb058131d6fe8801d3c73f7d87f83ff0cf33.png";
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

// Important: AboutProps MUST extend SiteNavigationProps to properly type navProps
interface AboutProps extends SiteNavigationProps {
  onClose: () => void;
}

export function About(props: AboutProps) {
  const { onClose, ...navProps } = props;
  const [showFounder, setShowFounder] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Mouse tracking for subtle parallax
  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto font-sans selection:bg-cyan-200 selection:text-cyan-900 theme-transition">
      {/* Enhanced White Glass Background - Matching Homepage */}
      <div 
        className="fixed inset-0 pointer-events-none transition-transform duration-100"
        style={{
          transform: `translate(${mousePosition.x * 0.003}px, ${mousePosition.y * 0.003}px)`
        }}
      >
        {/* Subtle White Glass Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 glass-white rounded-full blur-3xl opacity-30 animate-pulse premium-glow" />
        <div className="absolute top-3/4 right-1/4 w-80 h-80 glass-white rounded-full blur-3xl opacity-25 animate-pulse delay-1000 premium-glow" />
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 glass-white rounded-full blur-3xl opacity-20 animate-pulse delay-2000 premium-glow" />
        
        {/* Refined Floating Particles */}
        <div 
          className="absolute w-4 h-4 bg-gradient-to-r from-white to-gray-100 rounded-full premium-floating-dot glass-float"
          style={{ top: '20%', left: '15%' }}
        />
        <div 
          className="absolute w-3 h-3 bg-gradient-to-r from-gray-50 to-white rounded-full premium-floating-dot glass-float"
          style={{ top: '60%', right: '20%', animationDelay: '2s' }}
        />
        <div 
          className="absolute w-5 h-5 bg-gradient-to-r from-gray-100 to-white rounded-full premium-floating-dot glass-float"
          style={{ top: '80%', left: '80%', animationDelay: '1s' }}
        />
      </div>

      {/* Full Site Navigation */}
      <SiteNavigation {...navProps} />

      {/* Main Content */}
      <main className="relative z-10 pt-20">
        {!showFounder ? (
          <>
            {/* Hero Section */}
            <section className="relative py-24 sm:py-32 overflow-hidden">
              <div className="container mx-auto px-6 relative">
                <div className="max-w-4xl mx-auto text-center">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-white-subtle border border-white/40 mb-8 shadow-sm backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                      Digital Product Studio
                    </span>
                  </div>

                  {/* Headline */}
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
                    <span className="text-foreground">
                      We Build Apps
                    </span>
                    <br />
                    <span className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent relative">
                      People Actually Use
                    </span>
                  </h1>

                  {/* Subheadline */}
                  <p className="text-xl text-muted-foreground mb-12 leading-relaxed max-w-2xl mx-auto font-light">
                    A creative technology studio blending systems thinking with high-fidelity design for consumer startups and founder-led brands.
                  </p>
                </div>
              </div>
            </section>

            {/* Core Values - Premium Glass Cards */}
            <section className="py-20">
              <div className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      {
                        title: "Craft over Volume",
                        desc: "I'd rather ship fewer things that are excellent.",
                        icon: Layers,
                        style: "glass-accent-purple"
                      },
                      {
                        title: "Clarity Wins",
                        desc: "Simple, direct, usable - no fluff.",
                        icon: Lightbulb,
                        style: "glass-accent-blue"
                      },
                      {
                        title: "Systems Mindset",
                        desc: "Design that scales, processes that don't break.",
                        icon: Cpu,
                        style: "glass-accent-emerald"
                      },
                      {
                        title: "Human-Centered",
                        desc: "Design for real people, not trends.",
                        icon: Heart,
                        style: "glass-accent-purple"
                      },
                      {
                        title: "Momentum",
                        desc: "Reduce friction, protect deadlines.",
                        icon: Zap,
                        style: "glass-accent-blue"
                      }
                    ].map((item, i) => (
                      <div 
                        key={i} 
                        className={`p-8 rounded-2xl transition-all duration-300 hover:-translate-y-1 ${item.style}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white/50 dark:bg-black/20 flex items-center justify-center mb-6 shadow-sm">
                           <item.icon className="w-6 h-6 opacity-90" />
                        </div>
                        <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                        <p className="text-sm opacity-80 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Services - Clean Glass Panels */}
            <section className="py-20">
              <div className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold mb-4">Capabilities</h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                      Full-stack creative technology services
                    </p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-8">
                    {/* Design */}
                    <div className="glass-white p-8 hover:-translate-y-2 transition-transform duration-300">
                      <div className="w-16 h-16 mx-auto mb-8 rounded-2xl glass-accent-emerald flex items-center justify-center shadow-lg">
                        <Palette className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-center mb-6">Design</h3>
                      <ul className="space-y-4">
                        {["Identity Systems", "Art Direction", "UI/UX Design", "Design Systems"].map((item, i) => (
                          <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="w-5 h-5 rounded-full bg-cyan-100 dark:bg-cyan-900/50 flex items-center justify-center flex-shrink-0">
                               <Check className="w-3 h-3 text-cyan-600" />
                            </div>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Build */}
                    <div className="glass-white p-8 hover:-translate-y-2 transition-transform duration-300">
                      <div className="w-16 h-16 mx-auto mb-8 rounded-2xl glass-accent-blue flex items-center justify-center shadow-lg">
                        <Code className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-center mb-6">Build</h3>
                      <ul className="space-y-4">
                        {["Webflow & CMS", "React/TypeScript", "Product MVPs", "Lead Capture"].map((item, i) => (
                          <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                             <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center flex-shrink-0">
                               <Check className="w-3 h-3 text-blue-600" />
                            </div>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Grow */}
                    <div className="glass-white p-8 hover:-translate-y-2 transition-transform duration-300">
                      <div className="w-16 h-16 mx-auto mb-8 rounded-2xl glass-accent-purple flex items-center justify-center shadow-lg">
                        <TrendingUp className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-center mb-6">Grow</h3>
                      <ul className="space-y-4">
                        {["Demand Gen Creative", "GTM Support", "Content Pipelines", "Creative Retainer"].map((item, i) => (
                          <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                             <div className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center flex-shrink-0">
                               <Check className="w-3 h-3 text-purple-600" />
                            </div>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Product - Project Archive (Glass Variant) */}
            <section className="py-20">
               <div className="container mx-auto px-6">
                 <div className="max-w-5xl mx-auto">
                   <div className="glass-accent-emerald p-1 md:p-12 rounded-[2rem] relative overflow-hidden group">
                      {/* Background Decor */}
                      <div className="absolute top-0 right-0 w-96 h-96 bg-white/40 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
                      
                      <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
                        <div className="p-8 md:p-0">
                           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 border border-white/60 mb-6 backdrop-blur-sm shadow-sm">
                              <Brain className="w-3.5 h-3.5 text-teal-700" />
                              <span className="text-xs font-semibold text-teal-800 tracking-wide uppercase">Original Product</span>
                           </div>
                           <h3 className="text-3xl font-bold mb-4 text-teal-950 dark:text-teal-50">
                             Project Archive
                           </h3>
                           <p className="text-lg text-teal-900/70 dark:text-teal-100/70 mb-8 leading-relaxed">
                             A private, community-focused platform where groups preserve memories away from the noise. 
                           </p>
                           <Button className="bg-teal-700 hover:bg-teal-800 text-white border-0 shadow-lg shadow-teal-700/20 rounded-xl transition-all hover:scale-105" onClick={navProps.onShowProjectArchive}>
                             Explore the Archive
                             <ArrowRight className="w-4 h-4 ml-2" />
                           </Button>
                        </div>
                        
                        <div className="flex justify-center p-8 md:p-0">
                           <div className="w-48 h-48 glass-white rounded-3xl flex items-center justify-center shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500">
                              <Leaf className="w-24 h-24 text-teal-500/80" />
                           </div>
                        </div>
                      </div>
                   </div>
                 </div>
               </div>
            </section>

            {/* Behind the Studio - Clean Grid */}
            <section className="py-20">
              <div className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                  <div className="mb-12">
                    <h2 className="text-2xl font-bold mb-4">Studio Process</h2>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden glass-white p-1 relative group hover:-translate-y-1 transition-transform duration-300">
                      <div className="w-full h-full rounded-xl overflow-hidden relative">
                        <ImageWithFallback 
                            src="https://images.unsplash.com/photo-1765371514743-45bd8e6c0a28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjcmVhdGl2ZSUyMHN0dWRpbyUyMHdvcmtzcGFjZSUyMG1pbmltYWwlMjB3aGl0ZSUyMGRlc2t8ZW58MXx8fHwxNzY5NDcwOTgyfDA&ixlib=rb-4.1.0&q=80&w=1080" 
                            alt="Studio Workspace"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="text-white font-medium tracking-wide backdrop-blur-md px-4 py-2 rounded-full bg-white/10">Workspace</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden glass-white p-1 relative group hover:-translate-y-1 transition-transform duration-300">
                       <div className="w-full h-full rounded-xl overflow-hidden relative">
                         <ImageWithFallback 
                            src="https://images.unsplash.com/photo-1761746395515-5ad7e0bac0d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxza2V0Y2hib29rJTIwZGVzaWduJTIwcHJvY2VzcyUyMHBlbmNpbHxlbnwxfHx8fDE3Njk0NzA5ODZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                            alt="Design Process"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="text-white font-medium tracking-wide backdrop-blur-md px-4 py-2 rounded-full bg-white/10">Sketching</span>
                        </div>
                       </div>
                    </div>

                    <div className="aspect-[4/3] rounded-2xl overflow-hidden glass-white p-1 relative group hover:-translate-y-1 transition-transform duration-300">
                       <div className="w-full h-full rounded-xl overflow-hidden relative">
                         <ImageWithFallback 
                            src="https://images.unsplash.com/photo-1590010358311-55d7c0769a3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMHNjcmVlbiUyMGNvZGUlMjBtaW5pbWFsaXN0JTIwZGFyayUyMG1vZGV8ZW58MXx8fHwxNzY5NDcwOTg2fDA&ixlib=rb-4.1.0&q=80&w=1080"
                            alt="Building"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="text-white font-medium tracking-wide backdrop-blur-md px-4 py-2 rounded-full bg-white/10">Engineering</span>
                        </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Trusted By */}
            <section className="py-20 border-t border-border/40">
              <div className="container mx-auto px-6">
                <div className="max-w-4xl mx-auto text-center">
                  <h2 className="text-sm font-bold mb-8 uppercase tracking-widest text-muted-foreground/60">Trusted By</h2>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {['Tech Startups', 'Consultancies', 'Lifestyle Brands', 'Founders'].map((item, i) => (
                      <div key={i} className="h-12 border border-border rounded bg-background/50 flex items-center justify-center text-xs font-bold text-muted-foreground/60 hover:text-foreground hover:border-foreground/20 transition-colors">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Meet Our Founder CTA */}
            <section className="py-24 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-900 dark:from-gray-950 dark:via-blue-950 dark:to-slate-950" />
               <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
               
              <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-4xl mx-auto text-center">
                  <h2 className="text-3xl sm:text-5xl font-bold mb-6 text-white tracking-tight">
                    Meet the Founder
                  </h2>
                  <p className="text-xl text-cyan-100/80 mb-10 max-w-2xl mx-auto font-light">
                    The vision and values behind Studio Stills.
                  </p>
                  <Button 
                    size="lg"
                    onClick={() => setShowFounder(true)}
                    className="bg-white text-blue-900 hover:bg-cyan-50 border-0 rounded-full px-8 py-6 text-lg font-medium shadow-2xl shadow-cyan-500/20"
                  >
                    About Alyssa Stills
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="py-20">
              <div className="container mx-auto px-6">
                <div className="max-w-3xl mx-auto text-center">
                  <h2 className="text-3xl font-bold mb-6">Ready to Ship?</h2>
                  <p className="text-xl text-muted-foreground mb-8">
                    Let's discuss your project.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button 
                      size="lg"
                      className="premium-button glass-accent-blue px-8 py-6 rounded-full text-base"
                      onClick={navProps.onStartAssessment}
                    >
                      Start a Project
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Founder Section - Clean Studio Aesthetic */}
            <section className="py-20 min-h-screen">
              <div className="container mx-auto px-6">
                <div className="max-w-5xl mx-auto">
                  {/* Back Button */}
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowFounder(false)}
                    className="mb-12 pl-0 hover:bg-transparent hover:text-cyan-600 group"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 rotate-180 group-hover:-translate-x-1 transition-transform" />
                    Back to Studio Stills
                  </Button>

                  {/* Founder Profile Header */}
                  <div className="grid md:grid-cols-12 gap-12 mb-20 items-start">
                    <div className="md:col-span-4">
                      <div className="aspect-[4/5] rounded-2xl glass-white p-1 mb-6 overflow-hidden relative shadow-xl">
                         <div className="w-full h-full rounded-xl overflow-hidden">
                            <ImageWithFallback 
                            src={founderImage}
                            alt="Alyssa Stills"
                            className="w-full h-full object-cover scale-[3.5] origin-[65%_45%]"
                            />
                         </div>
                      </div>
                      <div className="text-center md:text-left">
                        <h3 className="text-2xl font-bold mb-1">Alyssa Stills</h3>
                        <p className="text-muted-foreground text-sm mb-6 uppercase tracking-wider font-medium">Founder & Creative Director</p>
                        <div className="flex gap-3 justify-center md:justify-start">
                          <Button size="icon" variant="outline" className="rounded-full w-10 h-10 border-border hover:bg-muted" onClick={() => window.open(navProps.contactInfo?.linkedin || '#', '_blank')}>
                            <Linkedin className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="outline" className="rounded-full w-10 h-10 border-border hover:bg-muted" onClick={() => window.open(`mailto:${navProps.contactInfo?.email || 'info@studiostills.io'}`)}>
                            <Mail className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-8 space-y-8">
                      <div>
                        <h2 className="text-3xl font-bold mb-6 tracking-tight">
                          The "Anti-Agency" Agency
                        </h2>
                        <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground space-y-6">
                          <p>
                             Studio Stills started as a straightforward B2B branding and web studio, but I kept getting pulled toward work that blended strategy, design, and interactive builds. The "rebrand" wasn't a sudden switch as much as it was me finally naming what I was already doing: building modern, high-touch digital experiences that feel crafted, not templated.
                          </p>
                          <p>
                            The pivotal moment was realizing I didn't want to scale into a traditional agency model. I wanted a studio model that protects quality, keeps me close to the work, and gives clients something sharper than generic "marketing services" - strategy + design + build that actually ships.
                          </p>
                        </div>
                      </div>

                      <div className="glass-accent-emerald p-8 rounded-2xl border-l-4 border-l-cyan-500">
                        <p className="text-xl italic text-foreground/90 font-medium leading-relaxed">
                          "I wanted to build things that help people actually live their lives - tools that bring people together, preserve what matters, and respect privacy and authenticity."
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* The Journey Timeline - Clean Tech Style */}
                  <div className="mb-20">
                    <h3 className="text-xl font-bold mb-10 border-b border-border/50 pb-4">
                      Path to the Studio
                    </h3>
                    
                    <div className="relative border-l border-border ml-3 space-y-12">
                      {/* Item 1 */}
                      <div className="relative pl-10">
                        <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-muted-foreground ring-4 ring-background" />
                        <h4 className="text-lg font-bold mb-1">Origins in Industrial B2B</h4>
                        <p className="text-muted-foreground text-sm">
                          Building systems and brands for complex industries, learning the importance of clarity and structure.
                        </p>
                      </div>

                      {/* Item 2 */}
                      <div className="relative pl-10">
                        <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-background" />
                        <h4 className="text-lg font-bold mb-1 text-blue-600 dark:text-blue-400">Lead Web + Brand Strategist</h4>
                        <p className="text-muted-foreground text-sm">
                          Leading strategy across multiple brands, bridging the gap between design vision and technical execution.
                        </p>
                      </div>

                      {/* Item 3 */}
                      <div className="relative pl-10">
                        <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-cyan-500 ring-4 ring-background" />
                        <h4 className="text-lg font-bold mb-1 text-cyan-600 dark:text-cyan-400">Studio Model with Product Thinking</h4>
                        <p className="text-muted-foreground text-sm">
                          Founding Studio Stills to focus on high-touch digital experiences, rejecting the volume-based agency model.
                        </p>
                      </div>

                      {/* Item 4 */}
                      <div className="relative pl-10">
                        <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-background" />
                        <h4 className="text-lg font-bold mb-1 text-purple-600 dark:text-purple-400">Hybrid Pipeline</h4>
                        <p className="text-muted-foreground text-sm">
                          Building a sustainable ecosystem where client work and original products (like Project Archive) can both exist and inform each other.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

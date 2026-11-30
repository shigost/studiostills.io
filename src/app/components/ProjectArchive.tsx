import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { 
  X, 
  ArrowRight, 
  ExternalLink, 
  Lock, 
  Heart, 
  Calendar, 
  Image, 
  Users, 
  MessageCircle, 
  Shield, 
  Sparkles, 
  Clock, 
  TreePine,
  Brain,
  Check,
  Instagram,
  Facebook,
  Mail as MailIcon,
  FileImage,
  Album,
  Building,
  Infinity,
  UserCheck,
  Gem
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import projectArchiveBrainLogo from 'figma:asset/0f7928caa67f25d6c898738b06c53c0cc0fe4480.png';
import multiDeviceMockup from 'figma:asset/ebb5bd0cbef3e8af84eaf1944f05646556970112.png';
import studioStillsGeometric from 'figma:asset/554477cdf0d775a00a79fad4727ef797fb8da7b4.png';

interface ProjectArchiveProps {
  onClose: () => void;
}

export function ProjectArchive({ onClose }: ProjectArchiveProps) {
  const [activeFeature, setActiveFeature] = useState<number | null>(null);

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      {/* Gradient Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-teal-50/30 via-emerald-50/20 to-cyan-50/30 dark:from-teal-950/20 dark:via-emerald-950/10 dark:to-cyan-950/20 pointer-events-none" />
      
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-gray-950/80 border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Brain/Tree Icon */}
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-900 shadow-lg flex items-center justify-center p-2">
              <img src={projectArchiveBrainLogo} alt="Project Archive" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Project Archive
              </h1>
              <p className="text-xs text-muted-foreground">Subscription Platform</p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative">
        {/* Hero Section */}
        <section className="relative py-20 sm:py-32 overflow-hidden">
          {/* Subtle Pattern Overlay */}
          <div className="absolute inset-0 opacity-5 dark:opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2314b8a6' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="max-w-4xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-teal-500/10 to-emerald-500/10 border border-teal-500/20 mb-8">
                <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                  A Private Space for Your Inner Circle
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-teal-800 to-emerald-800 dark:from-white dark:via-teal-200 dark:to-emerald-200 bg-clip-text text-transparent">
                  Your Real Life Isn't on Social Media
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-xl sm:text-2xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                Your real memories aren't on Instagram. They're in private texts, camera rolls, and conversations with your inner circle.
              </p>
              
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-12 leading-relaxed max-w-3xl mx-auto">
                The candid laughs, messy dinners, unflattering photos that capture genuine joy all stay buried because they don't fit social media's performance culture. <span className="font-semibold text-gray-900 dark:text-white">And they're disappearing.</span>
              </p>

              {/* Scattered Platform Icons */}
              <div className="flex items-center justify-center gap-6 mb-12 opacity-60">
                <Instagram className="w-8 h-8 text-pink-500" />
                <Facebook className="w-8 h-8 text-blue-600" />
                <MailIcon className="w-8 h-8 text-gray-600 dark:text-gray-400" />
                <FileImage className="w-8 h-8 text-orange-500" />
                <MessageCircle className="w-8 h-8 text-green-500" />
              </div>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-xl shadow-teal-500/20 px-8"
                  onClick={() => window.open('https://projectarchive.app/', '_blank')}
                >
                  <span>Explore Live Demo</span>
                  <ExternalLink className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-2 border-teal-600 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30"
                >
                  <span>Schedule a Demo</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* The Solution - Demo Platform */}
        <section className="py-20 bg-gradient-to-br from-teal-900 via-emerald-900 to-cyan-900 dark:from-teal-950 dark:via-emerald-950 dark:to-cyan-950 text-white relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                When Only Your Inner Circle Can See
              </h2>
              <p className="text-xl text-teal-100 max-w-3xl mx-auto">
                You stop curating and start capturing reality. A safe space where your people can share the real moments. Permission to be yourselves without performing for strangers.
              </p>
            </div>

            {/* Feature Grid */}
            <div className="max-w-7xl mx-auto space-y-16">
              {/* Full-Width Device Mockup */}
              <div className="relative">
                <img 
                  src={multiDeviceMockup} 
                  alt="Project Archive demo across all devices - laptop, tablet, and phone" 
                  className="w-full h-auto drop-shadow-2xl"
                />

                {/* Cyberpunk Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-teal-400/20 via-emerald-400/15 to-cyan-400/20 rounded-3xl blur-3xl -z-10 animate-pulse" 
                     style={{ animationDuration: '3s' }} 
                />
              </div>

              {/* Feature List Below */}
              <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-5 h-5 text-teal-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">The Real Moments That Matter</h3>
                      <p className="text-teal-100/80">Candid laughs, messy dinners, unflattering photos that capture genuine joy. Share what's real, not what's perfect.</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Safe From Performance Culture</h3>
                      <p className="text-teal-100/80">No strangers judging. No algorithms. Just your trusted circle seeing you as you really are.</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-5 h-5 text-cyan-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Organized Conversations</h3>
                      <p className="text-teal-100/80">No more lost threads in endless group chats. Real conversations, preserved and searchable.</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                      <Lock className="w-5 h-5 text-teal-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Nothing Disappears</h3>
                      <p className="text-teal-100/80">Lost phones, forgotten passwords, platform changes can't touch your memories here. Built to last.</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Value Propositions */}
        <section className="py-20 bg-white dark:bg-gray-950">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                A Home for Memories That Actually Matter
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                You deserve a safe space where your people can share the real moments. Permission to be yourselves without performing for strangers.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {/* Card 1 */}
              <Card className="group hover:shadow-2xl hover:shadow-teal-500/10 transition-all duration-300 border-2 hover:border-teal-500/30">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">Stop Curating. Start Capturing.</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Share the unflattering photos, the messy moments, the beautifully imperfect reality. When only your inner circle can see, you're free to be yourself.
                  </p>
                </CardContent>
              </Card>

              {/* Card 2 */}
              <Card className="group hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 border-2 hover:border-emerald-500/30">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">Seen. Heard. Protected.</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    No strangers. No algorithms deciding what you see. No ads exploiting your data. Just authentic connection with the people who matter most.
                  </p>
                </CardContent>
              </Card>

              {/* Card 3 */}
              <Card className="group hover:shadow-2xl hover:shadow-cyan-500/10 transition-all duration-300 border-2 hover:border-cyan-500/30">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Lock className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">Always Accessible</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Everything in one place, organized and searchable. Your photos, conversations, and moments are always easy to find and cherish whenever you need them.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Deep Dive */}
        <section className="py-20 bg-gradient-to-br from-gray-50 to-teal-50/30 dark:from-gray-900 dark:to-teal-950/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                Everything Your Community Needs
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                A complete platform designed specifically for close-knit groups, organizations, and private communities.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {[
                {
                  icon: Album,
                  title: "Shared Timeline",
                  description: "Browse your group's history year by year. Major events, celebrations, and everyday moments all beautifully organized.",
                  color: "from-teal-500 to-emerald-500"
                },
                {
                  icon: Users,
                  title: "Member Directory",
                  description: "Every member has a profile. See who's who, how you're connected, and keep everyone's info up to date.",
                  color: "from-emerald-500 to-cyan-500"
                },
                {
                  icon: MessageCircle,
                  title: "Group Conversations",
                  description: "Plan dinners, coordinate trips, share updates. Threaded conversations that actually stay organized.",
                  color: "from-cyan-500 to-teal-500"
                },
                {
                  icon: Calendar,
                  title: "Shared Calendar",
                  description: "Reunions, birthdays, anniversaries. Never miss an important date again.",
                  color: "from-teal-600 to-emerald-600"
                },
                {
                  icon: Image,
                  title: "Photo & Video Archive",
                  description: "Unlimited storage for all your photos and videos. Search by person, place, or date.",
                  color: "from-emerald-600 to-cyan-600"
                },
                {
                  icon: TreePine,
                  title: "Connection Tree Builder",
                  description: "Map your relationships. Connect generations. Build a living record of your community's legacy.",
                  color: "from-cyan-600 to-teal-600"
                }
              ].map((feature, index) => (
                <Card 
                  key={index}
                  className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-teal-500/30"
                  onMouseEnter={() => setActiveFeature(index)}
                  onMouseLeave={() => setActiveFeature(null)}
                >
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold mb-3">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Archive-as-Entity Explanation */}
        <section className="py-20 bg-white dark:bg-gray-950">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-teal-500/10 to-emerald-500/10 border border-teal-500/20 mb-6">
                  <Brain className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                    How Project Archive Works
                  </span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                  Your Archive. Your Memories. Your Lifecycle.
                </h2>
                <p className="text-xl text-muted-foreground">
                  Project Archive is a subscription SaaS platform where you create your own private archive. A living digital home that grows with your community.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-12">
                <Card className="border-2 border-teal-500/20 bg-gradient-to-br from-teal-50/50 to-emerald-50/30 dark:from-teal-950/30 dark:to-emerald-950/20">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Start Your Archive</h3>
                        <p className="text-sm text-muted-foreground">
                          Sign up and create your private archive. Give it a name, invite your circle, and start capturing the moments that matter.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-emerald-500/20 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/30 dark:to-teal-950/20">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Active Archives</h3>
                        <p className="text-sm text-muted-foreground">
                          While your subscription is active, your archive is alive. Everyone can post, share, and connect. Memories flow freely.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-cyan-500/20 bg-gradient-to-br from-cyan-50/50 to-teal-50/30 dark:from-cyan-950/30 dark:to-teal-950/20">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-600 to-teal-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Pause Anytime</h3>
                        <p className="text-sm text-muted-foreground">
                          If you pause your subscription, your archive enters "Resting" state. Preserved and accessible in read-only mode. All content is safe.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-teal-500/20 bg-gradient-to-br from-teal-50/50 to-cyan-50/30 dark:from-teal-950/30 dark:to-cyan-950/20">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Reactivate Anytime</h3>
                        <p className="text-sm text-muted-foreground">
                          Reactivate anytime. Your "Resting" archive becomes "Active" again. Ready to bring your group back together, exactly where you left off.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Studio Stills Connection */}
              <Card className="border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 mb-6 shadow-lg shadow-cyan-500/20">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">Built by Studio Stills</h3>
                  <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                    Project Archive is designed, developed, and maintained by Studio Stills. A creative technology studio specializing in lifestyle apps and digital products for consumer-facing startups and founder-led brands.
                  </p>
                  <Button 
                    variant="outline"
                    onClick={onClose}
                    className="border-2 border-cyan-500 text-cyan-700 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-950/30"
                  >
                    Learn About Studio Stills
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Perfect For - Value-Based */}
        <section className="py-20 bg-gradient-to-br from-gray-900 via-teal-900 to-emerald-900 dark:from-gray-950 dark:via-teal-950 dark:to-emerald-950 text-white relative overflow-hidden">
          {/* Decorative Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>

          {/* Featured Image Background */}
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
            <img 
              src={studioStillsGeometric} 
              alt="" 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                Perfect For Groups Who Want More
              </h2>
              <p className="text-xl text-teal-100 max-w-3xl mx-auto">
                More than social media. More than chat apps. A true digital home for communities that value privacy, identity, and permanence.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
              {[
                {
                  icon: Shield,
                  title: "Privacy-First Communities",
                  description: "For any group tired of Big Tech surveillance. Your space, protected and private.",
                  image: "https://images.unsplash.com/photo-1758275557330-cfd545444dc3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZlcnNlJTIwZnJpZW5kcyUyMGxhdWdoaW5nJTIwdG9nZXRoZXJ8ZW58MXx8fHwxNzY5NDUyMDQwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                },
                {
                  icon: Infinity,
                  title: "Built to Last",
                  description: "For groups thinking in decades, not quarters. A digital archive for what truly matters.",
                  image: "https://images.unsplash.com/photo-1593968007877-b351c54bef61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBnZW5lcmF0aW9ucyUyMHBvcnRyYWl0fGVufDF8fHx8MTc2OTQxNTAyNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                },
                {
                  icon: Heart,
                  title: "Authentic Connection",
                  description: "For communities who value depth over reach. Where being yourself matters more than being perfect.",
                  image: "https://images.unsplash.com/photo-1753364565064-2a22a7ef794a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG9zZSUyMGZyaWVuZHMlMjBnZW51aW5lJTIwbW9tZW50fGVufDF8fHx8MTc2OTQ1MjA0MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                },
                {
                  icon: UserCheck,
                  title: "Inner Circles Only",
                  description: "For close-knit groups where trust matters. Invite-only spaces where real conversations thrive.",
                  image: "https://images.unsplash.com/photo-1730875647523-cf4fdd22ab2a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMGh1ZyUyMGZyaWVuZHN8ZW58MXx8fHwxNzY5NDUyMDQxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                }
              ].map((item, index) => (
                <Card key={index} className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300 overflow-hidden group">
                  <CardContent className="p-0">
                    {/* Image Header */}
                    <div className="relative h-32 overflow-hidden">
                      <ImageWithFallback 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-110 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-teal-900/80" />
                      <div className="absolute bottom-3 left-3 w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg">
                        <item.icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-6">
                      <h3 className="font-bold text-lg mb-3">{item.title}</h3>
                      <p className="text-sm text-teal-100/80 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Subtle Examples Footer */}
            <div className="text-center max-w-4xl mx-auto">
              <p className="text-sm text-teal-200/70 leading-relaxed">
                From multi-generational families to alumni networks, professional organizations to private clubs. Project Archive adapts to your community's unique needs.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 bg-white dark:bg-gray-950">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-2xl shadow-teal-500/20">
                <Brain className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                Ready to Create Your Archive?
              </h2>
              
              <p className="text-xl text-muted-foreground mb-10">
                Explore the live demo to see Project Archive in action, then start your subscription to build your own private digital home.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-xl shadow-teal-500/20 px-8"
                  onClick={() => window.open('https://projectarchive.app/', '_blank')}
                >
                  <span>View Live Demo</span>
                  <ExternalLink className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-2 border-teal-600 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30"
                  onClick={() => {
                    onClose();
                    // Could trigger contact form or scroll to contact section
                  }}
                >
                  <span>Contact Studio Stills</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
                <p className="text-sm text-muted-foreground">
                  Questions? Email us at{" "}
                  <a 
                    href="mailto:info@studiostills.io" 
                    className="text-teal-600 dark:text-teal-400 hover:underline font-medium"
                  >
                    info@studiostills.io
                  </a>
                  {" "}or call{" "}
                  <a 
                    href="tel:+12149068300" 
                    className="text-teal-600 dark:text-teal-400 hover:underline font-medium"
                  >
                    (214) 906-8300
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
import { useState, useRef, useEffect } from "react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Slider } from "./ui/slider";
import { Progress } from "./ui/progress";
import { ArrowLeft, ArrowRight, CheckCircle, Music, Gamepad2, Smartphone, Camera, Headphones, Waves, Target, Zap, X, Users, DollarSign, Palette } from "lucide-react";
import { FormInputProtector } from './FormInputProtector';
import recklyssBadge from 'figma:asset/790351b4d3b4557383134716ec25ae40c8a9eacd.png';

interface B2CIntakeProps {
  onClose: () => void;
  user?: any; // User object from authentication
}

interface FormData {
  // Artist/Brand Identity
  artistName: string;
  realName: string;
  projectType: string;
  genre: string;
  brandCategory: string;
  currentStage: string;
  website: string;
  socialMedia: string[];
  email: string;
  phone: string;
  location: string;
  
  // Creative Vision
  brandPersonality: string[];
  aestheticPreferences: string[];
  targetMood: string;
  colorPreferences: string;
  inspiredBy: string;
  brandStory: string;
  
  // Audience & Goals
  targetAudience: string;
  audienceAge: string[];
  audiencePlatforms: string[];
  currentFollowing: string;
  goals: string[];
  successMetrics: string[];
  
  // Services Needed
  servicesNeeded: string[];
  priorityServices: string;
  contentNeeds: string[];
  timelineUrgency: string;
  launchDate: string;
  
  // Creative Requirements
  visualStyle: string;
  audioNeeds: string[];
  interactiveFeatures: string[];
  platformRequirements: string[];
  technicalSpecs: string;
  
  // Budget & Timeline
  budget: number[];
  timeline: string;
  deliverables: string[];
  ongoingNeeds: string[];
  workStyle: string;
}

const initialFormData: FormData = {
  artistName: "",
  realName: "",
  projectType: "",
  genre: "",
  brandCategory: "",
  currentStage: "",
  website: "",
  socialMedia: [],
  email: "",
  phone: "",
  location: "",
  brandPersonality: [],
  aestheticPreferences: [],
  targetMood: "",
  colorPreferences: "",
  inspiredBy: "",
  brandStory: "",
  targetAudience: "",
  audienceAge: [],
  audiencePlatforms: [],
  currentFollowing: "",
  goals: [],
  successMetrics: [],
  servicesNeeded: [],
  priorityServices: "",
  contentNeeds: [],
  timelineUrgency: "",
  launchDate: "",
  visualStyle: "",
  audioNeeds: [],
  interactiveFeatures: [],
  platformRequirements: [],
  technicalSpecs: "",
  budget: [3000],
  timeline: "",
  deliverables: [],
  ongoingNeeds: [],
  workStyle: ""
};

export function B2CIntake({ onClose, user }: B2CIntakeProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [visitedSteps, setVisitedSteps] = useState<Set<number>>(new Set([0]));
  const [stepErrors, setStepErrors] = useState<Record<number, string>>({});

  // Interactive White Glass Card Component - COMPLETELY DISABLED for forms
  const WhiteGlassCard = ({ children, className = "", variant = "white", ...props }: any) => {
    const glassVariants = {
      white: "glass-white",
      frosted: "glass-frosted",
      subtle: "glass-subtle", 
      premium: "glass-premium",
      "accent-emerald": "glass-accent-emerald",
      "accent-blue": "glass-accent-blue",
      "accent-purple": "glass-accent-purple"
    };

    // Filter out custom props and only pass valid HTML attributes
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { disableInteraction, onClick, style, ...remainingProps } = props;
    
    const domProps: Record<string, any> = {};
    for (const key in remainingProps) {
      // Only include standard HTML attributes, data-* and aria-* attributes
      if (
        key.startsWith('data-') || 
        key.startsWith('aria-') || 
        ['id', 'role', 'tabIndex', 'title'].includes(key)
      ) {
        domProps[key] = remainingProps[key];
      }
    }

    // COMPLETELY STATIC for forms - no interactions whatsoever
    return (
      <div 
        className={`${glassVariants[variant]} ${className}`}
        onClick={onClick}
        style={style}
        {...domProps}
      >
        {children}
      </div>
    );
  };

  const steps = [
    { title: "Artist/Brand Identity", icon: Music, description: "Tell us about your project" },
    { title: "Creative Vision", icon: Palette, description: "Your aesthetic and brand story" },
    { title: "Audience & Goals", icon: Target, description: "Who you want to reach" },
    { title: "Services Needed", icon: Zap, description: "What can we create for you?" },
    { title: "Creative Requirements", icon: Camera, description: "Technical and style preferences" },
    { title: "Budget & Timeline", icon: DollarSign, description: "Project scope and investment" }
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  const updateFormData = (field: keyof FormData, value: any) => {
    console.log(`Updating ${field} with:`, value);
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayValue = (field: keyof FormData, value: string) => {
    console.log(`Toggling ${field} with value:`, value);
    const currentArray = formData[field] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    console.log(`New array for ${field}:`, newArray);
    updateFormData(field, newArray);
  };

  // Validation for each step
  const validateStep = (step: number): { valid: boolean; error?: string } => {
    switch (step) {
      case 0: // Artist/Brand Identity
        if (!formData.artistName?.trim()) {
          return { valid: false, error: 'Please enter your Artist/Brand Name' };
        }
        if (!formData.email?.trim()) {
          return { valid: false, error: 'Please enter your Email Address' };
        }
        if (!formData.projectType) {
          return { valid: false, error: 'Please select a Project Type' };
        }
        return { valid: true };
      
      case 1: // Creative Vision
        // All fields optional in this step
        return { valid: true };
      
      case 2: // Audience & Goals
        // All fields optional in this step
        return { valid: true };
      
      case 3: // Services Needed
        // All fields optional in this step
        return { valid: true };
      
      case 4: // Creative Requirements
        // All fields optional in this step
        return { valid: true };
      
      case 5: // Budget & Timeline
        // All fields optional in this step
        return { valid: true };
      
      default:
        return { valid: true };
    }
  };

  const handleNext = () => {
    // Validate current step before proceeding
    const validation = validateStep(currentStep);
    
    if (!validation.valid) {
      setStepErrors({ ...stepErrors, [currentStep]: validation.error || 'Please complete all required fields' });
      return;
    }
    
    // Clear error for this step
    const newErrors = { ...stepErrors };
    delete newErrors[currentStep];
    setStepErrors(newErrors);
    
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setVisitedSteps(new Set([...visitedSteps, nextStep]));
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle "Exit Assessment" button on first step
  const handleExitAssessment = () => {
    const confirmExit = window.confirm('Are you sure you want to exit? Your progress will not be saved.');
    if (confirmExit) {
      onClose();
    }
  };

  // Enter key handler for step 1 text inputs
  const handleEnterKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleNext();
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Validate required fields
      if (!formData.artistName || !formData.email || !formData.projectType) {
        alert('Please fill in all required fields: Artist/Brand Name, Email Address, and Project Type.');
        setIsSubmitting(false);
        return;
      }

      // Generate submission ID and timestamp
      const submissionId = `b2c_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const submissionData = {
        ...formData,
        submissionId,
        submittedAt: new Date().toISOString(),
        status: 'authenticated_user',
        userId: user?.id || null,
        userEmail: user?.email || formData.email
      };

      // Try server submission first
      try {
        const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/submit-b2c-form`;
        console.log('Attempting to submit to:', serverUrl);
        
        const response = await fetch(serverUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify(submissionData)
        });

        if (response.ok) {
          const result = await response.json();
          console.log('Server response:', result);
          
          if (result.success) {
            console.log('Form submitted successfully via server:', result);
            setIsSubmitted(true);
            return;
          }
        }
      } catch (serverError) {
        console.warn('Server submission failed, using local storage fallback:', serverError);
      }

      // Fallback to localStorage if server fails
      try {
        localStorage.setItem(`b2c_submission_${submissionId}`, JSON.stringify(submissionData));
        const existingSubmissions = JSON.parse(localStorage.getItem('b2c_submissions') || '[]');
        existingSubmissions.push(submissionData);
        localStorage.setItem('b2c_submissions', JSON.stringify(existingSubmissions));
        
        console.log('Form submitted successfully (local storage):', submissionData);
        setIsSubmitted(true);
      } catch (localError) {
        console.error('Local storage fallback also failed:', localError);
        alert('Unable to save form data. Please contact us directly at projects@studiostills.io');
      }
      
    } catch (error) {
      console.error('Error processing form submission:', error);
      alert('There was an error processing your submission. Please contact us directly at projects@studiostills.io');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm theme-transition">
        {/* FormInputProtector - Maintains protection during success screen */}
        <FormInputProtector />
        
        {/* Enhanced White Glass Background with Subtle Floating Elements */}
        <div className="fixed inset-0 pointer-events-none">
          {/* Subtle White Glass Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 glass-white rounded-full blur-3xl opacity-30 animate-pulse premium-glow"></div>
          <div className="absolute top-3/4 right-1/4 w-80 h-80 glass-white rounded-full blur-3xl opacity-25 animate-pulse delay-1000 premium-glow"></div>
          <div className="absolute bottom-1/4 left-1/3 w-72 h-72 glass-white rounded-full blur-3xl opacity-20 animate-pulse delay-2000 premium-glow"></div>
        </div>
        
        <div className="flex items-center justify-center min-h-screen p-4 relative z-10">
          <WhiteGlassCard variant="premium" className="w-full max-w-2xl premium-showcase">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 glass-accent-purple rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-300 hover:scale-110">
                <CheckCircle className="h-8 w-8 text-purple-800 dark:text-purple-300" />
              </div>
              <h2 className="text-2xl mb-4">Thank You!</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Your creative project intake has been completed and saved. This portfolio demonstration 
                showcases our complete RECKLYSS Studios creative assessment process.
              </p>
              <div className="glass-accent-purple rounded-lg p-4 mb-6">
                <p className="text-sm text-purple-800 dark:text-purple-300">
                  <strong>Portfolio Note:</strong> This is a demonstration of our B2C creative assessment process. 
                  For real projects, contact us directly at <strong>projects@studiostills.io</strong> or <strong>(214) 906-8300</strong>.
                </p>
              </div>
              <div className="glass-accent-blue rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>Your Assessment:</strong> Form data saved locally on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}. 
                  This showcases our comprehensive 6-step creative evaluation process.
                </p>
              </div>
              <Button onClick={onClose} className="w-full premium-button glass-accent-purple group hover:scale-105 transition-all duration-300">
                Return to Website
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </WhiteGlassCard>
        </div>
      </div>
    );
  }

  // Extract the current step data
  const currentStepData = steps[currentStep];
  const CurrentStepIcon = currentStepData.icon;

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto theme-transition">
      {/* FormInputProtector - Completely disables interactive effects during form interaction */}
      <FormInputProtector />
      
      {/* Enhanced White Glass Background with Subtle Floating Elements */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Subtle White Glass Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 glass-white rounded-full blur-3xl opacity-30 animate-pulse premium-glow"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 glass-white rounded-full blur-3xl opacity-25 animate-pulse delay-1000 premium-glow"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 glass-white rounded-full blur-3xl opacity-20 animate-pulse delay-2000 premium-glow"></div>
        
        {/* Refined Floating Particles */}
        <div className="absolute w-4 h-4 bg-gradient-to-r from-purple-200 to-cyan-200 rounded-full premium-floating-dot glass-float" style={{ top: '20%', left: '15%' }}></div>
        <div className="absolute w-3 h-3 bg-gradient-to-r from-cyan-200 to-pink-200 rounded-full premium-floating-dot glass-float" style={{ top: '60%', right: '20%', animationDelay: '2s' }}></div>
        <div className="absolute w-2 h-2 bg-gradient-to-r from-pink-200 to-purple-200 rounded-full premium-floating-dot glass-float" style={{ bottom: '30%', left: '70%', animationDelay: '4s' }}></div>
      </div>

      <div className="min-h-screen p-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Premium Header */}
          <WhiteGlassCard variant="frosted" className="mb-8 mt-4 premium-nav">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-3 group">
                <div className="w-10 h-10 glass-premium rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110 overflow-hidden">
                  <img src={recklyssBadge} alt="RECKLYSS Studios" className="h-8 w-8 object-cover" />
                </div>
                <div>
                  <h1 className="text-xl group-hover:text-primary transition-colors duration-300">RECKLYSS Studios Creative Intake</h1>
                  <p className="text-sm text-muted-foreground">Music, Gaming & Lifestyle Brand Assessment</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="glass-accent-purple rounded-lg px-3 py-1.5 text-xs text-purple-800 dark:text-purple-300">
                  Authenticated User
                </div>
                <Button variant="ghost" size="sm" onClick={onClose} className="hover:scale-105 transition-all duration-300">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </WhiteGlassCard>

          {/* Premium Progress */}
          <WhiteGlassCard variant="subtle" className="mb-8 p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-muted-foreground">Step {currentStep + 1} of {steps.length}</span>
              <span className="text-sm text-purple-800 dark:text-purple-300">{Math.round(progress)}% Complete</span>
            </div>
            <div className="relative">
              <Progress value={progress} className="h-3" />
              <div className="absolute top-0 left-0 h-3 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
          </WhiteGlassCard>

          {/* Premium Step Navigation */}
          <div className="grid grid-cols-6 gap-3 mb-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;
              const isVisited = visitedSteps.has(index);
              const isClickable = isVisited || index === 0;
              
              return (
                <WhiteGlassCard
                  key={index}
                  variant={isCompleted ? "accent-purple" : isCurrent ? "accent-blue" : "subtle"}
                  className={`p-4 text-center transition-all duration-300 ${
                    isClickable ? 'cursor-pointer hover:scale-105' : 'opacity-50 cursor-not-allowed'
                  } ${
                    isCompleted
                      ? 'premium-feature-card'
                      : isCurrent
                      ? 'premium-feature-card border-2 border-purple-400/30'
                      : 'premium-feature-card'
                  }`}
                  onClick={() => {
                    if (isClickable && index !== currentStep) {
                      setCurrentStep(index);
                    }
                  }}
                >
                  <Icon className={`h-5 w-5 mx-auto mb-2 ${
                    isCompleted
                      ? 'text-purple-800 dark:text-purple-300'
                      : isCurrent
                      ? 'text-blue-800 dark:text-blue-300'
                      : 'text-muted-foreground'
                  }`} />
                  <div className="text-xs hidden sm:block">{step.title}</div>
                </WhiteGlassCard>
              );
            })}
          </div>

          {/* Premium Form Content */}
          <WhiteGlassCard variant="premium" className="mb-8 premium-showcase" disableInteraction={true}>
            <CardHeader className="pb-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 glass-frosted rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <CurrentStepIcon className="h-6 w-6 text-purple-800 dark:text-purple-300" />
                </div>
                <div>
                  <h2 className="text-xl hover:text-purple-700 dark:hover:text-purple-300 transition-colors duration-300 cursor-default">{currentStepData.title}</h2>
                  <CardDescription className="text-muted-foreground">{currentStepData.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-8 pt-0" style={{ position: 'relative', zIndex: 10 }}>
              {/* Step 1: Artist/Brand Identity */}
              {currentStep === 0 && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="artistName" className={stepErrors[currentStep] && !formData.artistName?.trim() ? 'text-red-600 dark:text-red-400' : ''}>
                        Artist/Brand Name *
                      </Label>
                      <Input
                        id="artistName"
                        value={formData.artistName}
                        onChange={(e) => updateFormData('artistName', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="Your artist or brand name"
                        className={stepErrors[currentStep] && !formData.artistName?.trim() ? 'border-red-500 dark:border-red-500' : ''}
                        autoComplete="off"
                      />
                    </div>
                    <div>
                      <Label htmlFor="realName">Real Name</Label>
                      <Input
                        id="realName"
                        value={formData.realName}
                        onChange={(e) => updateFormData('realName', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="Your real name (optional)"
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="projectType" className={stepErrors[currentStep] && !formData.projectType ? 'text-red-600 dark:text-red-400' : ''}>
                        Project Type *
                      </Label>
                      <Select value={formData.projectType} onValueChange={(value) => updateFormData('projectType', value)}>
                        <SelectTrigger className={stepErrors[currentStep] && !formData.projectType ? 'border-red-500 dark:border-red-500' : ''}>
                          <SelectValue placeholder="What type of project?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="music-artist">Music Artist</SelectItem>
                          <SelectItem value="music-band">Music Band/Group</SelectItem>
                          <SelectItem value="music-label">Music Label</SelectItem>
                          <SelectItem value="gaming-brand">Gaming Brand</SelectItem>
                          <SelectItem value="gaming-streamer">Gaming Content Creator/Streamer</SelectItem>
                          <SelectItem value="lifestyle-brand">Lifestyle Brand</SelectItem>
                          <SelectItem value="personal-brand">Personal Brand</SelectItem>
                          <SelectItem value="content-creator">Content Creator/Influencer</SelectItem>
                          <SelectItem value="tech-startup">Tech Startup</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="currentStage">Current Stage</Label>
                      <Select value={formData.currentStage} onValueChange={(value) => updateFormData('currentStage', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Where are you in your journey?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="just-starting">Just starting out</SelectItem>
                          <SelectItem value="building-audience">Building audience</SelectItem>
                          <SelectItem value="established-growing">Established and growing</SelectItem>
                          <SelectItem value="major-launch">Preparing for major launch</SelectItem>
                          <SelectItem value="rebranding">Rebranding/refresh</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="genre">Genre/Category</Label>
                      <Select value={formData.genre} onValueChange={(value) => updateFormData('genre', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your genre/category" />
                        </SelectTrigger>
                        <SelectContent>
                          {/* Music Genres */}
                          <SelectItem value="hip-hop">Hip-Hop/Rap</SelectItem>
                          <SelectItem value="r-and-b">R&B/Soul</SelectItem>
                          <SelectItem value="pop">Pop</SelectItem>
                          <SelectItem value="rock">Rock</SelectItem>
                          <SelectItem value="electronic">Electronic/EDM</SelectItem>
                          <SelectItem value="country">Country</SelectItem>
                          <SelectItem value="jazz">Jazz</SelectItem>
                          <SelectItem value="classical">Classical</SelectItem>
                          <SelectItem value="indie">Indie</SelectItem>
                          <SelectItem value="alternative">Alternative</SelectItem>
                          {/* Gaming */}
                          <SelectItem value="gaming-fps">Gaming - FPS</SelectItem>
                          <SelectItem value="gaming-moba">Gaming - MOBA</SelectItem>
                          <SelectItem value="gaming-rpg">Gaming - RPG</SelectItem>
                          <SelectItem value="gaming-strategy">Gaming - Strategy</SelectItem>
                          <SelectItem value="gaming-casual">Gaming - Casual</SelectItem>
                          {/* Lifestyle */}
                          <SelectItem value="fashion">Fashion</SelectItem>
                          <SelectItem value="fitness">Fitness/Health</SelectItem>
                          <SelectItem value="food">Food/Lifestyle</SelectItem>
                          <SelectItem value="travel">Travel</SelectItem>
                          <SelectItem value="tech">Tech/Innovation</SelectItem>
                          <SelectItem value="beauty">Beauty/Cosmetics</SelectItem>
                          <SelectItem value="other-genre">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => updateFormData('location', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="City, State/Country"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email" className={stepErrors[currentStep] && !formData.email?.trim() ? 'text-red-600 dark:text-red-400' : ''}>
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateFormData('email', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="your@email.com"
                        className={stepErrors[currentStep] && !formData.email?.trim() ? 'border-red-500 dark:border-red-500' : ''}
                        autoComplete="email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => updateFormData('phone', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="(555) 123-4567"
                        autoComplete="tel"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="website">Website/Portfolio</Label>
                      <Input
                        id="website"
                        value={formData.website}
                        onChange={(e) => updateFormData('website', e.target.value)}
                        onKeyDown={handleEnterKey}
                        placeholder="https://yourwebsite.com"
                        autoComplete="url"
                      />
                    </div>
                    <div>
                      <Label>Current Social Media Presence</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {['Instagram', 'TikTok', 'YouTube', 'Twitter', 'Spotify', 'SoundCloud', 'Twitch', 'Discord'].map((platform) => (
                          <div key={platform} className="flex items-center space-x-2 p-2 glass-subtle rounded-lg">
                            <Checkbox
                              id={platform}
                              checked={formData.socialMedia.includes(platform)}
                              onCheckedChange={() => toggleArrayValue('socialMedia', platform)}
                            />
                            <Label htmlFor={platform} className="text-sm cursor-pointer">{platform}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Creative Vision */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <Label>Brand Personality (Select all that apply)</Label>
                    <div className="grid md:grid-cols-3 gap-3 mt-3">
                      {[
                        'Edgy', 'Sophisticated', 'Playful', 'Minimalist', 'Bold',
                        'Mysterious', 'Energetic', 'Elegant', 'Rebellious', 'Authentic',
                        'Futuristic', 'Nostalgic', 'Luxury', 'Underground', 'Mainstream'
                      ].map((personality) => (
                        <div key={personality} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={personality}
                            checked={formData.brandPersonality.includes(personality)}
                            onCheckedChange={() => toggleArrayValue('brandPersonality', personality)}
                          />
                          <Label htmlFor={personality} className="text-sm cursor-pointer">{personality}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Aesthetic Preferences (Select all that apply)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Dark/Moody', 'Bright/Vibrant', 'Neon/Cyberpunk', 'Retro/Vintage',
                        'Clean/Modern', 'Organic/Natural', 'Abstract/Artistic', 'Typography-focused',
                        'Photo-heavy', 'Illustration-based', ' 3D/CGI', 'Hand-drawn'
                      ].map((aesthetic) => (
                        <div key={aesthetic} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={aesthetic}
                            checked={formData.aestheticPreferences.includes(aesthetic)}
                            onCheckedChange={() => toggleArrayValue('aestheticPreferences', aesthetic)}
                          />
                          <Label htmlFor={aesthetic} className="text-sm cursor-pointer">{aesthetic}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="targetMood">Target Mood/Feeling</Label>
                      <Select value={formData.targetMood} onValueChange={(value) => updateFormData('targetMood', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="What feeling should your brand evoke?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excitement">Excitement</SelectItem>
                          <SelectItem value="calmness">Calmness</SelectItem>
                          <SelectItem value="confidence">Confidence</SelectItem>
                          <SelectItem value="inspiration">Inspiration</SelectItem>
                          <SelectItem value="mystery">Mystery</SelectItem>
                          <SelectItem value="joy">Joy</SelectItem>
                          <SelectItem value="power">Power</SelectItem>
                          <SelectItem value="serenity">Serenity</SelectItem>
                          <SelectItem value="rebellion">Rebellion</SelectItem>
                          <SelectItem value="nostalgia">Nostalgia</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="colorPreferences">Color Preferences</Label>
                      <Input
                        id="colorPreferences"
                        value={formData.colorPreferences}
                        onChange={(e) => updateFormData('colorPreferences', e.target.value)}
                        placeholder="e.g., Deep purple, neon green, warm earth tones"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="inspiredBy">Inspired By (Artists, Brands, Styles)</Label>
                    <Textarea
                      id="inspiredBy"
                      value={formData.inspiredBy}
                      onChange={(e) => updateFormData('inspiredBy', e.target.value)}
                      placeholder="Who or what inspires your creative vision? List artists, brands, visual styles, etc."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="brandStory">Your Brand Story</Label>
                    <Textarea
                      id="brandStory"
                      value={formData.brandStory}
                      onChange={(e) => updateFormData('brandStory', e.target.value)}
                      placeholder="Tell us your story. What makes you unique? What's your message to the world?"
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Audience & Goals */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="targetAudience">Target Audience Description</Label>
                    <Textarea
                      id="targetAudience"
                      value={formData.targetAudience}
                      onChange={(e) => updateFormData('targetAudience', e.target.value)}
                      placeholder="Describe your ideal audience. Who are they? What do they love? Where do they hang out?"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Target Age Groups</Label>
                    <div className="grid md:grid-cols-3 gap-3 mt-3">
                      {['13-17', '18-24', '25-34', '35-44', '45-54', '55+'].map((age) => (
                        <div key={age} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={age}
                            checked={formData.audienceAge.includes(age)}
                            onCheckedChange={() => toggleArrayValue('audienceAge', age)}
                          />
                          <Label htmlFor={age} className="text-sm cursor-pointer">{age}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Primary Platforms to Reach Them</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Instagram', 'TikTok', 'YouTube', 'Spotify', 'Apple Music',
                        'SoundCloud', 'Twitch', 'Discord', 'Twitter', 'Facebook',
                        'LinkedIn', 'Pinterest', 'Reddit', 'Gaming platforms'
                      ].map((platform) => (
                        <div key={platform} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={platform}
                            checked={formData.audiencePlatforms.includes(platform)}
                            onCheckedChange={() => toggleArrayValue('audiencePlatforms', platform)}
                          />
                          <Label htmlFor={platform} className="text-sm cursor-pointer">{platform}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="currentFollowing">Current Following Size</Label>
                    <Select value={formData.currentFollowing} onValueChange={(value) => updateFormData('currentFollowing', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="What's your current reach?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-100">0-100 followers</SelectItem>
                        <SelectItem value="100-1k">100-1K followers</SelectItem>
                        <SelectItem value="1k-10k">1K-10K followers</SelectItem>
                        <SelectItem value="10k-100k">10K-100K followers</SelectItem>
                        <SelectItem value="100k-1m">100K-1M followers</SelectItem>
                        <SelectItem value="1m+">1M+ followers</SelectItem>
                        <SelectItem value="starting-fresh">Starting fresh</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Primary Goals (Select all that apply)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Build brand awareness', 'Grow social media following', 'Launch new music/content',
                        'Increase streaming numbers', 'Get more gigs/opportunities', 'Merchandise sales',
                        'Build fanbase community', 'Media coverage', 'Industry recognition',
                        'Monetize content', 'Establish credibility', 'Creative expression'
                      ].map((goal) => (
                        <div key={goal} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={goal}
                            checked={formData.goals.includes(goal)}
                            onCheckedChange={() => toggleArrayValue('goals', goal)}
                          />
                          <Label htmlFor={goal} className="text-sm cursor-pointer">{goal}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Success Metrics (How will you measure success?)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Follower growth', 'Engagement rate', 'Stream/play counts', 'Sales numbers',
                        'Booking inquiries', 'Media mentions', 'Brand partnerships',
                        'Community growth', 'Creative satisfaction', 'Industry connections'
                      ].map((metric) => (
                        <div key={metric} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={metric}
                            checked={formData.successMetrics.includes(metric)}
                            onCheckedChange={() => toggleArrayValue('successMetrics', metric)}
                          />
                          <Label htmlFor={metric} className="text-sm cursor-pointer">{metric}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Services Needed */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <Label>Services You're Interested In (Select all that apply)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Brand identity/logo design', 'Website development', 'Social media graphics',
                        'Album/single artwork', 'Merchandise design', 'Video production',
                        'Sound design/audio', 'Interactive experiences', 'Gaming content',
                        'Streaming overlays', 'Photography', 'Content strategy',
                        'Social media management', 'Digital marketing'
                      ].map((service) => (
                        <div key={service} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={service}
                            checked={formData.servicesNeeded.includes(service)}
                            onCheckedChange={() => toggleArrayValue('servicesNeeded', service)}
                          />
                          <Label htmlFor={service} className="text-sm cursor-pointer">{service}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="priorityServices">Most Important Service (Top Priority)</Label>
                    <Select value={formData.priorityServices} onValueChange={(value) => updateFormData('priorityServices', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="What do you need most urgently?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="brand-identity">Brand identity/logo design</SelectItem>
                        <SelectItem value="website">Website development</SelectItem>
                        <SelectItem value="social-graphics">Social media graphics</SelectItem>
                        <SelectItem value="music-artwork">Album/single artwork</SelectItem>
                        <SelectItem value="merchandise">Merchandise design</SelectItem>
                        <SelectItem value="video">Video production</SelectItem>
                        <SelectItem value="audio">Sound design/audio</SelectItem>
                        <SelectItem value="interactive">Interactive experiences</SelectItem>
                        <SelectItem value="content-strategy">Content strategy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Content Needs (Select all that apply)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Social media templates', 'Story/post graphics', 'Cover art',
                        'Promotional videos', 'Lyric videos', 'Live performance visuals',
                        'Podcast graphics', 'YouTube thumbnails', 'Streaming assets',
                        'Press kit materials', 'Business cards', 'Posters/flyers'
                      ].map((content) => (
                        <div key={content} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={content}
                            checked={formData.contentNeeds.includes(content)}
                            onCheckedChange={() => toggleArrayValue('contentNeeds', content)}
                          />
                          <Label htmlFor={content} className="text-sm cursor-pointer">{content}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="timelineUrgency">Timeline Urgency</Label>
                      <Select value={formData.timelineUrgency} onValueChange={(value) => updateFormData('timelineUrgency', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="How urgent is this project?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="asap">ASAP (Rush job)</SelectItem>
                          <SelectItem value="within-week">Within 1 week</SelectItem>
                          <SelectItem value="within-month">Within 1 month</SelectItem>
                          <SelectItem value="within-quarter">Within 3 months</SelectItem>
                          <SelectItem value="flexible">Flexible timeline</SelectItem>
                          <SelectItem value="planning">Just planning ahead</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="launchDate">Specific Launch Date (if any)</Label>
                      <Input
                        id="launchDate"
                        type="date"
                        value={formData.launchDate}
                        onChange={(e) => updateFormData('launchDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Creative Requirements */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="visualStyle">Preferred Visual Style</Label>
                    <Select value={formData.visualStyle} onValueChange={(value) => updateFormData('visualStyle', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="What visual style resonates with you?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimalist-clean">Minimalist & Clean</SelectItem>
                        <SelectItem value="bold-colorful">Bold & Colorful</SelectItem>
                        <SelectItem value="dark-edgy">Dark & Edgy</SelectItem>
                        <SelectItem value="retro-vintage">Retro/Vintage</SelectItem>
                        <SelectItem value="futuristic-cyber">Futuristic/Cyberpunk</SelectItem>
                        <SelectItem value="organic-natural">Organic/Natural</SelectItem>
                        <SelectItem value="luxury-premium">Luxury/Premium</SelectItem>
                        <SelectItem value="street-urban">Street/Urban</SelectItem>
                        <SelectItem value="artistic-abstract">Artistic/Abstract</SelectItem>
                        <SelectItem value="playful-fun">Playful & Fun</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Audio Needs (If applicable)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Original music composition', 'Sound effects', 'Audio logos/jingles',
                        'Podcast intro/outro', 'Background music', 'Vocal processing',
                        'Mixing/mastering', 'Audio branding', 'Soundscape design',
                        'Gaming audio', 'Streaming audio setup'
                      ].map((audio) => (
                        <div key={audio} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={audio}
                            checked={formData.audioNeeds.includes(audio)}
                            onCheckedChange={() => toggleArrayValue('audioNeeds', audio)}
                          />
                          <Label htmlFor={audio} className="text-sm cursor-pointer">{audio}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Interactive Features (If applicable)</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Website animations', '3D elements', 'Interactive music players',
                        'AR/VR experiences', 'Gaming integrations', 'Live streaming overlays',
                        'Social media integrations', 'E-commerce functionality',
                        'Fan engagement tools', 'Mobile app features'
                      ].map((feature) => (
                        <div key={feature} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={feature}
                            checked={formData.interactiveFeatures.includes(feature)}
                            onCheckedChange={() => toggleArrayValue('interactiveFeatures', feature)}
                          />
                          <Label htmlFor={feature} className="text-sm cursor-pointer">{feature}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Platform Requirements</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Mobile-responsive design', 'Desktop optimization', 'Social media formats',
                        'Print materials', 'Streaming platforms', 'Gaming platforms',
                        'E-commerce integration', 'CMS compatibility', 'SEO optimization',
                        'Analytics integration'
                      ].map((platform) => (
                        <div key={platform} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={platform}
                            checked={formData.platformRequirements.includes(platform)}
                            onCheckedChange={() => toggleArrayValue('platformRequirements', platform)}
                          />
                          <Label htmlFor={platform} className="text-sm cursor-pointer">{platform}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="technicalSpecs">Special Technical Requirements</Label>
                    <Textarea
                      id="technicalSpecs"
                      value={formData.technicalSpecs}
                      onChange={(e) => updateFormData('technicalSpecs', e.target.value)}
                      placeholder="Any specific technical requirements, file formats, dimensions, or special considerations?"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 6: Budget & Timeline */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <Label>Project Budget Range</Label>
                    <div className="px-3 pt-4 pb-2">
                      <Slider
                        value={formData.budget}
                        onValueChange={(value) => updateFormData('budget', value)}
                        max={50000}
                        min={500}
                        step={500}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-2">
                        <span>$500</span>
                        <span className="font-medium text-purple-800 dark:text-purple-300">
                          ${formData.budget[0].toLocaleString()}
                        </span>
                        <span>$50,000+</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      This helps us recommend the right package and services for your needs.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="timeline">Preferred Timeline</Label>
                    <Select value={formData.timeline} onValueChange={(value) => updateFormData('timeline', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="What's your ideal project timeline?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-week">1 week</SelectItem>
                        <SelectItem value="2-4-weeks">2-4 weeks</SelectItem>
                        <SelectItem value="1-2-months">1-2 months</SelectItem>
                        <SelectItem value="3-6-months">3-6 months</SelectItem>
                        <SelectItem value="6-months-plus">6+ months</SelectItem>
                        <SelectItem value="ongoing">Ongoing partnership</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Key Deliverables Expected</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Brand guidelines', 'Logo files', 'Website', 'Social media assets',
                        'Marketing materials', 'Audio files', 'Video content', 'Print materials',
                        'Digital templates', 'Style guide', 'Asset library', 'Training/handoff'
                      ].map((deliverable) => (
                        <div key={deliverable} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={deliverable}
                            checked={formData.deliverables.includes(deliverable)}
                            onCheckedChange={() => toggleArrayValue('deliverables', deliverable)}
                          />
                          <Label htmlFor={deliverable} className="text-sm cursor-pointer">{deliverable}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Ongoing Support Needs</Label>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {[
                        'Social media management', 'Content creation', 'Website updates',
                        'Graphic design on-demand', 'Marketing campaigns', 'Performance tracking',
                        'Creative consulting', 'Brand evolution', 'Technical support',
                        'Community management'
                      ].map((support) => (
                        <div key={support} className="flex items-center space-x-2 p-3 glass-subtle rounded-lg hover:glass-white transition-all duration-300">
                          <Checkbox
                            id={support}
                            checked={formData.ongoingNeeds.includes(support)}
                            onCheckedChange={() => toggleArrayValue('ongoingNeeds', support)}
                          />
                          <Label htmlFor={support} className="text-sm cursor-pointer">{support}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="workStyle">Preferred Working Style</Label>
                    <Select value={formData.workStyle} onValueChange={(value) => updateFormData('workStyle', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="How do you like to work with creative teams?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hands-on">Hands-on collaboration</SelectItem>
                        <SelectItem value="guided">Guided with regular check-ins</SelectItem>
                        <SelectItem value="autonomous">Give creative freedom, see final result</SelectItem>
                        <SelectItem value="mixed">Mix of collaboration and autonomy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {stepErrors[currentStep] && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-md p-4 animate-in slide-in-from-top-2 duration-300">
                  <p className="text-red-600 dark:text-red-400 flex items-center">
                    <span className="mr-2">⚠️</span>
                    {stepErrors[currentStep]}
                  </p>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-8 border-t border-border">
                {currentStep === 0 ? (
                  <Button
                    variant="outline"
                    onClick={handleExitAssessment}
                    className="hover:scale-105 transition-all duration-300"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Exit Assessment
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    className="hover:scale-105 transition-all duration-300"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                )}

                {currentStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="premium-button glass-accent-purple hover:scale-105 transition-all duration-300"
                  >
                    {isSubmitting ? 'Submitting...' : 'Complete Assessment'}
                    <CheckCircle className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    className="premium-button glass-accent-blue hover:scale-105 transition-all duration-300"
                  >
                    Next Step
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </WhiteGlassCard>
        </div>
      </div>
    </div>
  );
}
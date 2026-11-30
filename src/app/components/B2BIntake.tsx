import { useState, useRef, useEffect } from "react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { NativeSelect, NativeSelectItem } from "./ui/native-select";
import { Checkbox } from "./ui/checkbox";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Progress } from "./ui/progress";
import { Slider } from "./ui/slider";
import { ArrowLeft, ArrowRight, CheckCircle, Building2, Target, Palette, Zap, X, AlertCircle, Save, Trash2 } from "lucide-react";
import { FormInputProtector } from './FormInputProtector';
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

interface B2BIntakeProps extends SiteNavigationProps {
  onClose: () => void;
  user?: any; // User object from authentication
}

interface FormData {
  // Business Fundamentals
  companyName: string;
  industry: string;
  companySize: string;
  yearsFounded: string;
  website: string;
  primaryContact: string;
  email: string;
  phone: string;
  businessGoals: string[];
  
  // Brand Identity
  currentBrandStatus: string;
  brandChallenges: string[];
  brandPersonality: string[];
  brandValues: string;
  competitorAnalysis: string;
  brandVision: string;
  
  // Target Market
  targetAudience: string;
  audienceDemographics: string[];
  customerPainPoints: string;
  marketingChannels: string[];
  customerJourney: string;
  
  // Service Portfolio
  primaryServices: string[];
  serviceDescriptions: string;
  uniqueValueProp: string;
  pricingModel: string;
  competitiveAdvantages: string;
  
  // Marketing Objectives
  marketingGoals: string[];
  currentMarketing: string[];
  marketingChallenges: string;
  successMetrics: string[];
  marketingBudget: number[];
  
  // Technical Requirements
  websiteNeeds: string[];
  technicalIntegrations: string[];
  platformPreferences: string[];
  contentManagement: string;
  ecommerceNeeds: string;
  
  // Investment & Timeline
  projectBudget: number[];
  timeline: string;
  deliverables: string[];
  ongoingNeeds: string[];
  decisionMakers: string;
}

interface Question {
  id: string;
  label: string;
  type: 'text' | 'email' | 'select' | 'multiselect' | 'radio' | 'checkbox' | 'textarea' | 'slider';
  field: keyof FormData;
  required?: boolean;
  placeholder?: string;
  options?: string[] | { value: string; label: string; desc?: string }[];
  validation?: (value: any) => string | null;
}

// Progressive question sets for each step
const questionSets: { [key: number]: Question[] } = {
  0: [ // Business Fundamentals
    {
      id: 'companyName',
      label: 'What is your company name?',
      type: 'text',
      field: 'companyName',
      required: true,
      placeholder: 'Enter your company name',
    },
    {
      id: 'industry',
      label: 'What industry are you in?',
      type: 'select',
      field: 'industry',
      required: true,
      options: [
        { value: 'lifestyle-apps', label: 'Lifestyle & Consumer Apps' },
        { value: 'social-networking', label: 'Social & Networking Apps' },
        { value: 'health-fitness', label: 'Health & Fitness' },
        { value: 'entertainment', label: 'Entertainment & Media' },
        { value: 'productivity', label: 'Productivity & Tools' },
        { value: 'ecommerce', label: 'E-commerce & Shopping' },
        { value: 'fintech', label: 'Fintech & Payments' },
        { value: 'saas-tools', label: 'SaaS & Platform Tools' },
        { value: 'education', label: 'Education & Learning' },
        { value: 'other', label: 'Other' }
      ]
    },
    {
      id: 'primaryContact',
      label: 'What is your name?',
      type: 'text',
      field: 'primaryContact',
      required: true,
      placeholder: 'Enter your full name',
    },
    {
      id: 'email',
      label: 'What is your email address?',
      type: 'email',
      field: 'email',
      required: true,
      placeholder: 'your@email.com',
      validation: (value) => {
        if (!value) return null;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) ? null : 'Please enter a valid email address';
      }
    },
    {
      id: 'phone',
      label: 'What is your phone number?',
      type: 'text',
      field: 'phone',
      required: true,
      placeholder: '(555) 123-4567',
    },
    {
      id: 'website',
      label: 'What is your company website?',
      type: 'text',
      field: 'website',
      placeholder: 'https://yourcompany.com or type "none" if you don\'t have one',
    },
    {
      id: 'companySize',
      label: 'How large is your company?',
      type: 'select',
      field: 'companySize',
      options: [
        { value: 'startup', label: 'Startup (1-10 employees)' },
        { value: 'small', label: 'Small Business (11-50 employees)' },
        { value: 'medium', label: 'Medium Business (51-200 employees)' },
        { value: 'large', label: 'Large Enterprise (201+ employees)' }
      ]
    },
    {
      id: 'yearsFounded',
      label: 'How long has your company been in business?',
      type: 'select',
      field: 'yearsFounded',
      options: [
        { value: 'new', label: 'Less than 1 year' },
        { value: 'early', label: '1-3 years' },
        { value: 'established', label: '4-10 years' },
        { value: 'mature', label: '11+ years' }
      ]
    },
    {
      id: 'businessGoals',
      label: 'What are your primary business goals? (Select all that apply)',
      type: 'checkbox',
      field: 'businessGoals',
      options: [
        'Increase brand awareness',
        'Generate more leads',
        'Improve customer retention',
        'Launch new products/services',
        'Enter new markets',
        'Differentiate from competitors',
        'Establish thought leadership',
        'Increase revenue'
      ]
    }
  ],
  1: [ // Brand Identity
    {
      id: 'currentBrandStatus',
      label: 'What is your current brand status?',
      type: 'radio',
      field: 'currentBrandStatus',
      required: true,
      options: [
        { value: 'none', label: 'No formal brand identity', desc: 'Starting from scratch' },
        { value: 'basic', label: 'Basic logo and colors', desc: 'Some brand elements exist' },
        { value: 'developed', label: 'Developed brand identity', desc: 'Comprehensive brand system' },
        { value: 'mature', label: 'Mature brand with guidelines', desc: 'Full brand standards' }
      ]
    },
    {
      id: 'brandChallenges',
      label: 'What are your main brand challenges? (Select all that apply)',
      type: 'checkbox',
      field: 'brandChallenges',
      options: [
        'Lack of brand recognition',
        'Inconsistent messaging',
        'Outdated visual identity',
        'Poor differentiation',
        'Limited brand guidelines',
        'Unclear brand positioning'
      ]
    },
    {
      id: 'brandValues',
      label: 'Describe your core brand values and what your company stands for',
      type: 'textarea',
      field: 'brandValues',
      placeholder: 'Describe your company values, mission, and what makes you unique...'
    }
  ],
  2: [ // Target Market
    {
      id: 'targetAudience',
      label: 'Who is your primary target audience?',
      type: 'textarea',
      field: 'targetAudience',
      required: true,
      placeholder: 'Describe your ideal customers, their roles, company types, etc.'
    },
    {
      id: 'audienceDemographics',
      label: 'What are your audience demographics? (Select all that apply)',
      type: 'checkbox',
      field: 'audienceDemographics',
      options: [
        'C-Suite Executives',
        'Operations Managers',
        'Engineering Leaders',
        'Procurement Teams',
        'IT Decision Makers',
        'Finance Directors',
        'Small Business Owners',
        'Enterprise Corporations'
      ]
    },
    {
      id: 'customerPainPoints',
      label: 'What are your customers\' biggest pain points?',
      type: 'textarea',
      field: 'customerPainPoints',
      placeholder: 'Describe the problems your customers face that you help solve...'
    }
  ],
  3: [ // Service Portfolio
    {
      id: 'primaryServices',
      label: 'What are your primary services or products? (Select all that apply)',
      type: 'checkbox',
      field: 'primaryServices',
      required: true,
      options: [
        'App Design & Development',
        'Product Strategy & UX',
        'Brand & Visual Identity',
        'Growth & Launch Systems',
        'Product Website',
        'MVP Development',
        'Full Product Build',
        'Ongoing Product Support'
      ]
    },
    {
      id: 'uniqueValueProp',
      label: 'What is your unique value proposition?',
      type: 'textarea',
      field: 'uniqueValueProp',
      required: true,
      placeholder: 'What makes you different from competitors? Why should customers choose you?'
    },
    {
      id: 'projectBudget',
      label: 'What is your estimated project budget?',
      type: 'slider',
      field: 'projectBudget',
      required: true,
      options: [
        { value: '2500', label: '$2,500 - Getting Started' },
        { value: '5000', label: '$5,000 - Small Project' },
        { value: '10000', label: '$10,000 - Medium Project' },
        { value: '25000', label: '$25,000 - Comprehensive Project' },
        { value: '50000', label: '$50,000 - Large Initiative' },
        { value: '100000', label: '$100,000+ - Enterprise Solution' }
      ]
    },
    {
      id: 'marketingBudget',
      label: 'What is your annual marketing budget?',
      type: 'slider',
      field: 'marketingBudget',
      required: true,
      options: [
        { value: '10000', label: '$10,000 - Startup/Small' },
        { value: '25000', label: '$25,000 - Growing Business' },
        { value: '50000', label: '$50,000 - Established' },
        { value: '100000', label: '$100,000 - Mid-Market' },
        { value: '250000', label: '$250,000 - Large Company' },
        { value: '500000', label: '$500,000+ - Enterprise' }
      ]
    },
    {
      id: 'timeline',
      label: 'What is your desired timeline for this project?',
      type: 'select',
      field: 'timeline',
      required: true,
      options: [
        { value: 'urgent', label: 'ASAP - Within 2 weeks' },
        { value: 'fast', label: 'Fast Track - 1 month' },
        { value: 'normal', label: 'Standard - 2-3 months' },
        { value: 'flexible', label: 'Flexible - 3-6 months' },
        { value: 'planning', label: 'Planning Phase - 6+ months' }
      ]
    }
  ]
};

const initialFormData: FormData = {
  companyName: "",
  industry: "",
  companySize: "",
  yearsFounded: "",
  website: "",
  primaryContact: "",
  email: "",
  phone: "",
  businessGoals: [],
  currentBrandStatus: "",
  brandChallenges: [],
  brandPersonality: [],
  brandValues: "",
  competitorAnalysis: "",
  brandVision: "",
  targetAudience: "",
  audienceDemographics: [],
  customerPainPoints: "",
  marketingChannels: [],
  customerJourney: "",
  primaryServices: [],
  serviceDescriptions: "",
  uniqueValueProp: "",
  pricingModel: "",
  competitiveAdvantages: "",
  marketingGoals: [],
  currentMarketing: [],
  marketingChallenges: "",
  successMetrics: [],
  marketingBudget: [50000],
  websiteNeeds: [],
  technicalIntegrations: [],
  platformPreferences: [],
  contentManagement: "",
  ecommerceNeeds: "",
  projectBudget: [5000],
  timeline: "",
  deliverables: [],
  ongoingNeeds: [],
  decisionMakers: ""
};

export function B2BIntake({ onClose, user, ...navProps }: B2BIntakeProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showValidation, setShowValidation] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);

  // Get current questions for the step
  const currentQuestions = questionSets[currentStep] || [];
  const totalQuestions = currentQuestions.length;
  
  // Calculate which questions to show (progressive reveal)
  const getVisibleQuestions = () => {
    return currentQuestions.slice(0, Math.min(currentQuestionIndex + 1, currentQuestions.length));
  };

  // Get storage key for this user's form data
  const getStorageKey = () => {
    const userId = user?.id || 'anonymous';
    return `b2b_intake_progress_${userId}`;
  };

  // Save current state to localStorage
  const saveProgress = (data: FormData, step: number, questionIndex: number) => {
    try {
      const progressData = {
        formData: data,
        currentStep: step,
        currentQuestionIndex: questionIndex,
        lastSaved: new Date().toISOString(),
        userId: user?.id || null,
        userEmail: user?.email || data.email
      };
      localStorage.setItem(getStorageKey(), JSON.stringify(progressData));
      setHasSavedProgress(true);
      console.log('Progress saved to localStorage');
    } catch (error) {
      console.warn('Failed to save progress to localStorage:', error);
    }
  };

  // Load saved progress from localStorage
  const loadProgress = () => {
    try {
      const savedData = localStorage.getItem(getStorageKey());
      if (savedData) {
        const parsed = JSON.parse(savedData);
        console.log('Loading saved progress:', parsed);
        
        const loadedFormData = parsed.formData || initialFormData;
        const loadedStep = parsed.currentStep || 0;
        let loadedQuestionIndex = parsed.currentQuestionIndex || 0;
        
        // FIX: When loading, ensure we show all answered questions, not just up to saved index
        // Count how many questions in the current step are already answered
        const stepQuestions = questionSets[loadedStep] || [];
        let lastAnsweredIndex = -1;
        for (let i = 0; i < stepQuestions.length; i++) {
          const question = stepQuestions[i];
          const value = loadedFormData[question.field];
          const isAnswered = Array.isArray(value) ? value.length > 0 : (value !== "" && value !== null && value !== undefined);
          if (isAnswered) {
            lastAnsweredIndex = i;
          }
        }
        
        // Show up to the last answered question (or at least the saved index)
        loadedQuestionIndex = Math.max(loadedQuestionIndex, lastAnsweredIndex);
        
        setFormData(loadedFormData);
        setCurrentStep(loadedStep);
        setCurrentQuestionIndex(loadedQuestionIndex);
        
        console.log(`Progress loaded: step ${loadedStep}, showing questions up to index ${loadedQuestionIndex}`);
        
        return true;
      }
    } catch (error) {
      console.warn('Failed to load progress from localStorage:', error);
    }
    return false;
  };

  // Clear saved progress
  const clearProgress = () => {
    try {
      localStorage.removeItem(getStorageKey());
      setHasSavedProgress(false);
      console.log('Progress cleared');
    } catch (error) {
      console.warn('Failed to clear progress:', error);
    }
  };

  // Load progress on mount
  useEffect(() => {
    const hasProgress = loadProgress();
    setIsLoaded(true);
    setHasSavedProgress(hasProgress);
    
    if (hasProgress) {
      console.log('Progress restored from previous session');
    }
  }, [user?.id]);

  // Check if a question is answered
  const isQuestionAnswered = (question: Question) => {
    const value = formData[question.field];
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== "" && value !== null && value !== undefined;
  };

  // Check if a question has started being answered (for immediate progression)
  const hasQuestionStarted = (question: Question) => {
    const value = formData[question.field];
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== "" && value !== null && value !== undefined;
  };

  // Auto-advance to next question when current is answered - using useRef to prevent infinite loops
  const previousAnsweredState = useRef<boolean[]>([]);
  
  useEffect(() => {
    if (currentQuestionIndex >= currentQuestions.length - 1) return;
    
    const currentQuestion = currentQuestions[currentQuestionIndex];
    
    // For checkbox questions (like primaryServices), advance immediately when user selects first option
    // For other questions, wait for complete answer
    const shouldAdvance = currentQuestion.type === 'checkbox' 
      ? hasQuestionStarted(currentQuestion)
      : isQuestionAnswered(currentQuestion);
    
    // Only advance if this question just became answered (wasn't answered before)
    const wasAnsweredBefore = previousAnsweredState.current[currentQuestionIndex] || false;
    
    if (shouldAdvance && !wasAnsweredBefore) {
      const delay = currentQuestion.type === 'checkbox' ? 300 : 800; // Faster for checkboxes
      const timer = setTimeout(() => {
        setCurrentQuestionIndex(prev => prev + 1);
      }, delay);
      
      // Update the answered state tracker
      previousAnsweredState.current[currentQuestionIndex] = true;
      
      return () => clearTimeout(timer);
    }
    
    // Update tracked state
    previousAnsweredState.current[currentQuestionIndex] = shouldAdvance;
  }, [formData, currentQuestionIndex, currentQuestions.length]);

  // Reset answered state tracker when step changes
  useEffect(() => {
    previousAnsweredState.current = [];
    setShowValidation(false); // Clear validation when changing steps
    setErrors({});
  }, [currentStep]);

  const steps = [
    { title: "Business Fundamentals", icon: Building2, description: "Tell us about your company" },
    { title: "Brand Identity", icon: Palette, description: "Current brand status and vision" },
    { title: "Target Market", icon: Target, description: "Who are your ideal customers?" },
    { title: "Service Portfolio", icon: Zap, description: "What services do you offer?" }
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  const updateFormData = (field: keyof FormData, value: any) => {
    console.log(`Updating ${field} with:`, value);
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    
    // Save progress after each update
    saveProgress(newFormData, currentStep, currentQuestionIndex);
    
    // Clear error when user starts typing/selecting (only if validation is active)
    if (showValidation && errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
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

  const validateCurrentStep = (validateAll = false) => {
    const newErrors: {[key: string]: string} = {};
    // For final submission, validate all questions in step; otherwise just visible ones
    const questionsToValidate = validateAll ? currentQuestions : currentQuestions; // Always validate ALL questions in the step
    
    questionsToValidate.forEach(question => {
      if (question.required && !isQuestionAnswered(question)) {
        newErrors[question.field] = `${question.label.replace('?', '')} is required`;
      }
      
      if (question.validation) {
        const value = formData[question.field];
        const validationError = question.validation(value);
        if (validationError) {
          newErrors[question.field] = validationError;
        }
      }
    });
    
    const hasErrors = Object.keys(newErrors).length > 0;
    
    // Always update errors and show validation when this function is called
    setErrors(newErrors);
    setShowValidation(true);
    
    return !hasErrors;
  };

  const handleNext = () => {
    // Validate ALL questions in the current step before allowing navigation
    if (!validateCurrentStep(true)) {
      // Show all questions when there are errors so user can see what's missing
      setCurrentQuestionIndex(currentQuestions.length - 1);
      return;
    }
    
    if (currentStep < steps.length - 1) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      setCurrentQuestionIndex(0);
      setShowValidation(false);
      
      // Save progress when moving to next step
      saveProgress(formData, newStep, 0);
    }
  };

  // Handle step navigation click
  const handleStepClick = (stepIndex: number) => {
    // Can only navigate to current step, previous steps, or next step if current is valid
    if (stepIndex === currentStep) {
      return; // Already on this step
    }
    
    if (stepIndex < currentStep) {
      // Allow navigation to previous steps
      setCurrentStep(stepIndex);
      setCurrentQuestionIndex(0);
      setShowValidation(false);
      saveProgress(formData, stepIndex, 0);
    } else if (stepIndex === currentStep + 1) {
      // Trying to go to next step - validate current step first
      handleNext();
    }
    // Don't allow jumping ahead more than 1 step
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      setCurrentQuestionIndex(0);
      setShowValidation(false);
      
      // Save progress when moving to previous step
      saveProgress(formData, newStep, 0);
    }
  };

  // Handle Enter key in text inputs on first step
  const handleEnterKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentStep === 0) {
      e.preventDefault();
      // Move to next question if not at the end
      if (currentQuestionIndex < currentQuestions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        saveProgress(formData, currentStep, currentQuestionIndex + 1);
      }
    }
  };

  const handleSubmit = async () => {
    // For final submission, validate ALL questions in the current step
    if (!validateCurrentStep(true)) {
      console.log('Final validation failed - showing all questions with errors');
      // Show all questions when there are validation errors
      setCurrentQuestionIndex(currentQuestions.length - 1);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Validate required fields
      if (!formData.primaryContact || !formData.email || !formData.companyName) {
        alert('Please fill in all required fields: Company Name, Primary Contact, and Email Address.');
        setIsSubmitting(false);
        return;
      }

      // Generate submission ID and timestamp
      const submissionId = `b2b_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
        const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/submit-b2b-form`;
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
            // Clear saved progress on successful submission
            clearProgress();
            setIsSubmitted(true);
            return;
          }
        }
      } catch (serverError) {
        console.warn('Server submission failed, using local storage fallback:', serverError);
      }

      // Fallback to localStorage if server fails
      try {
        localStorage.setItem(`b2b_submission_${submissionId}`, JSON.stringify(submissionData));
        const existingSubmissions = JSON.parse(localStorage.getItem('b2b_submissions') || '[]');
        existingSubmissions.push(submissionData);
        localStorage.setItem('b2b_submissions', JSON.stringify(existingSubmissions));
        
        console.log('Form submitted successfully (local storage):', submissionData);
        // Clear saved progress on successful submission
        clearProgress();
        setIsSubmitted(true);
      } catch (localError) {
        console.error('Local storage fallback also failed:', localError);
        alert('Unable to save form data. Please contact us directly at strategy@studiostills.io');
      }
      
    } catch (error) {
      console.error('Error processing form submission:', error);
      alert('There was an error processing your submission. Please contact us directly at strategy@studiostills.io');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderQuestion = (question: Question) => {
    const hasError = showValidation && errors[question.field];
    const isRequired = question.required;
    
    return (
      <div key={question.id} className="space-y-3 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <Label className={`text-base ${isRequired ? 'after:content-["*"] after:text-red-500 after:ml-1' : ''}`}>
            {question.label}
          </Label>
          {hasError && (
            <div className="flex items-center space-x-1 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>Required</span>
            </div>
          )}
        </div>
        
        {hasError && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-md p-3 animate-in slide-in-from-top-2 duration-300">
            <p className="text-red-600 dark:text-red-400 text-sm">{hasError}</p>
          </div>
        )}

        {question.type === 'text' && (
          <input
            type="text"
            value={formData[question.field] as string}
            onChange={(e) => updateFormData(question.field, e.target.value)}
            onKeyDown={handleEnterKey}
            placeholder={question.placeholder}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        )}

        {question.type === 'email' && (
          <input
            type="email"
            value={formData[question.field] as string}
            onChange={(e) => updateFormData(question.field, e.target.value)}
            onKeyDown={handleEnterKey}
            placeholder={question.placeholder}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        )}

        {question.type === 'select' && (
          <NativeSelect
            value={formData[question.field] as string}
            onChange={(e) => updateFormData(question.field, e.target.value)}
            className="w-full"
          >
            <NativeSelectItem value="" disabled>Select an option</NativeSelectItem>
            {question.options?.map((opt: any) => (
              <NativeSelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </NativeSelectItem>
            ))}
          </NativeSelect>
        )}

        {question.type === 'radio' && (
          <RadioGroup
            value={formData[question.field] as string}
            onValueChange={(value) => updateFormData(question.field, value)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {question.options?.map((opt: any) => (
              <div key={opt.value} className="flex items-start space-x-2 border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                <RadioGroupItem value={opt.value} id={`${question.id}-${opt.value}`} />
                <Label htmlFor={`${question.id}-${opt.value}`} className="cursor-pointer">
                  <div className="font-medium">{opt.label}</div>
                  {opt.desc && <div className="text-sm text-muted-foreground mt-1">{opt.desc}</div>}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {question.type === 'checkbox' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {question.options?.map((opt: any) => {
              const label = typeof opt === 'string' ? opt : opt.label;
              const value = typeof opt === 'string' ? opt : opt.value;
              const isSelected = (formData[question.field] as string[]).includes(value);
              
              return (
                <div 
                  key={value} 
                  className={`flex items-start space-x-2 border rounded-lg p-3 cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                  onClick={() => toggleArrayValue(question.field, value)}
                >
                  <Checkbox 
                    checked={isSelected}
                    onCheckedChange={() => toggleArrayValue(question.field, value)}
                    id={`${question.id}-${value}`}
                  />
                  <Label htmlFor={`${question.id}-${value}`} className="cursor-pointer font-normal">
                    {label}
                  </Label>
                </div>
              );
            })}
          </div>
        )}

        {question.type === 'textarea' && (
          <textarea
            value={formData[question.field] as string}
            onChange={(e) => updateFormData(question.field, e.target.value)}
            placeholder={question.placeholder}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
        )}

        {question.type === 'slider' && (
          <div className="space-y-6 pt-6 px-2">
            <Slider
              value={formData[question.field] as number[]}
              onValueChange={(val) => updateFormData(question.field, val)}
              max={100000}
              step={5000}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              {question.options?.map((opt: any, i) => (
                <div key={i} className="text-center w-16">
                  {i === 0 || i === (question.options?.length || 0) - 1 ? opt.label.split(' - ')[0] : ''}
                </div>
              ))}
            </div>
            <div className="text-center font-bold text-lg text-primary">
              ${(formData[question.field] as number[])[0]?.toLocaleString()}+
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
      {/* Full Navigation */}
      <SiteNavigation user={user} {...navProps} />

      {/* Main Content - Added padding-top for fixed nav */}
      <div className="pt-24 pb-12 container mx-auto px-6 max-w-4xl">
        {isSubmitted ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-3xl font-bold">Assessment Received!</h2>
            <p className="text-xl text-muted-foreground max-w-lg">
              Thank you for sharing your vision. We've received your information and are analyzing your needs.
            </p>
            <div className="p-6 bg-muted/30 rounded-lg max-w-md w-full border border-border">
              <h3 className="font-semibold mb-2">Next Steps:</h3>
              <ul className="text-left space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs mt-0.5">1</span>
                  We'll review your assessment within 24 business hours.
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs mt-0.5">2</span>
                  You'll receive a personalized email to schedule a strategy call.
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary/20 text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs mt-0.5">3</span>
                  We'll discuss a tailored roadmap for your product.
                </li>
              </ul>
            </div>
            <Button onClick={onClose} size="lg" className="mt-8">
              Return to Home
            </Button>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between text-sm mb-2 text-muted-foreground">
                <span>Step {currentStep + 1} of {steps.length}</span>
                <span>{Math.round(progress)}% Completed</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Steps Indicator */}
            <div className="grid grid-cols-4 gap-4 mb-12 hidden md:grid">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                
                return (
                  <div 
                    key={index}
                    onClick={() => handleStepClick(index)}
                    className={`flex flex-col items-center text-center p-4 rounded-lg border transition-all cursor-pointer ${
                      isActive 
                        ? 'border-primary bg-primary/5 shadow-md scale-105' 
                        : isCompleted
                          ? 'border-primary/30 bg-muted/20 opacity-80 hover:bg-muted/50'
                          : 'border-border opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${
                      isActive ? 'bg-primary text-white' : isCompleted ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                    }`}>
                      {isCompleted ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <div className="font-semibold text-sm">{step.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 hidden lg:block">{step.description}</div>
                  </div>
                );
              })}
            </div>

            {/* Mobile Step Title */}
            <div className="md:hidden mb-6 text-center">
              <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                {(() => {
                  const Icon = steps[currentStep].icon;
                  return <Icon className="w-5 h-5 text-primary" />;
                })()}
                {steps[currentStep].title}
              </h2>
              <p className="text-sm text-muted-foreground">{steps[currentStep].description}</p>
            </div>

            {/* Form Content */}
            <div className="glass-white p-6 md:p-8 rounded-xl shadow-lg border border-border/50 min-h-[400px] flex flex-col">
              <FormInputProtector />
              
              <div className="flex-grow space-y-8">
                {getVisibleQuestions().map((question) => renderQuestion(question))}
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-12 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className={currentStep === 0 ? "opacity-0 pointer-events-none" : ""}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                <div className="flex gap-3">
                  {hasSavedProgress && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearProgress}
                      className="text-muted-foreground text-xs"
                      title="Clear saved progress"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Clear
                    </Button>
                  )}
                  
                  {currentStep === steps.length - 1 ? (
                    <Button 
                      onClick={handleSubmit} 
                      disabled={isSubmitting}
                      className="bg-primary hover:bg-primary/90 text-white min-w-[120px]"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Submit Assessment
                          <CheckCircle className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleNext}
                      className="min-w-[100px]"
                    >
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

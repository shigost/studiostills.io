import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import { ArrowRight, Mail, Lock, User, Eye, EyeOff, X, Shield, CheckCircle, LogIn } from "lucide-react";
import { supabase } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { FormInputProtector } from './FormInputProtector';
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

interface LoginPageProps extends SiteNavigationProps {
  onClose: () => void;
  onAuthenticated: (user: any) => void;
}

interface AuthFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  company: string;
  acceptedTerms: boolean;
  acceptedPrivacy: boolean;
}

const initialFormData: AuthFormData = {
  email: "",
  password: "",
  confirmPassword: "",
  firstName: "",
  lastName: "",
  company: "",
  acceptedTerms: false,
  acceptedPrivacy: false
};

export function LoginPage({ onClose, onAuthenticated, user, ...navProps }: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState<AuthFormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateFormData = (field: keyof AuthFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validateForm = () => {
    // Basic validation for all cases
    if (!formData.email || !formData.password) {
      setError("Please fill in all required fields.");
      return false;
    }

    if (!formData.email.includes('@')) {
      setError("Please enter a valid email address.");
      return false;
    }

    // Password complexity validation - ONLY for signup, NOT for login
    if (!isLogin) {
      if (formData.password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return false;
      }

      if (!/[A-Z]/.test(formData.password)) {
        setError("Password must include at least one uppercase letter.");
        return false;
      }

      if (!/[a-z]/.test(formData.password)) {
        setError("Password must include at least one lowercase letter.");
        return false;
      }

      if (!/[0-9]/.test(formData.password)) {
        setError("Password must include at least one number.");
        return false;
      }

      if (!/[^A-Za-z0-9]/.test(formData.password)) {
        setError("Password must include at least one special character (!@#$%^&*).");
        return false;
      }
      if (!formData.firstName || !formData.lastName) {
        setError("Please enter your first and last name.");
        return false;
      }

      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        return false;
      }

      // Validate terms and privacy acceptance
      if (!formData.acceptedTerms) {
        setError("You must accept the Terms of Service to create an account.");
        return false;
      }

      if (!formData.acceptedPrivacy) {
        setError("You must accept the Privacy Policy to create an account.");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      if (isLogin) {
        console.log('Attempting to sign in user with email:', formData.email);
        
        // Sign in existing user
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) {
          console.error('Sign in error:', error);
          console.log('Sign in error details:', {
            message: error.message,
            status: error.status,
            email: formData.email
          });
          
          // Provide helpful guidance
          if (error.message.includes('Invalid login credentials')) {
            console.log('💡 TIP: If you haven\'t created an account yet, click "Create Account" below');
          }
          
          throw error;
        }

        console.log('Sign in successful:', data.user?.id);
        console.log('Session from signIn:', data.session?.access_token ? 'Token present' : 'No token');
        
        if (!data.session) {
          throw new Error('No session returned from sign in');
        }
        
        // Small delay to ensure session is persisted to localStorage
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Verify session is in localStorage
        const { data: { session: verifySession } } = await supabase.auth.getSession();
        console.log('Session verification after sign in:', verifySession ? 'Session confirmed' : 'No session');
        
        if (verifySession) {
          console.log('Session fully established, proceeding to dashboard');
          onAuthenticated(data.user);
        } else {
          throw new Error('Session not properly persisted. Please try again.');
        }
      } else {
        console.log('Attempting to create new account for email:', formData.email);
        
        // Create new account via server endpoint
        const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/signup`;
        console.log('Posting to server URL:', serverUrl);
        
        const requestBody = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          company: formData.company || '',
          acceptedTerms: formData.acceptedTerms,
          acceptedPrivacy: formData.acceptedPrivacy,
          termsAcceptedAt: new Date().toISOString(),
          privacyAcceptedAt: new Date().toISOString()
        };
        
        console.log('Request payload:', { ...requestBody, password: '[REDACTED]' });
        
        const response = await fetch(serverUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify(requestBody)
        });

        console.log('Server response status:', response.status);
        console.log('Server response ok:', response.ok);

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
            console.error('Server error response:', errorData);
          } catch (parseError) {
            console.error('Could not parse error response:', parseError);
            const responseText = await response.text();
            console.error('Raw error response:', responseText);
            throw new Error(`Server error (${response.status}): ${responseText || 'Unknown error'}`);
          }
          throw new Error(errorData.error || `Server error (${response.status})`);
        }

        const result = await response.json();
        console.log('Account creation successful:', result);
        
        if (result.success) {
          console.log('Now signing in the newly created user...');
          
          // Now sign in the newly created user
          const { data, error } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
          });

          if (error) {
            console.error('Post-creation sign in error:', error);
            throw error;
          }

          console.log('Post-creation sign in successful:', data.user?.id);
          
          if (!data.session) {
            throw new Error('No session returned from post-signup sign in');
          }
          
          // Small delay to ensure session is persisted
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Verify session
          const { data: { session: verifySession } } = await supabase.auth.getSession();
          console.log('Session verification after signup:', verifySession ? 'Session confirmed' : 'No session');
          
          if (verifySession) {
            console.log('Post-signup session fully established');
            onAuthenticated(data.user);
          } else {
            throw new Error('Session not properly persisted. Please try again.');
          }
        } else {
          throw new Error(result.error || 'Account creation failed');
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      
      let errorMessage = 'Authentication failed. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('Invalid login credentials')) {
          errorMessage = isLogin 
            ? 'Invalid email or password. If you don\'t have an account, click "Create Account" below.' 
            : 'Invalid email or password. Please check your credentials and try again.';
        } else if (error.message.includes('User already registered')) {
          errorMessage = 'An account with this email already exists. Please sign in instead.';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Please verify your email address before signing in.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      onClose();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto">
      {/* Full Navigation */}
      <SiteNavigation user={user} {...navProps} />

      {/* FormInputProtector - Protects form inputs from interactive effects */}
      <FormInputProtector />
      
      {/* Enhanced Background Effects - Match Site Branding */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1000ms' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-primary/2 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2000ms' }}></div>
        
        {/* Animated gradient lines */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
      </div>

      <div className="min-h-screen pt-24 pb-12 px-4 relative z-10 flex items-center justify-center">
        <div className="w-full max-w-md">
          {/* Header Card */}
          <Card className="mb-6 glass-white border border-border shadow-lg overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50"></div>
            
            <CardContent className="p-6 pt-8 text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="relative mr-3">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-md"></div>
                  <div className="relative w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border-2 border-primary/20">
                    <img src={studioStillsLogoFilled} alt="Studio Stills" className="h-8 w-auto" />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-medium">
                    Studio Stills
                  </h1>
                  <p className="text-sm text-muted-foreground">Client Portal</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Auth Form Card */}
          <Card className="glass-white border border-border shadow-xl">
            <CardHeader className="text-center pb-6 space-y-4">
              <div className="relative mx-auto mb-2">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                <div className="relative w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                  <LogIn className="h-8 w-8 text-primary-foreground" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-medium">
                  {isLogin ? 'Welcome Back' : 'Create Your Account'}
                </h2>
                <CardDescription className="mt-2 text-base">
                  {isLogin 
                    ? 'Sign in to access your business profile and dashboard' 
                    : 'Join Studio Stills to unlock personalized brand strategy insights'
                  }
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 px-8 pb-8">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="firstName"
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => updateFormData('firstName', e.target.value)}
                            className="pl-10 form-input-optimized"
                            placeholder="John"
                            required={!isLogin}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="lastName"
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => updateFormData('lastName', e.target.value)}
                            className="pl-10 form-input-optimized"
                            placeholder="Doe"
                            required={!isLogin}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="company"
                          type="text"
                          value={formData.company}
                          onChange={(e) => updateFormData('company', e.target.value)}
                          className="pl-10 form-input-optimized"
                          placeholder="Your Company"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className="pl-10 form-input-optimized"
                      placeholder="you@company.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      className="pl-10 pr-10"
                      placeholder={isLogin ? "Enter password" : "Min. 8 characters"}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                        className="pl-10 pr-10"
                        placeholder="Confirm password"
                        required={!isLogin}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 text-muted-foreground hover:text-foreground transition-colors"
                        tabIndex={-1}
                        aria-label="Toggle password visibility"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {!isLogin && (
                  <>
                    {/* Password Strength Indicator */}
                    <div className="bg-muted/50 rounded-lg p-4 space-y-3 border border-border">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-primary" />
                        <p className="text-sm font-medium">Password Requirements</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className={`text-xs flex items-center gap-2 transition-all duration-300 ${
                          formData.password.length >= 8 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-muted-foreground'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                            formData.password.length >= 8 
                              ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                              : 'bg-muted-foreground/30'
                          }`} />
                          8+ characters
                        </div>
                        <div className={`text-xs flex items-center gap-2 transition-all duration-300 ${
                          /[A-Z]/.test(formData.password) 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-muted-foreground'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                            /[A-Z]/.test(formData.password) 
                              ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                              : 'bg-muted-foreground/30'
                          }`} />
                          Uppercase
                        </div>
                        <div className={`text-xs flex items-center gap-2 transition-all duration-300 ${
                          /[a-z]/.test(formData.password) 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-muted-foreground'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                            /[a-z]/.test(formData.password) 
                              ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                              : 'bg-muted-foreground/30'
                          }`} />
                          Lowercase
                        </div>
                        <div className={`text-xs flex items-center gap-2 transition-all duration-300 ${
                          /[0-9]/.test(formData.password) 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-muted-foreground'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                            /[0-9]/.test(formData.password) 
                              ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                              : 'bg-muted-foreground/30'
                          }`} />
                          Number
                        </div>
                        <div className={`text-xs flex items-center gap-2 col-span-2 transition-all duration-300 ${
                          /[^A-Za-z0-9]/.test(formData.password) 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-muted-foreground'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                            /[^A-Za-z0-9]/.test(formData.password) 
                              ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                              : 'bg-muted-foreground/30'
                          }`} />
                          Special character (!@#$%^&*)
                        </div>
                      </div>
                    </div>

                    {/* Legal Consent Section */}
                    <div className="space-y-4 pt-2">
                      <div className="bg-muted/30 rounded-lg p-4 border border-border">
                        <div className="flex items-start space-x-3">
                          <Checkbox 
                            id="acceptTerms"
                            checked={formData.acceptedTerms}
                            onCheckedChange={(checked) => updateFormData('acceptedTerms', checked as boolean)}
                            className="mt-1"
                          />
                          <label htmlFor="acceptTerms" className="text-sm leading-relaxed cursor-pointer">
                            I agree to the{' '}
                            <button
                              type="button"
                              onClick={() => window.open('/#terms', '_blank')}
                              className="text-primary hover:underline font-medium transition-colors"
                            >
                              Terms of Service
                            </button>
                            {' '}<span className="text-destructive">*</span>
                          </label>
                        </div>
                      </div>

                      <div className="bg-muted/30 rounded-lg p-4 border border-border">
                        <div className="flex items-start space-x-3">
                          <Checkbox 
                            id="acceptPrivacy"
                            checked={formData.acceptedPrivacy}
                            onCheckedChange={(checked) => updateFormData('acceptedPrivacy', checked as boolean)}
                            className="mt-1"
                          />
                          <label htmlFor="acceptPrivacy" className="text-sm leading-relaxed cursor-pointer">
                            I agree to the{' '}
                            <button
                              type="button"
                              onClick={() => window.open('/#privacy', '_blank')}
                              className="text-primary hover:underline font-medium transition-colors"
                            >
                              Privacy Policy
                            </button>
                            {' '}<span className="text-destructive">*</span>
                          </label>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground text-center">
                        By creating an account, you confirm that you understand and agree to our data collection 
                        and usage practices as outlined in our Privacy Policy.
                      </p>
                    </div>
                  </>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                      <span>{isLogin ? 'Signing In...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>

              {isLogin && (
                <div className="relative">
                  <Separator />
                  <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-sm text-muted-foreground">
                    or
                  </div>
                </div>
              )}

              {isLogin && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    console.log('Toggle button clicked', { isLogin, willBe: !isLogin });
                    setIsLogin(!isLogin);
                    setError(null);
                    setFormData(initialFormData);
                  }}
                >
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                </Button>
              )}

              {isLogin && (
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => {
                    console.log('Forgot password button clicked');
                    // Add forgot password handler logic here if separate state needed
                  }}
                >
                  Forgot password?
                </Button>
              )}

              {!isLogin && (
                <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 mt-4">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-foreground">
                      <p className="font-medium mb-1">Secure & Professional</p>
                      <p className="text-xs text-muted-foreground">
                        Your data is encrypted and used only for providing personalized brand strategy recommendations. 
                        No spam, no sharing with third parties.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

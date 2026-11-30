import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { NativeSelect, NativeSelectItem } from "./ui/native-select";
import { Checkbox } from "./ui/checkbox";
import { Progress } from "./ui/progress";
import { 
  ArrowRight, 
  User, 
  Building, 
  Mail, 
  Phone,
  DollarSign,
  Target,
  Save,
  LogOut,
  Loader2,
  CheckCircle,
  AlertCircle,
  Building2,
  Palette,
  Users,
  Briefcase,
  TrendingUp,
  Settings,
  X
} from "lucide-react";
import { supabase } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { FormInputProtector } from './FormInputProtector';
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

interface CustomerDashboardProps extends SiteNavigationProps {
  user: any;
  onLogout: () => void;
  onClose: () => void;
}

interface Contact {
  name: string;
  email: string;
  phone: string;
}

interface CustomerProfile {
  // Business Fundamentals
  companyName: string;
  industry: string;
  companySize: string;
  yearsFounded: string;
  website: string;
  contacts: Contact[];
  businessGoals: string[];
  
  // Brand Identity
  currentBrandStatus: string;
  brandChallenges: string[];
  brandValues: string;
  brandVision: string;
  
  // Target Market
  targetAudience: string;
  audienceDemographics: string[];
  customerPainPoints: string;
  marketingChannels: string[];
  
  // Service Portfolio
  primaryServices: string[];
  uniqueValueProp: string;
  pricingModel: string;
  competitiveAdvantages: string;
  
  // Marketing Objectives
  marketingGoals: string[];
  currentMarketing: string[];
  marketingChallenges: string;
  successMetrics: string[];
  marketingBudget: string;
  
  // Technical Requirements
  websiteNeeds: string[];
  technicalIntegrations: string[];
  platformPreferences: string[];
  
  // Investment & Timeline
  projectBudget: string;
  timeline: string;
  deliverables: string[];
  ongoingNeeds: string[];
  decisionMakers: string;
  
  // Additional
  additionalInfo: string;
}

export function CustomerDashboard({ user, onLogout, onClose, ...navProps }: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState("fundamentals");
  const [profile, setProfile] = useState<CustomerProfile>({
    companyName: '',
    industry: '',
    companySize: '',
    yearsFounded: '',
    website: '',
    contacts: [{ name: '', email: user?.email || '', phone: '' }],
    businessGoals: [],
    currentBrandStatus: '',
    brandChallenges: [],
    brandValues: '',
    brandVision: '',
    targetAudience: '',
    audienceDemographics: [],
    customerPainPoints: '',
    marketingChannels: [],
    primaryServices: [],
    uniqueValueProp: '',
    pricingModel: '',
    competitiveAdvantages: '',
    marketingGoals: [],
    currentMarketing: [],
    marketingChallenges: '',
    successMetrics: [],
    marketingBudget: '',
    websiteNeeds: [],
    technicalIntegrations: [],
    platformPreferences: [],
    projectBudget: '',
    timeline: '',
    deliverables: [],
    ongoingNeeds: [],
    decisionMakers: '',
    additionalInfo: ''
  });
  const [originalProfile, setOriginalProfile] = useState<CustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [lastNotifiedProfile, setLastNotifiedProfile] = useState<CustomerProfile | null>(null);

  // Safe stringify function that handles circular references
  const safeStringify = (obj: any): string => {
    try {
      return JSON.stringify(obj);
    } catch (error) {
      console.error('Error stringifying object:', error);
      return '{}';
    }
  };

  // Calculate completion percentage for each section
  const calculateSectionCompletion = (section: string): number => {
    let totalFields = 0;
    let filledFields = 0;

    const isFieldFilled = (value: any): boolean => {
      if (value === null || value === undefined) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    };

    switch (section) {
      case 'fundamentals':
        totalFields = 9;
        if (isFieldFilled(profile.companyName)) filledFields++;
        if (isFieldFilled(profile.industry)) filledFields++;
        if (isFieldFilled(profile.companySize)) filledFields++;
        if (isFieldFilled(profile.yearsFounded)) filledFields++;
        if (isFieldFilled(profile.website)) filledFields++;
        if (isFieldFilled(profile.contacts[0]?.name)) filledFields++;
        if (isFieldFilled(profile.contacts[0]?.email)) filledFields++;
        if (isFieldFilled(profile.contacts[0]?.phone)) filledFields++;
        if (isFieldFilled(profile.businessGoals)) filledFields++;
        break;
      case 'brand':
        totalFields = 4;
        if (isFieldFilled(profile.currentBrandStatus)) filledFields++;
        if (isFieldFilled(profile.brandChallenges)) filledFields++;
        if (isFieldFilled(profile.brandValues)) filledFields++;
        if (isFieldFilled(profile.brandVision)) filledFields++;
        break;
      case 'market':
        totalFields = 4;
        if (isFieldFilled(profile.targetAudience)) filledFields++;
        if (isFieldFilled(profile.audienceDemographics)) filledFields++;
        if (isFieldFilled(profile.customerPainPoints)) filledFields++;
        if (isFieldFilled(profile.marketingChannels)) filledFields++;
        break;
      case 'services':
        totalFields = 4;
        if (isFieldFilled(profile.primaryServices)) filledFields++;
        if (isFieldFilled(profile.uniqueValueProp)) filledFields++;
        if (isFieldFilled(profile.pricingModel)) filledFields++;
        if (isFieldFilled(profile.competitiveAdvantages)) filledFields++;
        break;
      case 'marketing':
        totalFields = 5;
        if (isFieldFilled(profile.marketingGoals)) filledFields++;
        if (isFieldFilled(profile.currentMarketing)) filledFields++;
        if (isFieldFilled(profile.marketingChallenges)) filledFields++;
        if (isFieldFilled(profile.successMetrics)) filledFields++;
        if (isFieldFilled(profile.marketingBudget)) filledFields++;
        break;
      case 'technical':
        totalFields = 3;
        if (isFieldFilled(profile.websiteNeeds)) filledFields++;
        if (isFieldFilled(profile.technicalIntegrations)) filledFields++;
        if (isFieldFilled(profile.platformPreferences)) filledFields++;
        break;
      case 'investment':
        totalFields = 5;
        if (isFieldFilled(profile.projectBudget)) filledFields++;
        if (isFieldFilled(profile.timeline)) filledFields++;
        if (isFieldFilled(profile.deliverables)) filledFields++;
        if (isFieldFilled(profile.ongoingNeeds)) filledFields++;
        if (isFieldFilled(profile.decisionMakers)) filledFields++;
        break;
      default:
        return 0;
    }
    return totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
  };

  const calculateOverallCompletion = (): number => {
    const sections = ['fundamentals', 'brand', 'market', 'services', 'marketing', 'technical', 'investment'];
    const totalPercentage = sections.reduce((sum, section) => sum + calculateSectionCompletion(section), 0);
    return Math.round(totalPercentage / sections.length);
  };

  useEffect(() => {
    const initializeProfile = async () => {
      if (user) {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          console.warn('CustomerDashboard: No session on mount, will retry during loadProfile');
        }
        loadProfile();
      } else {
        setError('No user session found. Please log in again.');
        setIsLoading(false);
      }
    };
    initializeProfile();
  }, [user]);

  const loadProfile = async (retryCount = 0) => {
    setIsLoading(true);
    setError(null);
    try {
      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/customer-profile`;
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) throw new Error('Session error: ' + sessionError.message);
      
      if (!session) {
        if (retryCount < 5) {
          const delay = (retryCount + 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          return loadProfile(retryCount + 1);
        }
        throw new Error('No active session. Please log in again.');
      }

      if (!session.access_token) throw new Error('No access token found. Please log in again.');

      const response = await fetch(serverUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          const emptyProfile = {
            companyName: '', industry: '', companySize: '', yearsFounded: '', website: '',
            contacts: [{ name: '', email: user?.email || '', phone: '' }],
            businessGoals: [], currentBrandStatus: '', brandChallenges: [], brandValues: '', brandVision: '',
            targetAudience: '', audienceDemographics: [], customerPainPoints: '', marketingChannels: [],
            primaryServices: [], uniqueValueProp: '', pricingModel: '', competitiveAdvantages: '',
            marketingGoals: [], currentMarketing: [], marketingChallenges: '', successMetrics: [], marketingBudget: '',
            websiteNeeds: [], technicalIntegrations: [], platformPreferences: [],
            projectBudget: '', timeline: '', deliverables: [], ongoingNeeds: [], decisionMakers: '',
            additionalInfo: ''
          };
          setProfile(emptyProfile);
          setOriginalProfile(emptyProfile);
          setLastNotifiedProfile(emptyProfile);
          setIsLoading(false);
          return;
        }
        throw new Error(`Failed to load profile: ${response.status}`);
      }

      const data = await response.json();
      if (data.profile) {
        let migratedProfile = { ...data.profile };
        if (!migratedProfile.contacts && (migratedProfile.primaryContact || migratedProfile.email || migratedProfile.phone)) {
          migratedProfile.contacts = [{
            name: migratedProfile.primaryContact || '',
            email: migratedProfile.email || '',
            phone: migratedProfile.phone || ''
          }];
          delete migratedProfile.primaryContact;
          delete migratedProfile.email;
          delete migratedProfile.phone;
        }
        if (!migratedProfile.contacts || !Array.isArray(migratedProfile.contacts) || migratedProfile.contacts.length === 0) {
          migratedProfile.contacts = [{ name: '', email: user?.email || '', phone: '' }];
        }
        setProfile(migratedProfile);
        setOriginalProfile(migratedProfile);
        setLastNotifiedProfile(migratedProfile);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (field: keyof CustomerProfile, value: any) => {
    let cleanValue = value;
    if (typeof value === 'object' && value !== null) {
      try {
        JSON.stringify(value);
        cleanValue = value;
      } catch (error) {
        if (Array.isArray(value)) {
          cleanValue = value.filter(item => {
            try { JSON.stringify(item); return true; } catch { return false; }
          });
        } else {
          cleanValue = {};
        }
      }
    }
    setProfile(prev => ({ ...prev, [field]: cleanValue }));
    setSaveStatus('idle');
  };

  const toggleArrayItem = (field: keyof CustomerProfile, item: string) => {
    const currentArray = profile[field] as string[];
    const newArray = currentArray.includes(item)
      ? currentArray.filter(i => i !== item)
      : [...currentArray, item];
    updateField(field, newArray);
    triggerAutoSave();
  };

  const hasChanges = originalProfile ? safeStringify(profile) !== safeStringify(originalProfile) : false;

  const triggerAutoSave = () => {
    if (autoSaveTimeout) clearTimeout(autoSaveTimeout);
    const timeout = setTimeout(() => {
      const currentHasChanges = originalProfile ? safeStringify(profile) !== safeStringify(originalProfile) : false;
      if (currentHasChanges) handleSave(false);
    }, 1000);
    setAutoSaveTimeout(timeout);
  };

  useEffect(() => {
    return () => { if (autoSaveTimeout) clearTimeout(autoSaveTimeout); };
  }, [autoSaveTimeout]);

  const handleSave = async (sendNotification: boolean = false) => {
    setIsSaving(true);
    setSaveStatus('idle');
    setError(null);
    try {
      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/customer-profile`;
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || !session.access_token) {
        if (sendNotification) return;
        throw new Error('No active session');
      }

      const cleanProfile = JSON.parse(JSON.stringify(profile));
      let changes: string[] | null = null;
      if (sendNotification && lastNotifiedProfile) {
        const changesList: string[] = [];
        Object.keys(cleanProfile).forEach(key => {
          const field = key as keyof CustomerProfile;
          const oldVal = JSON.stringify(lastNotifiedProfile[field]);
          const newVal = JSON.stringify(cleanProfile[field]);
          if (oldVal !== newVal) changesList.push(`${field}: ${oldVal} → ${newVal}`);
        });
        changes = changesList.length > 0 ? changesList : null;
      }

      const response = await fetch(serverUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          profile: cleanProfile,
          changes: sendNotification ? changes : null,
          sendNotification
        })
      });

      if (!response.ok) throw new Error('Failed to save profile');

      setOriginalProfile(profile);
      if (sendNotification && changes && changes.length > 0) setLastNotifiedProfile(profile);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save profile');
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  if (!profile.contacts || !Array.isArray(profile.contacts) || profile.contacts.length === 0) {
    profile.contacts = [{ name: '', email: user?.email || '', phone: '' }];
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const renderFormContent = () => {
    switch (activeTab) {
      case 'fundamentals':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input value={profile.companyName} onChange={e => updateField('companyName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <Input value={profile.industry} onChange={e => updateField('industry', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Company Size</Label>
                <NativeSelect value={profile.companySize} onChange={e => updateField('companySize', e.target.value)}>
                  <NativeSelectItem value="" disabled>Select size</NativeSelectItem>
                  <NativeSelectItem value="startup">Startup (1-10)</NativeSelectItem>
                  <NativeSelectItem value="small">Small (11-50)</NativeSelectItem>
                  <NativeSelectItem value="medium">Medium (51-200)</NativeSelectItem>
                  <NativeSelectItem value="large">Large (201+)</NativeSelectItem>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label>Years Founded</Label>
                <Input value={profile.yearsFounded} onChange={e => updateField('yearsFounded', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={profile.website} onChange={e => updateField('website', e.target.value)} />
              </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="font-medium">Primary Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={profile.contacts[0].name} onChange={e => {
                    const newContacts = [...profile.contacts];
                    newContacts[0].name = e.target.value;
                    updateField('contacts', newContacts);
                  }} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={profile.contacts[0].email} onChange={e => {
                    const newContacts = [...profile.contacts];
                    newContacts[0].email = e.target.value;
                    updateField('contacts', newContacts);
                  }} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={profile.contacts[0].phone} onChange={e => {
                    const newContacts = [...profile.contacts];
                    newContacts[0].phone = e.target.value;
                    updateField('contacts', newContacts);
                  }} />
                </div>
              </div>
            </div>
          </div>
        );
      case 'brand':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Current Brand Status</Label>
              <NativeSelect value={profile.currentBrandStatus} onChange={e => updateField('currentBrandStatus', e.target.value)}>
                <NativeSelectItem value="" disabled>Select status</NativeSelectItem>
                <NativeSelectItem value="none">No formal brand identity</NativeSelectItem>
                <NativeSelectItem value="basic">Basic logo and colors</NativeSelectItem>
                <NativeSelectItem value="developed">Developed brand identity</NativeSelectItem>
                <NativeSelectItem value="mature">Mature brand with guidelines</NativeSelectItem>
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label>Brand Values</Label>
              <Textarea 
                value={profile.brandValues} 
                onChange={e => updateField('brandValues', e.target.value)} 
                placeholder="Describe your core brand values..."
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Brand Vision</Label>
              <Textarea 
                value={profile.brandVision} 
                onChange={e => updateField('brandVision', e.target.value)} 
                placeholder="What is your vision for the brand?"
                rows={4}
              />
            </div>
          </div>
        );
      case 'market':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Target Audience</Label>
              <Textarea 
                value={profile.targetAudience} 
                onChange={e => updateField('targetAudience', e.target.value)} 
                placeholder="Describe your ideal customer..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Customer Pain Points</Label>
              <Textarea 
                value={profile.customerPainPoints} 
                onChange={e => updateField('customerPainPoints', e.target.value)} 
                placeholder="What problems do you solve for them?"
                rows={3}
              />
            </div>
          </div>
        );
      case 'services':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Unique Value Proposition</Label>
              <Textarea 
                value={profile.uniqueValueProp} 
                onChange={e => updateField('uniqueValueProp', e.target.value)} 
                placeholder="What makes you different?"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Pricing Model</Label>
              <Input value={profile.pricingModel} onChange={e => updateField('pricingModel', e.target.value)} placeholder="e.g. Subscription, One-time, etc." />
            </div>
            <div className="space-y-2">
              <Label>Competitive Advantages</Label>
              <Textarea 
                value={profile.competitiveAdvantages} 
                onChange={e => updateField('competitiveAdvantages', e.target.value)} 
                rows={3}
              />
            </div>
          </div>
        );
      case 'marketing':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Marketing Challenges</Label>
              <Textarea 
                value={profile.marketingChallenges} 
                onChange={e => updateField('marketingChallenges', e.target.value)} 
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Annual Marketing Budget</Label>
              <Input value={profile.marketingBudget} onChange={e => updateField('marketingBudget', e.target.value)} />
            </div>
          </div>
        );
      case 'technical':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Platform Preferences</Label>
              <div className="grid grid-cols-2 gap-2">
                {['Web', 'iOS', 'Android', 'Cross-platform'].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox 
                      checked={profile.platformPreferences.includes(opt)}
                      onCheckedChange={() => toggleArrayItem('platformPreferences', opt)}
                    />
                    <span>{opt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'investment':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Project Budget</Label>
              <Input value={profile.projectBudget} onChange={e => updateField('projectBudget', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Timeline</Label>
              <Input value={profile.timeline} onChange={e => updateField('timeline', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Decision Makers</Label>
              <Input value={profile.decisionMakers} onChange={e => updateField('decisionMakers', e.target.value)} />
            </div>
          </div>
        );
      default:
        return <div>Select a category</div>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
      {/* Full Navigation */}
      <SiteNavigation user={user} {...navProps} />

      <FormInputProtector />
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="min-h-screen p-4 md:p-8 relative z-10 pt-24">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <img src={studioStillsLogoFilled} alt="Studio Stills" className="h-8 w-auto" />
                    </div>
                    <div>
                      <h1 className="text-2xl">Customer Dashboard</h1>
                      <p className="text-sm text-muted-foreground">
                        Signed in as {user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
                
                {/* Completion Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Profile Completion</span>
                    <span className="text-muted-foreground">{calculateOverallCompletion()}%</span>
                  </div>
                  <Progress value={calculateOverallCompletion()} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Sidebar Navigation */}
            <div className="md:col-span-1 space-y-2">
              {[
                { id: 'fundamentals', label: 'Fundamentals', icon: Building },
                { id: 'brand', label: 'Brand Identity', icon: Palette },
                { id: 'market', label: 'Target Market', icon: Target },
                { id: 'services', label: 'Service Portfolio', icon: Briefcase },
                { id: 'marketing', label: 'Marketing', icon: TrendingUp },
                { id: 'technical', label: 'Technical', icon: Settings },
                { id: 'investment', label: 'Investment', icon: DollarSign },
              ].map(item => (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab(item.id)}
                >
                  <item.icon className="h-4 w-4 mr-2" />
                  {item.label}
                  {calculateSectionCompletion(item.id) === 100 && (
                    <CheckCircle className="h-3 w-3 ml-auto text-green-500" />
                  )}
                </Button>
              ))}
            </div>

            {/* Content Area */}
            <div className="md:col-span-3">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-semibold capitalize">{activeTab.replace('-', ' ')}</h2>
                      <CardDescription>Update your {activeTab} information</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {saveStatus === 'success' && (
                        <span className="text-sm text-green-600 flex items-center animate-in fade-in duration-300">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Saved
                        </span>
                      )}
                      {saveStatus === 'error' && (
                        <span className="text-sm text-destructive flex items-center animate-in fade-in duration-300">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          Failed
                        </span>
                      )}
                      {isSaving && (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      )}
                      <Button 
                        size="sm" 
                        onClick={() => handleSave(true)}
                        disabled={isSaving || !hasChanges}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {renderFormContent()}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

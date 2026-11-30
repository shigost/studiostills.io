import { useState } from "react";
import { Button } from "./ui/button";
import { CardContent } from "./ui/card";
import { Building2, Music, ArrowRight, X, TrendingUp, Gamepad2, Headphones, Zap, Target, Rocket } from "lucide-react";
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import recklyssBadge from 'figma:asset/790351b4d3b4557383134716ec25ae40c8a9eacd.png';

interface AssessmentSelectorProps {
  onClose: () => void;
  onSelectType: (type: 'b2b' | 'b2c') => void;
}

export function AssessmentSelector({ onClose, onSelectType }: AssessmentSelectorProps) {
  const [selectedType, setSelectedType] = useState<'b2b' | 'b2c' | null>(null);

  const handleSelectType = (type: 'b2b' | 'b2c') => {
    console.log('AssessmentSelector: handleSelectType called with:', type);
    setSelectedType(type);
    // Small delay for visual feedback
    setTimeout(() => {
      console.log('AssessmentSelector: calling onSelectType with:', type);
      onSelectType(type);
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-background/95 backdrop-blur-sm theme-transition">
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 glass-white rounded-full blur-3xl opacity-30 animate-pulse premium-glow"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 glass-white rounded-full blur-3xl opacity-25 animate-pulse delay-1000 premium-glow"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 glass-white rounded-full blur-3xl opacity-20 animate-pulse delay-2000 premium-glow"></div>
      </div>
      
      <div className="flex items-center justify-center min-h-screen p-4 relative z-[10000]">
        <div className="w-full max-w-4xl glass-premium rounded-xl p-6">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 glass-premium rounded-full flex items-center justify-center">
                  <img src={studioStillsLogoFilled} alt="Studio Stills" className="h-5 w-auto" />
                </div>
                <span className="text-muted-foreground">×</span>
                <div className="w-8 h-8 glass-frosted rounded-full overflow-hidden">
                  <img src={recklyssBadge} alt="RECKLYSS" className="w-full h-full object-cover" />
                </div>
              </div>
              <div>
                <h1 className="text-xl">Choose Your Path</h1>
                <p className="text-sm text-muted-foreground">Two specialized studios. One exceptional outcome.</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="hover:scale-105 transition-all duration-300">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* B2B Option - Simplified clickable card */}
              <div 
                className={`relative p-8 text-center cursor-pointer transition-all duration-500 rounded-xl border-2 ${
                  selectedType === 'b2b' 
                    ? 'glass-accent-emerald scale-105 shadow-2xl border-cyan-400' 
                    : 'glass-white hover:scale-105 border-transparent hover:border-cyan-200'
                }`}
                onClick={() => handleSelectType('b2b')}
                style={{ pointerEvents: 'auto', zIndex: 10001 }}
              >
                <div className="w-16 h-16 glass-accent-emerald rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform duration-300 hover:scale-110">
                  <Building2 className="h-8 w-8 text-cyan-600 dark:text-cyan-300" />
                </div>
                <h3 className="text-2xl mb-4">Studio Stills</h3>
                <p className="text-lg text-cyan-800 dark:text-cyan-300 mb-4 font-medium">Creative Technology Partner</p>
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                  Product design, app development, and growth systems for lifestyle apps and digital products. We partner with founders to build consumer experiences that scale.
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <TrendingUp className="h-4 w-4 text-cyan-600" />
                    <span>Demand Generation</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <Target className="h-4 w-4 text-cyan-600" />
                    <span>Trade Show Strategy</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <Building2 className="h-4 w-4 text-cyan-600" />
                    <span>B2B Web Platforms</span>
                  </div>
                </div>

                {selectedType === 'b2b' && (
                  <div className="glass-accent-emerald rounded-lg p-3 mb-4 animate-pulse">
                    <p className="text-sm text-cyan-800 dark:text-cyan-300">Selected! Proceeding to authentication...</p>
                  </div>
                )}
                
                <div className="w-full group transition-all duration-300 premium-button glass-accent-emerald bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-lg px-6 py-3 flex items-center justify-center space-x-2 hover:from-cyan-600 hover:to-cyan-700">
                  <Building2 className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Strategic Assessment</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* B2C Option - Simplified clickable card */}
              <div 
                className={`relative p-8 text-center cursor-pointer transition-all duration-500 rounded-xl border-2 ${
                  selectedType === 'b2c' 
                    ? 'glass-accent-purple scale-105 shadow-2xl border-purple-400' 
                    : 'glass-white hover:scale-105 border-transparent hover:border-purple-200'
                }`}
                onClick={() => handleSelectType('b2c')}
                style={{ pointerEvents: 'auto', zIndex: 10001 }}
              >
                <div className="w-16 h-16 glass-accent-purple rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform duration-300 hover:scale-110">
                  <Zap className="h-8 w-8 text-purple-600 dark:text-purple-300" />
                </div>
                <h3 className="text-2xl mb-4">RECKLYSS Studios</h3>
                <p className="text-lg text-purple-800 dark:text-purple-300 mb-4 font-medium">Creative Powerhouse</p>
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                  Bold, experimental creative direction for music, gaming, lifestyle, beauty, and consumer brands. High-energy innovation meets aesthetic excellence.
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <Music className="h-4 w-4 text-purple-600" />
                    <span>Music Visuals</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <Gamepad2 className="h-4 w-4 text-purple-600" />
                    <span>Interactive 3D</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm">
                    <Rocket className="h-4 w-4 text-purple-600" />
                    <span>Lifestyle Branding</span>
                  </div>
                </div>

                {selectedType === 'b2c' && (
                  <div className="glass-accent-purple rounded-lg p-3 mb-4 animate-pulse">
                    <p className="text-sm text-purple-800 dark:text-purple-300">Selected! Proceeding to authentication...</p>
                  </div>
                )}
                
                <div className="w-full group transition-all duration-300 premium-button glass-accent-purple bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg px-6 py-3 flex items-center justify-center space-x-2 hover:from-purple-600 hover:to-purple-700">
                  <Zap className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Let's Create</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Need guidance choosing the right studio? <a href="tel:(214) 906-8300" className="text-primary hover:underline font-medium">Call (214) 906-8300</a> for a quick consultation.
              </p>
            </div>
          </CardContent>
        </div>
      </div>
    </div>
  );
}
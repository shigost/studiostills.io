import { useState } from "react";
import { Button } from "./ui/button";
import { ArrowLeft } from "lucide-react";
import { Testimonials } from "./Testimonials";
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

interface SuccessStoriesPageProps extends SiteNavigationProps {
  onClose: () => void;
  user?: any;
  onManageTestimonials?: () => void;
}

export function SuccessStoriesPage({ onClose, user, onManageTestimonials, ...navProps }: SuccessStoriesPageProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Full Navigation */}
      <SiteNavigation 
        user={user} 
        {...navProps}
      />

      {/* Content */}
      <div className="container mx-auto max-w-7xl px-6 py-24 md:py-32">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="glass-accent-emerald rounded-full px-4 py-2 text-cyan-600 dark:text-cyan-300 text-sm inline-flex items-center space-x-2 mb-8">
            <span>Client Results</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl mb-6">
            Real Results from Real B2B Companies
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            See how founders and teams transformed their ideas into launched products with cohesive brands and growth systems that scale.
          </p>
          
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto mt-6 italic">
            * Client and company names have been changed to protect confidentiality. Results and metrics reflect actual client outcomes.
          </p>
        </div>

        {/* All Testimonials */}
        <Testimonials 
          showFilters={true} 
          user={user}
          onManage={onManageTestimonials}
        />
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { 
  Quote, 
  TrendingUp, 
  Users, 
  Clock, 
  DollarSign, 
  ChevronRight,
  Filter,
  Star,
  ChevronLeft
} from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import Slider from "react-slick";

// Custom Arrow Components
const CustomPrevArrow = (props: any) => {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="absolute -top-16 left-1/2 -translate-x-[calc(100%+8px)] z-10 p-3 rounded-full glass-white hover:glass-accent-emerald transition-all duration-300 hover:scale-110 group"
      aria-label="Previous testimonial"
    >
      <ChevronLeft className="h-5 w-5 text-cyan-600 dark:text-cyan-400 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
    </button>
  );
};

const CustomNextArrow = (props: any) => {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="absolute -top-16 left-1/2 translate-x-[8px] z-10 p-3 rounded-full glass-white hover:glass-accent-emerald transition-all duration-300 hover:scale-110 group"
      aria-label="Next testimonial"
    >
      <ChevronRight className="h-5 w-5 text-cyan-600 dark:text-cyan-400 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
    </button>
  );
};

interface Testimonial {
  id: string;
  clientName: string;
  company: string;
  title: string;
  industry: string;
  serviceType: string[];
  testimonialText: string;
  caseStudyTitle?: string;
  caseStudyContent?: string;
  metrics: {
    roiIncrease?: number;
    leadIncrease?: number;
    timeSavings?: number;
    revenueGrowth?: number;
    customMetric?: string;
  };
  logo?: string;
  image?: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
}

interface TestimonialsProps {
  limit?: number;
  showFilters?: boolean;
  onManage?: () => void;
  user?: any;
}

export function Testimonials({ limit, showFilters = true, onManage, user }: TestimonialsProps) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  const [selectedService, setSelectedService] = useState<string>('All');
  const [expandedTestimonial, setExpandedTestimonial] = useState<string | null>(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setTestimonials(data.testimonials);
      } else {
        setError(data.error || 'Failed to load testimonials');
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
      setError('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  const industries = ['All', ...Array.from(new Set(testimonials.map(t => t.industry)))];
  const serviceTypes = ['All', ...Array.from(new Set(testimonials.flatMap(t => t.serviceType)))];
  
  let filteredTestimonials = testimonials;
  
  // When limit is set, show only featured testimonials (homepage)
  if (limit) {
    filteredTestimonials = filteredTestimonials.filter(t => t.featured);
  }
  
  if (selectedIndustry !== 'All') {
    filteredTestimonials = filteredTestimonials.filter(t => t.industry === selectedIndustry);
  }
  
  if (selectedService !== 'All') {
    filteredTestimonials = filteredTestimonials.filter(t => 
      t.serviceType.includes(selectedService)
    );
  }
  
  if (limit) {
    filteredTestimonials = filteredTestimonials.slice(0, limit);
  }

  const MetricCard = ({ icon: Icon, label, value, color }: any) => (
    <div className={`glass-light p-4 rounded-lg text-center ${color}`}>
      <Icon className="h-6 w-6 mx-auto mb-2" />
      <div className="text-2xl mb-1">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="glass-white overflow-hidden animate-pulse">
            <CardContent className="p-8">
              <div className="h-4 bg-muted rounded mb-4"></div>
              <div className="h-20 bg-muted rounded mb-4"></div>
              <div className="h-4 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center glass-white p-12 rounded-lg">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={fetchTestimonials} className="premium-button glass-accent-blue">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      {showFilters && testimonials.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filter by:</span>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground self-center">Industry:</span>
              {industries.map((industry) => (
                <button
                  key={industry}
                  onClick={() => setSelectedIndustry(industry)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-300 ${
                    selectedIndustry === industry
                      ? 'glass-accent-emerald text-cyan-600 dark:text-cyan-300'
                      : 'glass-white hover:glass-accent-emerald'
                  }`}
                >
                  {industry}
                </button>
              ))}
            </div>
            
            {serviceTypes.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-muted-foreground self-center">Service:</span>
                {serviceTypes.map((service) => (
                  <button
                    key={service}
                    onClick={() => setSelectedService(service)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-300 ${
                      selectedService === service
                        ? 'glass-accent-blue text-blue-600 dark:text-blue-300'
                        : 'glass-white hover:glass-accent-blue'
                    }`}
                  >
                    {service}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Manage Button */}
      {user && onManage && (
        <div className="mb-8 text-right">
          <Button onClick={onManage} className="premium-button glass-accent-purple">
            Manage Testimonials
          </Button>
        </div>
      )}

      {/* Testimonials Display - Carousel for Homepage, Grid for Full Page */}
      {filteredTestimonials.length === 0 ? (
        <div className="text-center glass-white p-12 rounded-lg">
          <p className="text-muted-foreground text-lg">
            No testimonials found with the selected filters.
          </p>
        </div>
      ) : limit && filteredTestimonials.length >= 3 ? (
        // Carousel for homepage when 3 or more featured testimonials
        <div className="testimonials-carousel relative pt-20 pb-16">
          <style>{`
            .testimonials-carousel .slick-slide {
              padding: 16px 12px;
            }
            .testimonials-carousel .slick-list {
              margin: -16px -12px;
              padding: 16px 0;
            }
            .testimonials-carousel .slick-track {
              display: flex;
              align-items: stretch;
            }
            .testimonials-carousel .slick-slide > div {
              height: 100%;
            }
            .testimonials-carousel .slick-dots {
              bottom: -50px;
            }
            .testimonials-carousel .slick-dots li button:before {
              color: rgb(0, 212, 230);
              opacity: 0.4;
            }
            .testimonials-carousel .slick-dots li.slick-active button:before {
              color: rgb(0, 212, 230);
              opacity: 1;
            }
          `}</style>
          <Slider
            dots={true}
            infinite={filteredTestimonials.length > 3}
            speed={600}
            slidesToShow={Math.min(3, filteredTestimonials.length)}
            slidesToScroll={1}
            autoplay={filteredTestimonials.length > 3}
            autoplaySpeed={3500}
            pauseOnHover={true}
            cssEase="ease-in-out"
            prevArrow={<CustomPrevArrow />}
            nextArrow={<CustomNextArrow />}
            responsive={[
              {
                breakpoint: 1024,
                settings: {
                  slidesToShow: Math.min(2, filteredTestimonials.length),
                  slidesToScroll: 1,
                  infinite: filteredTestimonials.length > 2,
                  autoplay: filteredTestimonials.length > 2,
                  prevArrow: <CustomPrevArrow />,
                  nextArrow: <CustomNextArrow />,
                }
              },
              {
                breakpoint: 640,
                settings: {
                  slidesToShow: 1,
                  slidesToScroll: 1,
                  infinite: filteredTestimonials.length > 1,
                  autoplay: filteredTestimonials.length > 1,
                  prevArrow: <CustomPrevArrow />,
                  nextArrow: <CustomNextArrow />,
                }
              }
            ]}
          >
            {filteredTestimonials.map((testimonial) => (
              <div key={testimonial.id} className="h-full">
                <TestimonialCard 
                  testimonial={testimonial}
                  expandedTestimonial={expandedTestimonial}
                  setExpandedTestimonial={setExpandedTestimonial}
                  MetricCard={MetricCard}
                />
              </div>
            ))}
          </Slider>
        </div>
      ) : (
        // Grid for full page or when 3 or fewer testimonials
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTestimonials.map((testimonial) => (
            <Card
              key={testimonial.id}
              className={`group glass-white transition-all duration-500 ${
                testimonial.featured ? 'ring-2 ring-cyan-500/30' : ''
              } ${
                expandedTestimonial === testimonial.id 
                  ? '' 
                  : 'hover:scale-[1.02]'
              }`}
              style={expandedTestimonial === testimonial.id ? {
                gridColumn: '1 / -1'
              } : undefined}
            >
              <CardContent className="p-8">
                {/* When expanded, use two-column layout */}
                <div className={expandedTestimonial === testimonial.id ? 'grid lg:grid-cols-[350px,1fr] gap-8' : ''}>
                  {/* Left column (or full width when not expanded) */}
                  <div>
                    {/* Featured Badge */}
                    {testimonial.featured && (
                      <div className="flex justify-end mb-4">
                        <Badge className="glass-accent-emerald text-cyan-600 dark:text-cyan-300">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Featured
                        </Badge>
                      </div>
                    )}

                    {/* Quote Icon */}
                    <Quote className="h-10 w-10 text-cyan-500 opacity-30 mb-4" />

                    {/* Testimonial Text */}
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      "{testimonial.testimonialText}"
                    </p>

                    {/* Client Info */}
                    <div className="mb-6 pb-6 border-b border-border">
                      <div className="flex items-start space-x-4">
                        {testimonial.logo ? (
                          <img 
                            src={testimonial.logo} 
                            alt={testimonial.company}
                            className="w-12 h-12 rounded-full object-cover glass-light p-1"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full glass-accent-blue flex items-center justify-center text-blue-600 dark:text-blue-300">
                            {testimonial.clientName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-medium">{testimonial.clientName}</div>
                          <div className="text-sm text-muted-foreground">{testimonial.title}</div>
                          <div className="text-sm">{testimonial.company}</div>
                        </div>
                      </div>
                    </div>

                    {/* Expandable sections - hidden by default, shown on hover or when expanded */}
                    <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
                      expandedTestimonial === testimonial.id 
                        ? 'max-h-[2000px] opacity-100' 
                        : 'max-h-0 opacity-0 group-hover:max-h-[1000px] group-hover:opacity-100'
                    }`}>
                      {/* Industry & Services */}
                      <div className="mb-6">
                        <Badge variant="outline" className="mb-2 text-xs">
                          {testimonial.industry}
                        </Badge>
                        {testimonial.serviceType.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {testimonial.serviceType.slice(0, 2).map((service, idx) => (
                              <span 
                                key={idx}
                                className="text-xs glass-light px-2 py-0.5 rounded-full"
                              >
                                {service}
                              </span>
                            ))}
                            {testimonial.serviceType.length > 2 && (
                              <span className="text-xs text-muted-foreground">
                                +{testimonial.serviceType.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Metrics */}
                      {(testimonial.metrics.roiIncrease || 
                        testimonial.metrics.leadIncrease || 
                        testimonial.metrics.timeSavings ||
                        testimonial.metrics.revenueGrowth) && (
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          {testimonial.metrics.roiIncrease && (
                            <MetricCard
                              icon={TrendingUp}
                              label="ROI Increase"
                              value={`${testimonial.metrics.roiIncrease}%`}
                              color="text-cyan-600 dark:text-cyan-300"
                            />
                          )}
                          {testimonial.metrics.leadIncrease && (
                            <MetricCard
                              icon={Users}
                              label="More Leads"
                              value={`${testimonial.metrics.leadIncrease}%`}
                              color="text-blue-600 dark:text-blue-300"
                            />
                          )}
                          {testimonial.metrics.timeSavings && (
                            <MetricCard
                              icon={Clock}
                              label="Time Saved"
                              value={`${testimonial.metrics.timeSavings}hrs`}
                              color="text-purple-600 dark:text-purple-300"
                            />
                          )}
                          {testimonial.metrics.revenueGrowth && (
                            <MetricCard
                              icon={DollarSign}
                              label="Revenue Growth"
                              value={`${testimonial.metrics.revenueGrowth}%`}
                              color="text-emerald-600 dark:text-emerald-300"
                            />
                          )}
                        </div>
                      )}

                      {/* Custom Metric */}
                      {testimonial.metrics.customMetric && (
                        <div className="mb-4 p-3 glass-accent-purple rounded-lg">
                          <p className="text-sm text-purple-600 dark:text-purple-300">
                            {testimonial.metrics.customMetric}
                          </p>
                        </div>
                      )}

                      {/* Case Study Link */}
                      {testimonial.caseStudyTitle && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedTestimonial(
                            expandedTestimonial === testimonial.id ? null : testimonial.id
                          )}
                          className="w-full hover:glass-accent-blue"
                        >
                          {expandedTestimonial === testimonial.id ? 'Hide' : 'View'} Case Study
                          <ChevronRight className={`h-4 w-4 ml-2 transition-transform ${
                            expandedTestimonial === testimonial.id ? 'rotate-90' : ''
                          }`} />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Right column (case study - only visible when expanded) */}
                  {expandedTestimonial === testimonial.id && testimonial.caseStudyContent && (
                    <div className="mt-6 lg:mt-0">
                      <div className="glass-light rounded-lg p-6 lg:p-8 sticky top-8">
                        <h4 className="text-2xl mb-4">{testimonial.caseStudyTitle}</h4>
                        <div 
                          className="text-muted-foreground prose prose-sm lg:prose-base dark:prose-invert max-w-none"
                          dangerouslySetInnerHTML={{ __html: testimonial.caseStudyContent }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Separate TestimonialCard component for reuse in carousel
function TestimonialCard({ 
  testimonial, 
  expandedTestimonial, 
  setExpandedTestimonial, 
  MetricCard 
}: any) {
  return (
    <Card
      className={`group glass-white overflow-hidden hover:scale-[1.02] transition-all duration-300 h-full ${
        testimonial.featured ? 'ring-2 ring-cyan-500/30' : ''
      }`}
    >
      <CardContent className="p-8">
        {/* Featured Badge */}
        {testimonial.featured && (
          <div className="flex justify-end mb-4">
            <Badge className="glass-accent-emerald text-cyan-600 dark:text-cyan-300">
              <Star className="h-3 w-3 mr-1 fill-current" />
              Featured
            </Badge>
          </div>
        )}

        {/* Quote Icon */}
        <Quote className="h-10 w-10 text-cyan-500 opacity-30 mb-4" />

        {/* Testimonial Text */}
        <p className="text-muted-foreground mb-6 leading-relaxed">
          "{testimonial.testimonialText}"
        </p>

        {/* Client Info */}
        <div className="mb-6 pb-6 border-b border-border">
          <div className="flex items-start space-x-4">
            {testimonial.logo ? (
              <img 
                src={testimonial.logo} 
                alt={testimonial.company}
                className="w-12 h-12 rounded-full object-cover glass-light p-1"
              />
            ) : (
              <div className="w-12 h-12 rounded-full glass-accent-blue flex items-center justify-center text-blue-600 dark:text-blue-300">
                {testimonial.clientName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="font-medium">{testimonial.clientName}</div>
              <div className="text-sm text-muted-foreground">{testimonial.title}</div>
              <div className="text-sm">{testimonial.company}</div>
            </div>
          </div>
        </div>

        {/* Expandable sections - hidden by default, shown on hover */}
        <div className="max-h-0 opacity-0 group-hover:max-h-[1000px] group-hover:opacity-100 transition-all duration-500 ease-in-out overflow-hidden">
          {/* Industry & Services */}
          <div className="mb-6">
            <Badge variant="outline" className="mb-2 text-xs">
              {testimonial.industry}
            </Badge>
            {testimonial.serviceType.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {testimonial.serviceType.slice(0, 2).map((service: string, idx: number) => (
                  <span 
                    key={idx}
                    className="text-xs glass-light px-2 py-0.5 rounded-full"
                  >
                    {service}
                  </span>
                ))}
                {testimonial.serviceType.length > 2 && (
                  <span className="text-xs text-muted-foreground">
                    +{testimonial.serviceType.length - 2} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Metrics */}
          {(testimonial.metrics.roiIncrease || 
            testimonial.metrics.leadIncrease || 
            testimonial.metrics.timeSavings ||
            testimonial.metrics.revenueGrowth) && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {testimonial.metrics.roiIncrease && (
                <MetricCard
                  icon={TrendingUp}
                  label="ROI Increase"
                  value={`${testimonial.metrics.roiIncrease}%`}
                  color="text-cyan-600 dark:text-cyan-300"
                />
              )}
              {testimonial.metrics.leadIncrease && (
                <MetricCard
                  icon={Users}
                  label="More Leads"
                  value={`${testimonial.metrics.leadIncrease}%`}
                  color="text-blue-600 dark:text-blue-300"
                />
              )}
              {testimonial.metrics.timeSavings && (
                <MetricCard
                  icon={Clock}
                  label="Time Saved"
                  value={`${testimonial.metrics.timeSavings}hrs`}
                  color="text-purple-600 dark:text-purple-300"
                />
              )}
              {testimonial.metrics.revenueGrowth && (
                <MetricCard
                  icon={DollarSign}
                  label="Revenue Growth"
                  value={`${testimonial.metrics.revenueGrowth}%`}
                  color="text-emerald-600 dark:text-emerald-300"
                />
              )}
            </div>
          )}

          {/* Custom Metric */}
          {testimonial.metrics.customMetric && (
            <div className="mb-4 p-3 glass-accent-purple rounded-lg">
              <p className="text-sm text-purple-600 dark:text-purple-300">
                {testimonial.metrics.customMetric}
              </p>
            </div>
          )}
        </div>

        {/* Case Study Link - Outside hover container so always visible */}
        {testimonial.caseStudyTitle && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              console.log('Case study clicked for:', testimonial.id);
              console.log('Current expanded:', expandedTestimonial);
              setExpandedTestimonial(
                expandedTestimonial === testimonial.id ? null : testimonial.id
              );
            }}
            className="w-full hover:glass-accent-blue mt-4"
          >
            {expandedTestimonial === testimonial.id ? 'Hide' : 'View'} Case Study
            <ChevronRight className={`h-4 w-4 ml-2 transition-transform ${
              expandedTestimonial === testimonial.id ? 'rotate-90' : ''
            }`} />
          </Button>
        )}

        {/* Expanded Case Study - Outside hover container */}
        {expandedTestimonial === testimonial.id && testimonial.caseStudyContent && (
          <div className="mt-4 p-4 glass-light rounded-lg">
            <h4 className="font-medium mb-3">{testimonial.caseStudyTitle}</h4>
            <div 
              className="text-sm text-muted-foreground prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: testimonial.caseStudyContent }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

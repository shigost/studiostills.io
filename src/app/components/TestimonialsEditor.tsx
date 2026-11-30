import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, Save, Trash2, Plus, Edit, X, GripVertical } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend';

interface TestimonialsEditorProps {
  onBack: () => void;
  user: any;
}

interface DraggableTestimonialCardProps {
  testimonial: any;
  index: number;
  moveTestimonial: (dragIndex: number, hoverIndex: number, section: string) => void;
  handleEdit: (testimonial: any) => void;
  handleDelete: (id: string) => void;
  section: 'featured' | 'published' | 'draft';
}

const DraggableTestimonialCard = ({ 
  testimonial, 
  index, 
  moveTestimonial, 
  handleEdit, 
  handleDelete, 
  section 
}: DraggableTestimonialCardProps) => {
  const [{ isDragging }, drag, preview] = useDrag({
    type: `TESTIMONIAL_${section.toUpperCase()}`,
    item: { index, section },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: `TESTIMONIAL_${section.toUpperCase()}`,
    hover: (item: { index: number; section: string }) => {
      if (item.index !== index) {
        moveTestimonial(item.index, index, section);
        item.index = index;
      }
    },
  });

  return (
    <div ref={(node) => preview(drop(node))} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <Card className={`glass-white ${section === 'featured' ? 'border-primary/30' : section === 'draft' ? 'border-dashed' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div ref={drag} className="cursor-move mt-1">
              <GripVertical className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className={`font-medium ${section === 'draft' ? 'text-muted-foreground' : ''}`}>
                    {testimonial.clientName}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.title} at {testimonial.company}
                  </p>
                  <div className="flex gap-1 mt-2">
                    {section === 'featured' && <Badge className="glass-accent-emerald text-xs">Featured</Badge>}
                    {section === 'published' && <Badge className="text-xs">Published</Badge>}
                    {section === 'draft' && <Badge variant="outline" className="text-xs">Draft</Badge>}
                  </div>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                "{testimonial.testimonialText}"
              </p>
              
              {testimonial.metrics && Object.values(testimonial.metrics).some(v => v) && (
                <div className="flex gap-2 mb-4 flex-wrap">
                  {testimonial.metrics.roiIncrease && (
                    <Badge variant="outline" className="text-xs">
                      ROI +{testimonial.metrics.roiIncrease}%
                    </Badge>
                  )}
                  {testimonial.metrics.leadIncrease && (
                    <Badge variant="outline" className="text-xs">
                      Leads +{testimonial.metrics.leadIncrease}%
                    </Badge>
                  )}
                  {testimonial.metrics.revenueGrowth && (
                    <Badge variant="outline" className="text-xs">
                      Revenue +{testimonial.metrics.revenueGrowth}%
                    </Badge>
                  )}
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  onClick={() => handleEdit(testimonial)}
                  size="sm"
                  variant="outline"
                  className="flex-1"
                >
                  <Edit className="h-3 w-3 mr-2" />
                  Edit
                </Button>
                <Button
                  onClick={() => handleDelete(testimonial.id)}
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                >
                  <Trash2 className="h-3 w-3 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export function TestimonialsEditor({ onBack, user }: TestimonialsEditorProps) {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    clientName: '',
    company: '',
    title: '',
    industry: 'Manufacturing',
    serviceType: '',
    testimonialText: '',
    caseStudyTitle: '',
    caseStudyContent: '',
    roiIncrease: '',
    leadIncrease: '',
    timeSavings: '',
    revenueGrowth: '',
    customMetric: '',
    logo: '',
    image: '',
    featured: false,
    published: false
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      
      // Get session to fetch all testimonials (including drafts)
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials?all=true`,
        {
          headers: {
            'Authorization': session ? `Bearer ${session.access_token}` : `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setTestimonials(data.testimonials);
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (testimonial: any) => {
    setEditingId(testimonial.id);
    setFormData({
      clientName: testimonial.clientName,
      company: testimonial.company,
      title: testimonial.title,
      industry: testimonial.industry,
      serviceType: testimonial.serviceType.join(', '),
      testimonialText: testimonial.testimonialText,
      caseStudyTitle: testimonial.caseStudyTitle || '',
      caseStudyContent: testimonial.caseStudyContent || '',
      roiIncrease: testimonial.metrics?.roiIncrease?.toString() || '',
      leadIncrease: testimonial.metrics?.leadIncrease?.toString() || '',
      timeSavings: testimonial.metrics?.timeSavings?.toString() || '',
      revenueGrowth: testimonial.metrics?.revenueGrowth?.toString() || '',
      customMetric: testimonial.metrics?.customMetric || '',
      logo: testimonial.logo || '',
      image: testimonial.image || '',
      featured: testimonial.featured,
      published: testimonial.published
    });
  };

  const handleSave = async () => {
    if (!formData.clientName || !formData.company) {
      setError('Client name and company are required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to save testimonials');
        return;
      }

      const testimonialData = {
        clientName: formData.clientName,
        company: formData.company,
        title: formData.title,
        industry: formData.industry,
        serviceType: formData.serviceType.split(',').map(s => s.trim()).filter(s => s),
        testimonialText: formData.testimonialText,
        caseStudyTitle: formData.caseStudyTitle,
        caseStudyContent: formData.caseStudyContent,
        metrics: {
          roiIncrease: formData.roiIncrease ? parseFloat(formData.roiIncrease) : null,
          leadIncrease: formData.leadIncrease ? parseFloat(formData.leadIncrease) : null,
          timeSavings: formData.timeSavings ? parseFloat(formData.timeSavings) : null,
          revenueGrowth: formData.revenueGrowth ? parseFloat(formData.revenueGrowth) : null,
          customMetric: formData.customMetric || null
        },
        logo: formData.logo,
        image: formData.image,
        featured: formData.featured,
        published: formData.published
      };

      const url = editingId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials/${editingId}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials`;

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testimonialData),
      });

      const data = await response.json();

      if (data.success) {
        alert(editingId ? 'Testimonial updated!' : 'Testimonial created!');
        handleCancel();
        fetchTestimonials();
      } else {
        setError(data.error || 'Failed to save testimonial');
      }
    } catch (err) {
      console.error('Error saving testimonial:', err);
      setError('Failed to save testimonial');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) {
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setError('You must be logged in to delete testimonials');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials/${id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        alert('Testimonial deleted!');
        fetchTestimonials();
      }
    } catch (err) {
      console.error('Error deleting testimonial:', err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      clientName: '',
      company: '',
      title: '',
      industry: 'Lifestyle Apps',
      serviceType: '',
      testimonialText: '',
      caseStudyTitle: '',
      caseStudyContent: '',
      roiIncrease: '',
      leadIncrease: '',
      timeSavings: '',
      revenueGrowth: '',
      customMetric: '',
      logo: '',
      image: '',
      featured: false,
      published: false
    });
    setError(null);
  };

  const moveTestimonial = async (dragIndex: number, hoverIndex: number, section: string) => {
    // Filter testimonials by section
    const sectionFilter = section === 'featured' 
      ? (t: any) => t.featured && t.published
      : section === 'published'
      ? (t: any) => t.published && !t.featured
      : (t: any) => !t.published;
    
    const sectionTestimonials = testimonials.filter(sectionFilter);
    const draggedItem = sectionTestimonials[dragIndex];
    
    // Reorder within section
    const newSectionOrder = [...sectionTestimonials];
    newSectionOrder.splice(dragIndex, 1);
    newSectionOrder.splice(hoverIndex, 0, draggedItem);
    
    // Update the full testimonials array with new order
    const otherTestimonials = testimonials.filter(t => !sectionFilter(t));
    const newTestimonials = [...newSectionOrder, ...otherTestimonials];
    
    setTestimonials(newTestimonials);
    
    // Save the new order to backend
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const testimonialIds = newSectionOrder.map(t => t.id);
      
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/testimonials/reorder`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ section, testimonialIds }),
        }
      );
    } catch (err) {
      console.error('Error saving testimonial order:', err);
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
    <div className="min-h-screen bg-background theme-transition">
      {/* Header */}
      <header className="fixed top-0 w-full premium-nav z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="glass-light rounded-lg p-2 hover:scale-105 transition-all duration-300"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-2xl tracking-tight">Testimonials Management</h1>
            </div>
            
            <Button
              onClick={() => handleCancel()}
              className="premium-button glass-accent-emerald"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Testimonial
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="pt-24 pb-12 container mx-auto px-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="glass-white rounded-lg p-8 h-fit sticky top-24">
            <h2 className="text-xl mb-6">
              {editingId ? 'Edit Testimonial' : 'Create New Testimonial'}
            </h2>

            {error && (
              <div className="mb-6 p-4 glass-white border-l-4 border-destructive rounded-lg">
                <p className="text-destructive">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              {/* Basic Info */}
              <div>
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  placeholder="John Smith"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="company">Company *</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="FitLife App"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="VP of Operations"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="industry">Industry</Label>
                <select
                  id="industry"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full mt-2 px-3 py-2 rounded-lg bg-input-background border border-border"
                >
                  <option value="Lifestyle Apps">Lifestyle Apps</option>
                  <option value="Social Networking">Social Networking</option>
                  <option value="Health & Fitness">Health & Fitness</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Productivity">Productivity</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Fintech">Fintech</option>
                  <option value="SaaS">SaaS</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <Label htmlFor="serviceType">Service Types (comma-separated)</Label>
                <Input
                  id="serviceType"
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  placeholder="Brand Development, Website, Lead Generation"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="testimonialText">Testimonial *</Label>
                <Textarea
                  id="testimonialText"
                  value={formData.testimonialText}
                  onChange={(e) => setFormData({ ...formData, testimonialText: e.target.value })}
                  placeholder="What did the client say about working with you?"
                  rows={4}
                  className="mt-2"
                />
              </div>

              {/* Metrics */}
              <div className="pt-4 border-t border-border">
                <h3 className="font-medium mb-4">Results & Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="roiIncrease">ROI Increase (%)</Label>
                    <Input
                      id="roiIncrease"
                      type="number"
                      value={formData.roiIncrease}
                      onChange={(e) => setFormData({ ...formData, roiIncrease: e.target.value })}
                      placeholder="150"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="leadIncrease">Lead Increase (%)</Label>
                    <Input
                      id="leadIncrease"
                      type="number"
                      value={formData.leadIncrease}
                      onChange={(e) => setFormData({ ...formData, leadIncrease: e.target.value })}
                      placeholder="75"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="timeSavings">Time Savings (hrs/week)</Label>
                    <Input
                      id="timeSavings"
                      type="number"
                      value={formData.timeSavings}
                      onChange={(e) => setFormData({ ...formData, timeSavings: e.target.value })}
                      placeholder="20"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="revenueGrowth">Revenue Growth (%)</Label>
                    <Input
                      id="revenueGrowth"
                      type="number"
                      value={formData.revenueGrowth}
                      onChange={(e) => setFormData({ ...formData, revenueGrowth: e.target.value })}
                      placeholder="40"
                      className="mt-2"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label htmlFor="customMetric">Custom Metric</Label>
                  <Input
                    id="customMetric"
                    value={formData.customMetric}
                    onChange={(e) => setFormData({ ...formData, customMetric: e.target.value })}
                    placeholder="e.g., Reduced response time by 48 hours"
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Case Study */}
              <div className="pt-4 border-t border-border">
                <h3 className="font-medium mb-4">Case Study (Optional)</h3>
                <div>
                  <Label htmlFor="caseStudyTitle">Case Study Title</Label>
                  <Input
                    id="caseStudyTitle"
                    value={formData.caseStudyTitle}
                    onChange={(e) => setFormData({ ...formData, caseStudyTitle: e.target.value })}
                    placeholder="How We Built FitLife App..."
                    className="mt-2"
                  />
                </div>
                <div className="mt-4">
                  <Label htmlFor="caseStudyContent">Case Study Content (HTML supported)</Label>
                  <Textarea
                    id="caseStudyContent"
                    value={formData.caseStudyContent}
                    onChange={(e) => setFormData({ ...formData, caseStudyContent: e.target.value })}
                    placeholder="<p>The challenge...</p><p>Our solution...</p>"
                    rows={6}
                    className="mt-2 font-mono text-sm"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="pt-4 border-t border-border">
                <h3 className="font-medium mb-4">Images</h3>
                <div>
                  <Label htmlFor="logo">Logo URL</Label>
                  <Input
                    id="logo"
                    value={formData.logo}
                    onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                    placeholder="https://example.com/logo.png"
                    className="mt-2"
                  />
                </div>
                <div className="mt-4">
                  <Label htmlFor="image">Image URL</Label>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-center justify-between p-4 glass-light rounded-lg">
                  <div>
                    <Label htmlFor="featured">Featured Testimonial</Label>
                    <p className="text-sm text-muted-foreground">Highlight this testimonial</p>
                  </div>
                  <Switch
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 glass-light rounded-lg">
                  <div>
                    <Label htmlFor="published">Published</Label>
                    <p className="text-sm text-muted-foreground">Make visible on website</p>
                  </div>
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 premium-button glass-accent-emerald"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </Button>
                {editingId && (
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* List Section */}
          <div>
            <h2 className="text-xl mb-6">All Testimonials</h2>
            
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="glass-white animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded mb-4"></div>
                      <div className="h-20 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : testimonials.length === 0 ? (
              <div className="glass-white p-12 rounded-lg text-center">
                <p className="text-muted-foreground">No testimonials yet. Create your first one!</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Featured Testimonials */}
                {testimonials.filter(t => t.featured && t.published).length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>
                      <h3 className="text-sm font-medium text-primary">Featured Testimonials</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-primary via-transparent to-transparent"></div>
                    </div>
                    <div className="space-y-4">
                      {testimonials.filter(t => t.featured && t.published).map((testimonial, index) => (
                        <DraggableTestimonialCard
                          key={testimonial.id}
                          testimonial={testimonial}
                          index={index}
                          moveTestimonial={moveTestimonial}
                          handleEdit={handleEdit}
                          handleDelete={handleDelete}
                          section="featured"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Published (Non-Featured) Testimonials */}
                {testimonials.filter(t => t.published && !t.featured).length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent"></div>
                      <h3 className="text-sm font-medium">Published Testimonials</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-border via-transparent to-transparent"></div>
                    </div>
                    <div className="space-y-4">
                      {testimonials.filter(t => t.published && !t.featured).map((testimonial, index) => (
                        <DraggableTestimonialCard
                          key={testimonial.id}
                          testimonial={testimonial}
                          index={index}
                          moveTestimonial={moveTestimonial}
                          handleEdit={handleEdit}
                          handleDelete={handleDelete}
                          section="published"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Draft Testimonials */}
                {testimonials.filter(t => !t.published).length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-muted-foreground/20 to-transparent"></div>
                      <h3 className="text-sm font-medium text-muted-foreground">Draft Testimonials</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-muted-foreground/20 via-transparent to-transparent"></div>
                    </div>
                    <div className="space-y-4">
                      {testimonials.filter(t => !t.published).map((testimonial, index) => (
                        <DraggableTestimonialCard
                          key={testimonial.id}
                          testimonial={testimonial}
                          index={index}
                          moveTestimonial={moveTestimonial}
                          handleEdit={handleEdit}
                          handleDelete={handleDelete}
                          section="draft"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </DndProvider>
  );
}

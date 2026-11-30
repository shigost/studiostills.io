import { useState } from "react";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent } from "./ui/card";
import { Copy, Check } from "lucide-react";

interface ArticleFormatterProps {
  onClose?: () => void;
}

export function ArticleFormatter({ onClose }: ArticleFormatterProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Standard HTML template for articles with Studio Stills branding
  const standardTemplate = `<!-- Article Introduction -->
<div class="lead-paragraph">
  <p class="text-xl leading-relaxed mb-6">
    Your compelling introduction paragraph here. This should hook the reader and clearly state what they'll learn.
  </p>
</div>

<!-- Main Section -->
<h2 class="section-heading">Main Section Heading</h2>

<p>
  Regular paragraph text goes here. Keep paragraphs focused on one main idea for better readability.
</p>

<!-- Subsection -->
<h3 class="subsection-heading">Subsection Heading</h3>

<p>
  More detailed content under the subsection. Use subsections to break down complex topics.
</p>

<!-- Key Insight Callout -->
<div class="key-insight">
  <div class="insight-icon">💡</div>
  <div class="insight-content">
    <h4 class="insight-title">Key Insight</h4>
    <p>Important takeaway or insight that deserves special attention. Use sparingly for maximum impact.</p>
  </div>
</div>

<!-- Bullet List -->
<h3 class="subsection-heading">Key Points to Remember</h3>

<ul class="styled-list">
  <li><strong>First Point:</strong> Description of the first important point</li>
  <li><strong>Second Point:</strong> Description of the second important point</li>
  <li><strong>Third Point:</strong> Description of the third important point</li>
</ul>

<!-- Numbered Process/Steps -->
<h3 class="subsection-heading">Step-by-Step Process</h3>

<ol class="styled-list numbered">
  <li><strong>Step One:</strong> Description of what to do first</li>
  <li><strong>Step Two:</strong> Description of the second step</li>
  <li><strong>Step Three:</strong> Description of the third step</li>
</ol>

<!-- Quote/Testimonial -->
<blockquote class="article-quote">
  "A powerful quote or testimonial that reinforces your point."
  <cite>— Attribution Name, Title/Company</cite>
</blockquote>

<!-- Data/Statistics Highlight -->
<div class="stat-highlight">
  <div class="stat-number">85%</div>
  <div class="stat-label">of B2B companies see improved ROI with proper marketing systems</div>
</div>

<!-- Example or Case Study Box -->
<div class="example-box">
  <h4 class="example-title">Real-World Example</h4>
  <p>
    Detailed example or mini case study that illustrates your point. Include specific details and outcomes.
  </p>
</div>

<!-- Warning or Important Note -->
<div class="warning-box">
  <strong>⚠️ Important:</strong> Critical information or common mistake to avoid.
</div>

<!-- Two-Column Comparison -->
<div class="comparison-grid">
  <div class="comparison-item">
    <h4 class="comparison-heading good">✓ Best Practices</h4>
    <ul>
      <li>Do this</li>
      <li>Also do this</li>
      <li>This is good too</li>
    </ul>
  </div>
  <div class="comparison-item">
    <h4 class="comparison-heading bad">✗ Common Mistakes</h4>
    <ul>
      <li>Don't do this</li>
      <li>Avoid this</li>
      <li>This won't work</li>
    </ul>
  </div>
</div>

<!-- Conclusion -->
<h2 class="section-heading">Conclusion</h2>

<p>
  Wrap up the main points and provide clear next steps or action items for the reader.
</p>

<!-- Call to Action -->
<div class="cta-box">
  <h3>Ready to Get Started?</h3>
  <p>Connect with Studio Stills to learn how we can help you implement these strategies in your business.</p>
</div>`;

  const cssStyles = `/* Add these styles to your globals.css file or embed in article content */

/* Article Typography & Structure */
.lead-paragraph {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, rgba(0, 212, 230, 0.05) 0%, rgba(0, 188, 212, 0.05) 100%);
  border-left: 4px solid #00d4e6;
  border-radius: 0.5rem;
}

.section-heading {
  margin-top: 3rem;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid rgba(0, 212, 230, 0.2);
  color: var(--foreground);
  font-size: 1.875rem;
  font-weight: 700;
  position: relative;
}

.section-heading::before {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, #00d4e6 0%, #00bcd4 100%);
}

.subsection-heading {
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: #00acc1;
  font-size: 1.5rem;
  font-weight: 600;
}

.dark .subsection-heading {
  color: #00d4e6;
}

/* Callout Boxes */
.key-insight {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  margin: 2rem 0;
  background: rgba(0, 212, 230, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 212, 230, 0.2);
  border-radius: 1rem;
  border-left: 4px solid #00d4e6;
}

.insight-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.insight-content {
  flex: 1;
}

.insight-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #00acc1;
  margin-bottom: 0.5rem;
}

.dark .insight-title {
  color: #00d4e6;
}

/* Lists */
.styled-list {
  margin: 1.5rem 0;
  padding-left: 1.5rem;
  list-style: none;
}

.styled-list li {
  position: relative;
  margin-bottom: 1rem;
  padding-left: 1.5rem;
  line-height: 1.7;
}

.styled-list li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: #00d4e6;
  font-weight: bold;
}

.styled-list.numbered {
  counter-reset: item;
}

.styled-list.numbered li::before {
  content: counter(item) ".";
  counter-increment: item;
  color: #00d4e6;
  font-weight: bold;
  min-width: 1.5rem;
}

/* Quotes */
.article-quote {
  margin: 2rem 0;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, rgba(0, 212, 230, 0.05) 0%, rgba(0, 188, 212, 0.08) 100%);
  border-left: 4px solid #00d4e6;
  font-size: 1.125rem;
  font-style: italic;
  line-height: 1.8;
  border-radius: 0.5rem;
}

.article-quote cite {
  display: block;
  margin-top: 1rem;
  font-size: 0.875rem;
  font-style: normal;
  color: #00acc1;
  font-weight: 600;
}

/* Statistics Highlight */
.stat-highlight {
  text-align: center;
  padding: 2rem;
  margin: 2rem 0;
  background: linear-gradient(135deg, rgba(0, 212, 230, 0.1) 0%, rgba(0, 188, 212, 0.15) 100%);
  border-radius: 1rem;
  border: 1px solid rgba(0, 212, 230, 0.3);
}

.stat-number {
  font-size: 3.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #00d4e6 0%, #00bcd4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
  line-height: 1;
}

.stat-label {
  font-size: 1rem;
  color: var(--muted-foreground);
}

/* Example Box */
.example-box {
  padding: 1.5rem;
  margin: 2rem 0;
  background: rgba(147, 51, 234, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(147, 51, 234, 0.2);
  border-radius: 1rem;
  border-left: 4px solid #9333ea;
}

.example-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #9333ea;
  margin-bottom: 1rem;
}

.dark .example-title {
  color: #c084fc;
}

/* Warning Box */
.warning-box {
  padding: 1rem 1.5rem;
  margin: 1.5rem 0;
  background: rgba(234, 179, 8, 0.1);
  border: 1px solid rgba(234, 179, 8, 0.3);
  border-radius: 0.75rem;
  border-left: 4px solid #eab308;
}

/* Comparison Grid */
.comparison-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin: 2rem 0;
}

@media (max-width: 768px) {
  .comparison-grid {
    grid-template-columns: 1fr;
  }
}

.comparison-item {
  padding: 1.5rem;
  background: rgba(0, 212, 230, 0.05);
  border: 1px solid rgba(0, 212, 230, 0.2);
  border-radius: 1rem;
}

.comparison-heading {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.comparison-heading.good {
  color: #10b981;
}

.comparison-heading.bad {
  color: #ef4444;
}

.comparison-item ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.comparison-item ul li {
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
}

.comparison-item ul li::before {
  position: absolute;
  left: 0;
}

.good ul li::before {
  content: '✓';
  color: #10b981;
}

.bad ul li::before {
  content: '✗';
  color: #ef4444;
}

/* CTA Box */
.cta-box {
  margin: 3rem 0;
  padding: 2rem;
  text-align: center;
  background: linear-gradient(135deg, rgba(0, 212, 230, 0.1) 0%, rgba(0, 188, 212, 0.15) 100%);
  border: 2px solid rgba(0, 212, 230, 0.3);
  border-radius: 1.5rem;
}

.cta-box h3 {
  font-size: 1.75rem;
  margin-bottom: 1rem;
  color: var(--foreground);
}

.cta-box p {
  font-size: 1.125rem;
  color: var(--muted-foreground);
  margin-bottom: 0;
}`;

  const formattingGuidelines = `# Article Formatting Guidelines for Studio Stills

## Content Structure Best Practices

### 1. Article Opening
- Start with a compelling lead paragraph (use .lead-paragraph class)
- State the problem or opportunity clearly
- Preview what the reader will learn

### 2. Section Organization
- Use H2 for main sections (automatically styled)
- Use H3 for subsections (cyan color for brand consistency)
- Keep sections focused and digestible
- Aim for 3-5 paragraphs per section maximum

### 3. Visual Hierarchy
- **Lead Paragraph:** Larger text, cyan accent border
- **Section Headings (H2):** Bold, underlined with cyan gradient
- **Subsection Headings (H3):** Cyan color, medium weight
- **Body Text:** Regular size, optimal line height

### 4. Content Enhancement Elements

**Use Key Takeaways for:**
- Critical takeaways
- "Aha" moments
- Expert tips
- Industry secrets

**Use Stat Highlights for:**
- Impressive numbers
- ROI data
- Survey results
- Performance metrics

**Use Example Boxes for:**
- Case studies
- Real-world scenarios
- Client reviews
- Implementation examples

**Use Warning Boxes for:**
- Common mistakes
- Critical considerations
- Important caveats
- Risk factors

### 5. Lists Best Practices
- Use bullet lists for unordered items
- Use numbered lists for sequential processes
- Bold the first few words of each item
- Keep list items parallel in structure

### 6. Quotes and Testimonials
- Use for client testimonials
- Industry expert opinions
- Impactful statements
- Always include attribution

### 7. Readability Guidelines
- Paragraphs: 3-5 sentences maximum
- Sentences: Vary length, average 15-20 words
- Use transition words between sections
- Break up long content with visual elements
- White space is your friend

### 8. Brand Consistency
- Cyan (#00d4e6, #00bcd4, #00acc1) for accents
- Glass morphism effects in callouts
- Gradient accents for emphasis
- Consistent spacing and rhythm

### 9. Mobile Optimization
- All elements are responsive
- Comparison grids stack on mobile
- Text remains readable at all sizes
- Touch-friendly spacing

### 10. Accessibility
- Proper heading hierarchy
- Sufficient color contrast
- Descriptive link text
- Semantic HTML structure

## Common Article Types

### Thought Leadership Article
- Lead paragraph
- 3-4 main sections with H2 headings
- 2-3 key insights
- 1 stat highlight
- Conclusion with CTA

### How-To Guide
- Lead paragraph
- Numbered steps with H3 headings
- Example box showing results
- Warning box for common mistakes
- Resource list
- CTA

### Industry Analysis
- Lead paragraph with context
- Multiple sections with data
- Stat highlights
- Comparison grid (challenges vs solutions)
- Expert quotes
- Future outlook section
- CTA

### Case Study
- Lead paragraph (the challenge)
- Client background
- Solution implemented
- Results (multiple stat highlights)
- Key insights learned
- CTA for similar services

## Before Publishing Checklist
□ Lead paragraph is compelling and clear
□ All H2 headings have consistent formatting
□ H3 headings use cyan color
□ Lists use custom styling
□ At least 2-3 visual enhancement elements used
□ Proper paragraph breaks (not walls of text)
□ Mobile-responsive formatting
□ CTA at the end
□ Proofread for Studio Stills brand voice
□ All links work properly`;

  return (
    <div className="container mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-4xl mb-4">Article Content Formatter</h1>
        <p className="text-xl text-muted-foreground">
          Standardized HTML templates and styles for Studio Stills blog articles
        </p>
      </div>

      <Tabs defaultValue="template" className="w-full">
        <TabsList className="glass-light mb-6">
          <TabsTrigger value="template">HTML Template</TabsTrigger>
          <TabsTrigger value="styles">CSS Styles</TabsTrigger>
          <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
        </TabsList>

        <TabsContent value="template">
          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl">Standard Article Template</h2>
                <Button
                  onClick={() => copyToClipboard(standardTemplate)}
                  className="glass-accent-emerald"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Template
                    </>
                  )}
                </Button>
              </div>
              <p className="text-muted-foreground mb-6">
                Copy this template and use it as the foundation for all articles. Replace placeholder text with your content.
              </p>
              <pre className="glass-light p-6 rounded-xl overflow-x-auto text-sm">
                <code>{standardTemplate}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="styles">
          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl">CSS Styles</h2>
                <Button
                  onClick={() => copyToClipboard(cssStyles)}
                  className="glass-accent-emerald"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Styles
                    </>
                  )}
                </Button>
              </div>
              <p className="text-muted-foreground mb-6">
                Add these styles to your globals.css file to ensure consistent formatting across all articles.
              </p>
              <pre className="glass-light p-6 rounded-xl overflow-x-auto text-sm">
                <code>{cssStyles}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guidelines">
          <Card className="glass-white">
            <CardContent className="p-6">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed">
                  {formattingGuidelines}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-8 glass-accent-blue rounded-2xl p-8">
        <h3 className="text-2xl mb-4">How to Apply to Existing Articles</h3>
        <ol className="space-y-4 text-lg">
          <li>
            <strong>1. Copy the CSS Styles</strong> - Add the styles from the "CSS Styles" tab to your globals.css file
          </li>
          <li>
            <strong>2. Open Article Editor</strong> - Go to each article in the blog editor
          </li>
          <li>
            <strong>3. Restructure Content</strong> - Use the template structure and apply appropriate classes to existing content
          </li>
          <li>
            <strong>4. Add Visual Elements</strong> - Enhance with key insights, stat highlights, and callout boxes
          </li>
          <li>
            <strong>5. Preview & Publish</strong> - Check how it looks and make adjustments
          </li>
        </ol>
      </div>

      {onClose && (
        <div className="mt-8 text-center">
          <Button
            onClick={onClose}
            variant="outline"
            className="glass-light hover:glass-accent-emerald"
          >
            Close Formatter
          </Button>
        </div>
      )}
    </div>
  );
}

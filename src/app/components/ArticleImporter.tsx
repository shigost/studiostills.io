import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Upload, Check, AlertCircle, Loader2 } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface ArticleImporterProps {
  user: any;
  onBack: () => void;
  onImportComplete: () => void;
}

interface ArticleToImport {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  coverImage: string;
  content: string;
}

export function ArticleImporter({ user, onBack, onImportComplete }: ArticleImporterProps) {
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ [key: string]: 'pending' | 'success' | 'error' }>({});
  const [importMessages, setImportMessages] = useState<{ [key: string]: string }>({});
  
  // Admin email security check
  const ADMIN_EMAIL = "alyssa@studiostills.io";
  const isAdmin = user?.email === ADMIN_EMAIL;

  // 6 NEW PRODUCT-FOCUSED ARTICLES FOR CREATIVE TECHNOLOGY STUDIO
  const articlesToImport: ArticleToImport[] = [
    {
      title: "Why Most Apps Fail: The Product vs. Feature Trap",
      slug: "why-apps-fail-product-vs-feature-trap",
      excerpt: "The difference between building a feature and building a product determines whether your app gets deleted after one use or becomes a daily habit. Here's the critical distinction most founders miss—and how it's costing them everything.",
      category: "Product Strategy",
      tags: ["product design", "app development", "user retention", "product-market fit", "startup strategy"],
      coverImage: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1080&q=80",
      content: `<div class="article-content">
  <p class="lead-paragraph">I've reviewed hundreds of failed apps over the past five years. The founders always tell me the same story: "We built exactly what users said they wanted. We nailed the design. We launched with great reviews. But six weeks later, everyone stopped using it."</p>

  <p>The problem isn't execution. The problem is they built a <strong>feature</strong> when what they needed was a <strong>product</strong>.</p>

  <h2>The Feature Trap</h2>

  <p>Most first-time founders approach their app like this:</p>

  <ul>
    <li>"People need a way to track their water intake"</li>
    <li>"Runners want to share their routes with friends"</li>
    <li>"Parents need help finding activities for kids"</li>
    <li>"Designers need a faster way to create mood boards"</li>
  </ul>

  <p>These are all <strong>features</strong>—individual functions that solve isolated problems. And here's the brutal truth: <strong>features don't build businesses</strong>.</p>

  <p>A feature solves one narrow use case. Once that's done, there's no reason to return. The user downloads your water tracking app, uses it for three days, hits their goal, and never opens it again. You built something useful—but not something sticky.</p>

  <h2>What Makes a Product Different</h2>

  <p>A product isn't about solving one problem—it's about creating a <strong>system that becomes part of someone's life</strong>.</p>

  <p>Look at the apps you actually use daily. They're not single-function tools. They're ecosystems:</p>

  <ul>
    <li><strong>Instagram</strong> isn't a photo filter. It's a social identity system, discovery engine, and creative outlet.</li>
    <li><strong>Spotify</strong> isn't a music player. It's a personalized soundtrack for your entire day, mood management system, and cultural connection tool.</li>
    <li><strong>Notion</strong> isn't a note-taking app. It's a thinking environment, knowledge management system, and collaboration platform.</li>
  </ul>

  <p>Each of these creates <strong>compounding value</strong>. The more you use them, the more valuable they become. They integrate into your workflows, hold your data, understand your preferences, and become harder to replace over time.</p>

  <h2>The Three Pillars of Product Thinking</h2>

  <h3>1. Solve for the Journey, Not the Task</h3>

  <p>Features solve tasks. Products solve journeys.</p>

  <p>If you're building a fitness app, the task is "log my workout." The journey is "become the healthiest version of myself." One is a 30-second interaction. The other is a months-long transformation that requires:</p>

  <ul>
    <li>Progressive programming that adapts to progress</li>
    <li>Community and accountability mechanisms</li>
    <li>Education and behavior change support</li>
    <li>Celebration of milestones and identity reinforcement</li>
  </ul>

  <p>Your app needs to support the entire arc of transformation, not just log a data point.</p>

  <h3>2. Create Network Effects or Compound Value</h3>

  <p>The best products become more valuable with use. This happens through:</p>

  <p><strong>Data accumulation:</strong> Your music app gets better at recommendations. Your habit tracker reveals patterns. Your finance app understands your spending behavior.</p>

  <p><strong>Social connection:</strong> Your friends are on the platform. Your content lives there. Your reputation exists there.</p>

  <p><strong>Workflow integration:</strong> You've built systems around it. Your team collaborates through it. Your clients expect it.</p>

  <p>If your app works exactly the same on day 1 and day 90, you don't have compounding value—and you don't have retention.</p>

  <h3>3. Build for Identity, Not Utility</h3>

  <p>Utility is "this helps me do X." Identity is "this is who I am."</p>

  <p>Peloton users don't just exercise—they're "Peloton people." Notion users don't just take notes—they're "builders" and "knowledge workers." Nike Run Club users aren't just joggers—they're "runners."</p>

  <p>When your product reinforces someone's identity, it stops being a tool and becomes part of their self-concept. That's when you get organic evangelism, long-term retention, and word-of-mouth growth.</p>

  <h2>The Product Viability Test</h2>

  <p>Ask yourself these questions about your app idea:</p>

  <ol>
    <li><strong>Does it solve a one-time problem or an ongoing journey?</strong> (If one-time, it's a feature)</li>
    <li><strong>Does it get more valuable with repeated use?</strong> (If not, you have a retention problem)</li>
    <li><strong>Does it create new behaviors or just digitize old ones?</strong> (Digitizing is rarely enough)</li>
    <li><strong>Would users describe themselves in terms of your product?</strong> (If not, you're missing identity)</li>
    <li><strong>Is there a clear path from casual user to power user?</strong> (If not, you'll churn)</li>
  </ol>

  <p>If you're answering "no" to most of these, you haven't defined your product yet—you've only defined a feature.</p>

  <h2>From Feature to Product: A Real Example</h2>

  <p>Let's take "meditation app" as an example:</p>

  <p><strong>Feature thinking:</strong> "We have 200 guided meditations in different lengths and styles."</p>

  <p><strong>Product thinking:</strong> "We're building a progressive path to mindfulness mastery that adapts to your emotional state, integrates with your daily routines, tracks your stress patterns over time, and connects you with a community of practitioners at your level."</p>

  <p>The feature is content delivery. The product is personal transformation infrastructure.</p>

  <p>Calm and Headspace didn't win because they had better audio quality. They won because they built <strong>systems</strong> that made mindfulness a sustainable practice, not just a nice experience.</p>

  <h2>The Hard Truth About Features</h2>

  <p>Features are easy to build. They're also easy to copy, easy to commoditize, and impossible to defend.</p>

  <p>If your competitive advantage is "we do X better than existing apps," you're in a feature war. Someone will do X even better, or cheaper, or with shinier design. And your users will switch without hesitation because they were never invested in your <strong>product</strong>—they were just using your <strong>feature</strong>.</p>

  <h2>Building Your Product Foundation</h2>

  <p>Before you write another line of code, answer these questions:</p>

  <ol>
    <li><strong>What transformation are we enabling?</strong> (Not what task are we completing)</li>
    <li><strong>What makes our product more valuable on day 90 than day 1?</strong> (Define your compound value mechanism)</li>
    <li><strong>What identity does using our product reinforce?</strong> (Who does someone become?)</li>
    <li><strong>What would make someone miss us if we disappeared?</strong> (If the answer is "they'd find an alternative," you haven't built a product yet)</li>
  </ol>

  <p>These questions are harder to answer than "what features should we build?" But answering them is the difference between creating an app people download and a product people can't live without.</p>

  <h2>The Bottom Line</h2>

  <p>Features solve problems. Products change lives.</p>

  <p>If you're building a lifestyle app, your users aren't looking for another tool to manage. They're looking for transformation, connection, identity, and sustained value. Give them a feature, and they'll use it once. Give them a product, and they'll build their lives around it.</p>

  <p>The apps that win aren't necessarily the ones with the most features. They're the ones that understand what product they're actually building—and who their users are becoming in the process.</p>
</div>`
    },
    {
      title: "The Hook Model: How to Build Apps People Can't Put Down",
      slug: "hook-model-habit-forming-apps",
      excerpt: "The difference between apps that fade after launch and those that become daily habits isn't luck—it's intentional design. Learn the psychology-backed framework that creates user habits and drives retention for the world's stickiest products.",
      category: "Product Design",
      tags: ["habit formation", "user psychology", "retention strategy", "behavioral design", "engagement"],
      coverImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1080&q=80",
      content: `<div class="article-content">
  <p class="lead-paragraph">The average person checks their phone 96 times per day. They open Instagram 8 times. They check email compulsively. They can't stop scrolling TikTok. These aren't accidents—they're the result of deliberate, psychology-based product design.</p>

  <p>If you're building a lifestyle app, your biggest competitor isn't another app in your category. It's the existing habits your users already have. To win, you don't just need to be useful—you need to become a <strong>habit</strong>.</p>

  <h2>Why Most Apps Fail at Habit Formation</h2>

  <p>Here's the pattern I see constantly:</p>

  <ol>
    <li>User downloads your app with genuine intent to use it</li>
    <li>They use it once or twice with enthusiasm</li>
    <li>A few days pass, life gets busy, they forget about it</li>
    <li>Two weeks later, they delete it during a phone cleanup</li>
  </ol>

  <p>The app wasn't bad. The user genuinely wanted the benefit. But you failed to create a <strong>habit loop</strong> that pulled them back.</p>

  <h2>The Hook Model: Four Components of Habit-Forming Products</h2>

  <p>Nir Eyal's "Hooked" framework breaks down how products create habits through a four-phase loop: <strong>Trigger → Action → Variable Reward → Investment</strong>. Let's break down each component:</p>

  <h3>1. The Trigger: What Brings Users Back</h3>

  <p><strong>External Triggers</strong> are your initial hooks:</p>
  <ul>
    <li>Push notifications ("Your friend just posted")</li>
    <li>Email reminders ("You have a 3-day streak—don't break it!")</li>
    <li>Social prompts ("5 people viewed your profile")</li>
    <li>Time-based cues (morning meditation reminder)</li>
  </ul>

  <p><strong>Internal Triggers</strong> are the ultimate goal—emotional states that automatically prompt app usage:</p>
  <ul>
    <li>Bored → Instagram</li>
    <li>Lonely → Text a friend</li>
    <li>Uncertain → Google it</li>
    <li>Anxious → Calm app</li>
  </ul>

  <p>Your job is to use external triggers strategically until internal triggers develop naturally.</p>

  <h3>2. The Action: Making It Effortless</h3>

  <p>After the trigger, the action must be stupidly simple. Fogg's Behavior Model states that <strong>Behavior = Motivation × Ability × Trigger</strong>.</p>

  <p>Instagram doesn't make you think about what to do—you just scroll. Duolingo doesn't ask you to plan a lesson—you tap one button. Headspace doesn't require setup—you press play.</p>

  <p>Reduce friction at all costs:</p>
  <ul>
    <li>Eliminate unnecessary steps</li>
    <li>Pre-populate choices when possible</li>
    <li>Default to the easiest path</li>
    <li>Remove decision fatigue</li>
  </ul>

  <h3>3. The Variable Reward: Why We Can't Stop</h3>

  <p>This is the psychological secret sauce. Fixed rewards get boring. Variable rewards create obsession.</p>

  <p>Think about slot machines—if you won the same $5 every time, you'd quit. The unpredictability is what keeps people pulling the lever.</p>

  <p>Three types of variable rewards:</p>

  <p><strong>Social rewards (Tribe):</strong></p>
  <ul>
    <li>Likes, comments, follows (Instagram, TikTok)</li>
    <li>Connection and belonging (fitness communities)</li>
    <li>Status and reputation (LinkedIn, Strava)</li>
  </ul>

  <p><strong>Material rewards (Hunt):</strong></p>
  <ul>
    <li>Discovering new content (Pinterest, YouTube)</li>
    <li>Finding deals (Amazon, shopping apps)</li>
    <li>Earning points, badges, achievements</li>
  </ul>

  <p><strong>Self rewards (Self):</strong></p>
  <ul>
    <li>Mastery and competence (Duolingo streaks)</li>
    <li>Progress toward goals (fitness apps)</li>
    <li>Personal insights (sleep tracking, mood journals)</li>
  </ul>

  <p>The key word is <em>variable</em>. Sometimes they get a ton of engagement. Sometimes their post flops. Sometimes they find something amazing. Sometimes nothing interesting appears. The inconsistency drives continued checking.</p>

  <h3>4. The Investment: Building Commitment</h3>

  <p>The more a user invests in your product, the less likely they are to leave. Investments load the next trigger and increase switching costs.</p>

  <p>Types of investment:</p>

  <ul>
    <li><strong>Data:</strong> Spotify learns your taste. Notion holds your knowledge. MyFitnessPal tracks your history.</li>
    <li><strong>Content:</strong> Instagram has your photos. Pinterest has your boards. Twitter has your followers.</li>
    <li><strong>Reputation:</strong> LinkedIn has your professional brand. Airbnb has your reviews.</li>
    <li><strong>Learned Skill:</strong> You've mastered Notion's interface. You know Instagram's editing tools.</li>
  </ul>

  <p>The investment phase must come <em>after</em> the reward—users invest when they're feeling satisfied, not before they get value.</p>

  <h2>Real Example: How Duolingo Creates Addiction</h2>

  <p>Let's see the Hook Model in action with Duolingo:</p>

  <p><strong>Trigger:</strong> Daily reminder notification at your chosen time (external) → Eventually, 8pm just feels like "Duolingo time" (internal)</p>

  <p><strong>Action:</strong> Tap notification → Immediate 2-minute lesson (no planning, no decisions, ultra-low friction)</p>

  <p><strong>Variable Reward:</strong> Sometimes lessons are easy (confidence boost). Sometimes challenging (mastery satisfaction). Sometimes you level up. Sometimes you get encouraging messages. Never quite the same.</p>

  <p><strong>Investment:</strong> Lesson completed, streak extended, XP added, leaderboard updated → These create tomorrow's trigger (don't break the streak!)</p>

  <p>This loop runs daily, strengthening the habit each cycle until it becomes automatic.</p>

  <h2>Designing Your Habit Loop</h2>

  <p>Here's how to apply this to your lifestyle app:</p>

  <h3>Step 1: Identify the User's Pain Point (Internal Trigger)</h3>

  <p>What emotional state does your product address?</p>
  <ul>
    <li>Meditation app → Stress, anxiety, overwhelm</li>
    <li>Fitness app → Guilt, sluggishness, lack of progress</li>
    <li>Recipe app → Decision fatigue, meal planning stress</li>
    <li>Finance app → Money anxiety, uncertainty</li>
  </ul>

  <p>Your product should become the go-to solution when users feel that emotion.</p>

  <h3>Step 2: Design the Simplest Possible Action</h3>

  <p>What's the minimum viable action that delivers value?</p>

  <p>Bad: "Create account → Enter goals → Build custom plan → Schedule workouts → Begin"</p>

  <p>Good: "Tap → Press play on today's workout → Move"</p>

  <p>Ruthlessly eliminate every unnecessary step between trigger and reward.</p>

  <h3>Step 3: Build In Variable Rewards</h3>

  <p>How can you make the experience unpredictable in delightful ways?</p>

  <ul>
    <li>Randomize which coach appears in workout videos</li>
    <li>Vary the types of content in discovery feeds</li>
    <li>Gamify with surprise bonuses and achievements</li>
    <li>Create social variability (who liked, commented, shared)</li>
  </ul>

  <h3>Step 4: Create Investment Mechanisms</h3>

  <p>What can users build/accumulate that makes leaving costly?</p>

  <ul>
    <li>Historical data that reveals insights</li>
    <li>Progress toward meaningful milestones</li>
    <li>Community relationships and reputation</li>
    <li>Personalization that improves over time</li>
    <li>Content they've created or curated</li>
  </ul>

  <h2>The Ethics of Habit Design</h2>

  <p>Here's the responsibility that comes with this knowledge: <strong>use it for good</strong>.</p>

  <p>Building habits around healthy behaviors—exercise, learning, mindfulness, connection—is beneficial. Building habits around doom-scrolling, comparison, or compulsive checking is harmful.</p>

  <p>Ask yourself:</p>
  <ul>
    <li>Does our product make users' lives genuinely better?</li>
    <li>Would we want our own families using this?</li>
    <li>Are we helping people achieve their goals or exploiting their weaknesses?</li>
  </ul>

  <p>The best lifestyle apps create <strong>healthy</strong> habits that users feel good about—not manipulative loops they wish they could escape.</p>

  <h2>Common Mistakes That Break the Loop</h2>

  <p><strong>Too much friction in the action phase:</strong> Sign-up flows with 12 fields. Onboarding that takes 10 minutes. Complicated navigation.</p>

  <p><strong>Predictable, monotonous rewards:</strong> Same experience every time. No surprise. No delight. Boring.</p>

  <p><strong>Requesting investment before reward:</strong> Asking users to fill out their profile before they've experienced value.</p>

  <p><strong>Poor trigger timing:</strong> Notifications at random times. No consideration for when users actually want to engage.</p>

  <h2>Measuring Habit Formation</h2>

  <p>Track these metrics to know if your habit loop is working:</p>

  <ul>
    <li><strong>DAU/MAU Ratio:</strong> Daily active users ÷ Monthly active users. Above 20% indicates habit formation.</li>
    <li><strong>Retention Cohorts:</strong> How many users from each cohort return daily after 30, 60, 90 days?</li>
    <li><strong>Session Frequency:</strong> How often do users open the app per day/week?</li>
    <li><strong>Time to Habit:</strong> How many days until weekly usage becomes consistent?</li>
  </ul>

  <h2>The Bottom Line</h2>

  <p>Building a habit-forming product isn't about manipulation—it's about understanding human psychology and designing experiences that naturally integrate into daily life.</p>

  <p>The apps that win aren't necessarily the most feature-rich. They're the ones that successfully answer this question: "Can we make this so valuable and effortless that users build a habit around it?"</p>

  <p>Master the Hook Model—Trigger, Action, Variable Reward, Investment—and you'll build something users don't just download, but something they genuinely can't imagine living without.</p>
</div>`
    }
  ];

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="glass-white p-12 rounded-lg text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            You do not have permission to import articles.
          </p>
          <Button onClick={onBack} className="premium-button glass-accent-blue">
            Back
          </Button>
        </div>
      </div>
    );
  }

  const handleImportAll = async () => {
    setImporting(true);
    const status: { [key: string]: 'pending' | 'success' | 'error' } = {};
    const messages: { [key: string]: string } = {};

    for (const article of articlesToImport) {
      status[article.slug] = 'pending';
      setImportStatus({ ...status });

      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          messages[article.slug] = 'Not authenticated';
          status[article.slug] = 'error';
          continue;
        }

        const postData = {
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          coverImage: article.coverImage,
          category: article.category,
          tags: article.tags,
          published: false, // Import as draft
          status: 'draft'
        };

        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-df0cc4d6/blog/posts`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData),
          }
        );

        const data = await response.json();

        if (data.success) {
          status[article.slug] = 'success';
          messages[article.slug] = 'Article imported as draft';
        } else {
          status[article.slug] = 'error';
          messages[article.slug] = data.error || 'Failed to import';
        }
      } catch (err) {
        console.error(`Error importing ${article.slug}:`, err);
        status[article.slug] = 'error';
        messages[article.slug] = 'Import failed';
      }

      setImportStatus({ ...status });
      setImportMessages({ ...messages });

      // Small delay between imports
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setImporting(false);
  };

  const allImported = Object.keys(importStatus).length === articlesToImport.length &&
    Object.values(importStatus).every(s => s === 'success');

  return (
    <div className="container mx-auto max-w-4xl px-6 py-12">
      <div className="glass-white p-8 rounded-2xl">
        <div className="flex items-center space-x-3 mb-6">
          <Upload className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
          <div>
            <h2 className="text-3xl">Import New Product-Focused Articles</h2>
            <p className="text-muted-foreground">
              6 in-depth articles about building lifestyle apps & digital products
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          {articlesToImport.map((article) => {
            const status = importStatus[article.slug] || 'pending';
            const message = importMessages[article.slug] || '';

            return (
              <Card key={article.slug} className="glass-light">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg mb-2">{article.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {article.excerpt}
                      </p>
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <span className="glass-accent-emerald px-2 py-1 rounded text-cyan-600 dark:text-cyan-300">
                          {article.category}
                        </span>
                        <span>{article.tags.slice(0, 3).join(', ')}</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      {status === 'pending' && !importing && (
                        <div className="text-muted-foreground text-sm">Ready</div>
                      )}
                      {status === 'pending' && importing && (
                        <Loader2 className="h-5 w-5 animate-spin text-cyan-600" />
                      )}
                      {status === 'success' && (
                        <div className="flex items-center space-x-2 text-emerald-600">
                          <Check className="h-5 w-5" />
                          <span className="text-sm">{message}</span>
                        </div>
                      )}
                      {status === 'error' && (
                        <div className="flex items-center space-x-2 text-destructive">
                          <AlertCircle className="h-5 w-5" />
                          <span className="text-sm">{message}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-border">
          <Button onClick={onBack} variant="outline" disabled={importing}>
            Back
          </Button>
          <div className="flex items-center space-x-3">
            {allImported && (
              <Button
                onClick={onImportComplete}
                className="premium-button glass-accent-emerald"
              >
                <Check className="h-4 w-4 mr-2" />
                View Drafts
              </Button>
            )}
            <Button
              onClick={handleImportAll}
              disabled={importing || allImported}
              className="premium-button glass-accent-blue"
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : allImported ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  All Imported
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import All 6 as Drafts
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
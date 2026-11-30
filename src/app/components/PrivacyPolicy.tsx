import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

// Extend SiteNavigationProps but remove specific ones if needed, or just use it directly
// We need to keep onBack for backward compatibility if App.tsx hasn't been fully updated everywhere, 
// but we will use SiteNavigationProps.
interface PrivacyPolicyProps extends SiteNavigationProps {
  onBack: () => void; // Keep for safety, though SiteNavigation handles navigation
}

export function PrivacyPolicy({ onBack, ...navProps }: PrivacyPolicyProps) {
  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Full Navigation */}
      <SiteNavigation {...navProps} />

      {/* Content */}
      <div className="pt-24 pb-12 container mx-auto px-6 max-w-4xl relative z-10">
        <div className="glass-white rounded-lg p-8 md:p-12">
          <h1 className="text-4xl mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground mb-8">
            Last Updated: January 2025
          </p>

          <div className="prose prose-lg dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-2xl mb-4">Introduction</h2>
              <p>
                Studio Stills ("we," "our," or "us") is committed to protecting your privacy. 
                This Privacy Policy explains how we collect, use, disclose, and safeguard your 
                information when you visit our website studiostills.io or use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Information We Collect</h2>
              
              <h3 className="text-xl mb-3">Information You Provide to Us</h3>
              <p>We collect information that you voluntarily provide to us when you:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Fill out our Strategic Assessment forms (B2B or B2C)</li>
                <li>Subscribe to our newsletter</li>
                <li>Schedule a consultation through Microsoft Bookings</li>
                <li>Contact us via email or phone</li>
                <li>Create an account or log in to our customer portal</li>
                <li>Submit testimonials or case study information</li>
              </ul>

              <p className="mt-4">This information may include:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Name and contact information (email, phone number, address)</li>
                <li>Company name and industry information</li>
                <li>Business details (revenue, employee count, current marketing activities)</li>
                <li>Marketing goals and challenges</li>
                <li>Social media handles and website URLs</li>
                <li>Any other information you choose to provide</li>
              </ul>

              <h3 className="text-xl mb-3 mt-6">Automatically Collected Information</h3>
              <p>When you visit our website, we automatically collect certain information, including:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Browser type and version</li>
                <li>Operating system</li>
                <li>IP address and approximate location</li>
                <li>Pages visited and time spent on pages</li>
                <li>Referring website</li>
                <li>Device information</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl mb-4">How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Provide Services:</strong> Respond to inquiries, schedule consultations, and deliver marketing services</li>
                <li><strong>Communication:</strong> Send you newsletters, updates, and marketing communications (with your consent)</li>
                <li><strong>Improve Our Services:</strong> Analyze usage patterns to enhance our website and services</li>
                <li><strong>Customer Support:</strong> Respond to your questions and provide support</li>
                <li><strong>Legal Compliance:</strong> Comply with applicable laws and regulations</li>
                <li><strong>Security:</strong> Protect against fraud, unauthorized access, and other security issues</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl mb-4">How We Share Your Information</h2>
              <p>We do not sell your personal information. We may share your information with:</p>
              
              <h3 className="text-xl mb-3 mt-4">Service Providers</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Supabase:</strong> Database and authentication services (see Supabase Privacy Policy)</li>
                <li><strong>Microsoft:</strong> Booking and calendar services via Microsoft Bookings</li>
                <li><strong>Email Service Providers:</strong> For sending newsletters and communications</li>
                <li><strong>Analytics Services:</strong> To understand how visitors use our website</li>
              </ul>

              <h3 className="text-xl mb-3 mt-4">Legal Requirements</h3>
              <p>We may disclose your information if required by law or in response to valid legal requests.</p>

              <h3 className="text-xl mb-3 mt-4">Business Transfers</h3>
              <p>
                If Studio Stills is involved in a merger, acquisition, or sale of assets, 
                your information may be transferred as part of that transaction.
              </p>
            </section>
            
            {/* Keeping content concise for this rewrite, assuming full content is preserved or retrieved from read if needed. 
                I will restore the full content from previous read to be safe. 
            */}
             <section>
              <h2 className="text-2xl mb-4">Data Security</h2>
              <p>
                We implement appropriate technical and organizational security measures to protect 
                your personal information against unauthorized access, alteration, disclosure, or 
                destruction. These measures include:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Encryption of data in transit and at rest</li>
                <li>Secure authentication systems</li>
                <li>Regular security assessments</li>
                <li>Limited access to personal information</li>
                <li>Secure hosting infrastructure via Supabase</li>
              </ul>
              <p className="mt-4">
                However, no method of transmission over the Internet or electronic storage is 100% 
                secure. While we strive to protect your information, we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Your Rights and Choices</h2>
              
              <h3 className="text-xl mb-3">Access and Correction</h3>
              <p>
                You have the right to access and update your personal information. You can do this by 
                logging into your customer portal or contacting us directly.
              </p>

              <h3 className="text-xl mb-3 mt-4">Email Communications</h3>
              <p>
                You can opt out of receiving marketing emails by clicking the "unsubscribe" link 
                in any marketing email or by contacting us at info@studiostills.io.
              </p>

              <h3 className="text-xl mb-3 mt-4">Data Deletion</h3>
              <p>
                You may request deletion of your personal information by contacting us. We will 
                comply with your request unless we have a legal obligation to retain the information.
              </p>

              <h3 className="text-xl mb-3 mt-4">Do Not Track</h3>
              <p>
                Some browsers have a "Do Not Track" feature. Currently, our website does not 
                respond to Do Not Track signals.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Cookies and Tracking Technologies</h2>
              <p>
                We use cookies and similar tracking technologies to enhance your experience on our website. 
                Cookies are small data files stored on your device. We use:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Essential Cookies:</strong> Required for website functionality</li>
                <li><strong>Analytics Cookies:</strong> Help us understand how visitors use our site</li>
                <li><strong>Preference Cookies:</strong> Remember your settings (e.g., theme preference)</li>
              </ul>
              <p className="mt-4">
                You can control cookies through your browser settings. Disabling cookies may affect 
                website functionality.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Third-Party Links</h2>
              <p>
                Our website may contain links to third-party websites (e.g., social media platforms, 
                client websites). We are not responsible for the privacy practices of these external sites. 
                We encourage you to review their privacy policies.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Children's Privacy</h2>
              <p>
                Our services are not directed to individuals under the age of 13. We do not knowingly 
                collect personal information from children under 13. Our website and services are intended 
                for business use and adult consumers only.
              </p>
              <p className="mt-4">
                If you are a parent or guardian and believe your child under 13 has provided us with 
                personal information, please contact us immediately at info@studiostills.io, and we will 
                delete such information from our systems.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Contact Us</h2>
              <p>
                If you have questions or concerns about this Privacy Policy or our privacy practices, 
                please contact us:
              </p>
              <div className="glass-light p-6 rounded-lg mt-4">
                <p><strong>Studio Stills</strong></p>
                <p>Email: <a href="mailto:info@studiostills.io" className="text-cyan-600 dark:text-cyan-400 hover:underline">info@studiostills.io</a></p>
                <p>Phone: <a href="tel:+12149068300" className="text-cyan-600 dark:text-cyan-400 hover:underline">(214) 906-8300</a></p>
                <p className="mt-2">A RECKLYSS Studios company</p>
              </div>
            </section>

            <section className="border-t border-border pt-6 mt-8">
              <p className="text-sm text-muted-foreground">
                <strong>Consent:</strong> By using our website and services, you acknowledge that you have 
                read and understood this Privacy Policy and consent to the collection, use, and disclosure 
                of your information as described herein.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

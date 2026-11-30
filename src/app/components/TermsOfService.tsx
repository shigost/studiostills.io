import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";

// Extend SiteNavigationProps
interface TermsOfServiceProps extends SiteNavigationProps {
  onBack: () => void;
}

export function TermsOfService({ onBack, ...navProps }: TermsOfServiceProps) {
  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Full Navigation */}
      <SiteNavigation {...navProps} />

      {/* Content */}
      <div className="pt-24 pb-12 container mx-auto px-6 max-w-4xl relative z-10">
        <div className="glass-white rounded-lg p-8 md:p-12">
          <h1 className="text-4xl mb-4">Terms of Service</h1>
          <p className="text-muted-foreground mb-8">
            Last Updated: January 2025
          </p>

          <div className="prose prose-lg dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-2xl mb-4">Agreement to Terms</h2>
              <p>
                By accessing or using the Studio Stills website (studiostills.io) and services, 
                you agree to be bound by these Terms of Service. If you do not agree to these terms, 
                please do not use our website or services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Services Description</h2>
              <p>
                Studio Stills is a creative technology studio providing app design and development, 
                product strategy, brand development, and growth systems primarily for lifestyle apps, 
                digital products, and consumer-facing platforms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Use of Website</h2>
              
              <h3 className="text-xl mb-3">Permitted Use</h3>
              <p>You may use our website for lawful purposes only. You agree not to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on intellectual property rights</li>
                <li>Transmit harmful code, viruses, or malicious software</li>
                <li>Attempt unauthorized access to our systems</li>
                <li>Interfere with the proper functioning of the website</li>
                <li>Harvest or collect user information without consent</li>
                <li>Use automated systems to access the website without permission</li>
              </ul>

              <h3 className="text-xl mb-3 mt-4">Account Security</h3>
              <p>
                If you create an account, you are responsible for maintaining the confidentiality of 
                your login credentials and for all activities under your account. You must notify us 
                immediately of any unauthorized access or security breach.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Intellectual Property</h2>
              
              <h3 className="text-xl mb-3">Our Content</h3>
              <p>
                All content on this website, including text, graphics, logos, images, audio clips, 
                video, and software, is the property of Studio Stills or its licensors and is 
                protected by copyright, trademark, and other intellectual property laws.
              </p>

              <h3 className="text-xl mb-3 mt-4">Your Content</h3>
              <p>
                When you submit content to us (e.g., through forms, testimonials, or communications), 
                you grant us a non-exclusive, royalty-free license to use, reproduce, and display 
                that content for business purposes, including marketing and case studies (with your 
                explicit consent for public use).
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Client Services</h2>
              
              <h3 className="text-xl mb-3">Service Agreements</h3>
              <p>
                Specific services provided to clients will be governed by separate written agreements. 
                These Terms of Service supplement but do not replace client service agreements.
              </p>

              <h3 className="text-xl mb-3 mt-4">Payment Terms</h3>
              <p>
                Payment terms for services will be specified in client agreements. Generally:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Invoices are due within 30 days unless otherwise specified</li>
                <li>Late payments may incur interest charges</li>
                <li>Services may be suspended for non-payment</li>
                <li>All fees are non-refundable unless explicitly stated otherwise</li>
              </ul>

              <h3 className="text-xl mb-3 mt-4">Client Responsibilities</h3>
              <p>Clients agree to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Provide timely feedback and approvals</li>
                <li>Supply necessary materials, access, and information</li>
                <li>Communicate changes or concerns promptly</li>
                <li>Comply with applicable laws and regulations</li>
                <li>Respect intellectual property rights</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Disclaimers and Limitations of Liability</h2>
              
              <h3 className="text-xl mb-3">No Guarantees</h3>
              <p>
                While we strive to provide excellent services, we do not guarantee specific results, 
                including but not limited to:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Increases in revenue, leads, or sales</li>
                <li>Search engine rankings or website traffic</li>
                <li>Social media engagement or follower growth</li>
                <li>Specific ROI or marketing performance metrics</li>
              </ul>

              <h3 className="text-xl mb-3 mt-4">Website "As Is"</h3>
              <p>
                Our website is provided "as is" without warranties of any kind, either express or implied, 
                including but not limited to warranties of merchantability, fitness for a particular purpose, 
                or non-infringement.
              </p>

              <h3 className="text-xl mb-3 mt-4">Limitation of Liability</h3>
              <p>
                To the maximum extent permitted by law, Studio Stills shall not be liable for any indirect, 
                incidental, special, consequential, or punitive damages, including but not limited to loss 
                of profits, data, or business opportunities, arising from:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Use or inability to use our website or services</li>
                <li>Unauthorized access to your data</li>
                <li>Errors or omissions in content</li>
                <li>Third-party actions or content</li>
              </ul>
              <p className="mt-4">
                In no event shall our total liability exceed the amount paid by you for services in the 
                twelve (12) months preceding the claim.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Indemnification</h2>
              <p>
                You agree to indemnify, defend, and hold harmless Studio Stills, its affiliates 
                (including RECKLYSS Studios), officers, directors, employees, and agents from any claims, 
                liabilities, damages, losses, and expenses (including reasonable attorneys' fees) arising 
                from:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Your use of our website or services</li>
                <li>Your violation of these Terms of Service</li>
                <li>Your violation of any third-party rights</li>
                <li>Content you submit to us</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Third-Party Services</h2>
              <p>
                Our website may integrate with or link to third-party services, including:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Microsoft Bookings (scheduling)</li>
                <li>Supabase (database and authentication)</li>
                <li>Social media platforms</li>
                <li>Analytics services</li>
              </ul>
              <p className="mt-4">
                We are not responsible for the content, privacy policies, or practices of third-party 
                services. Your use of third-party services is subject to their own terms and conditions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Termination</h2>
              
              <h3 className="text-xl mb-3">Grounds for Termination</h3>
              <p>
                We reserve the right to suspend or terminate your access to our website or services at 
                any time, with or without notice, for any reason, including but not limited to:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Violation of these Terms of Service or our Privacy Policy</li>
                <li>Non-payment for services after 30 days past due</li>
                <li>Fraudulent or illegal activity</li>
                <li>Abusive, threatening, or harassing behavior toward our team or other users</li>
                <li>Providing false or misleading information</li>
                <li>Unauthorized access to systems or data</li>
                <li>Use of our services for spam, malware distribution, or other malicious purposes</li>
                <li>Repeated violations of our acceptable use policies</li>
                <li>Failure to respond to communications regarding account issues</li>
              </ul>

              <h3 className="text-xl mb-3 mt-4">Termination Process</h3>
              <p>
                For non-critical violations, we will typically:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>Issue a warning and opportunity to correct the violation</li>
                <li>Suspend access temporarily while investigating</li>
                <li>Provide 48 hours notice before permanent termination (when possible)</li>
              </ul>
              <p className="mt-4">
                For critical violations (fraud, illegal activity, security threats), we reserve the 
                right to terminate immediately without notice.
              </p>

              <h3 className="text-xl mb-3 mt-4">Effects of Termination</h3>
              <p>
                Upon termination:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>Your right to use our website and services will immediately cease</li>
                <li>Your account and associated data may be deleted</li>
                <li>Outstanding invoices become immediately due and payable</li>
                <li>You must cease using any proprietary materials, processes, or intellectual property</li>
                <li>Confidentiality obligations continue indefinitely</li>
                <li>You may request a copy of your data within 30 days of termination</li>
              </ul>
              <p className="mt-4">
                Provisions regarding intellectual property, confidentiality, disclaimers, limitations 
                of liability, and dispute resolution will survive termination.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Force Majeure</h2>
              <p>
                Studio Stills shall not be liable for any failure or delay in performance due to 
                circumstances beyond our reasonable control, including but not limited to:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-4">
                <li>Acts of God (natural disasters, severe weather, pandemics)</li>
                <li>War, terrorism, civil unrest, or government actions</li>
                <li>Labor disputes or strikes</li>
                <li>Failure of third-party services (hosting, internet, utilities)</li>
                <li>Cyberattacks or security breaches affecting third-party infrastructure</li>
                <li>Any other events beyond our reasonable control</li>
              </ul>
              <p className="mt-4">
                In the event of force majeure, we will make reasonable efforts to notify affected 
                clients and resume services as quickly as possible. Service timelines may be extended 
                by the duration of the force majeure event.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Confidentiality</h2>
              <p>
                Both parties agree to maintain the confidentiality of proprietary information shared 
                during the course of business. This includes:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Business strategies and financial information</li>
                <li>Customer data and lists</li>
                <li>Proprietary processes and methodologies</li>
                <li>Non-public marketing materials and campaigns</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Dispute Resolution</h2>
              
              <h3 className="text-xl mb-3">Informal Resolution</h3>
              <p>
                Before pursuing formal action, parties agree to attempt to resolve disputes informally 
                by contacting info@studiostills.io.
              </p>

              <h3 className="text-xl mb-3 mt-4">Governing Law</h3>
              <p>
                These Terms of Service shall be governed by and construed in accordance with the laws 
                of the State of Texas, without regard to its conflict of law provisions.
              </p>

              <h3 className="text-xl mb-3 mt-4">Jurisdiction</h3>
              <p>
                Any legal action or proceeding arising under these terms shall be brought exclusively 
                in the state or federal courts located in Dallas County, Texas, and you consent to 
                personal jurisdiction in such courts.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Changes to Terms</h2>
              <p>
                We reserve the right to modify these Terms of Service at any time. Changes will be 
                effective immediately upon posting to this page with an updated "Last Updated" date. 
                Your continued use of our website or services after changes constitutes acceptance of 
                the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Severability</h2>
              <p>
                If any provision of these Terms of Service is found to be invalid or unenforceable, 
                the remaining provisions will continue in full force and effect.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Entire Agreement</h2>
              <p>
                These Terms of Service, together with our Privacy Policy and any separate client service 
                agreements, constitute the entire agreement between you and Studio Stills regarding use 
                of our website and services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl mb-4">Contact Information</h2>
              <p>
                If you have questions about these Terms of Service, please contact us:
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
                <strong>Acknowledgment:</strong> By using our website and services, you acknowledge that 
                you have read, understood, and agree to be bound by these Terms of Service.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

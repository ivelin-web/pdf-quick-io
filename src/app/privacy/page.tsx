import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
          
          <p className="text-muted-foreground mb-8">
            Last updated: January 13, 2025
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Overview</h2>
              <p>
                PDFQuick.io is committed to protecting your privacy. This Privacy Policy explains how we handle your information when you use our PDF processing tools.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Data Processing</h2>
              <p>
                <strong>Client-Side Processing:</strong> All PDF processing happens locally in your browser. Your files are never uploaded to our servers or transmitted over the internet during processing.
              </p>
              <p>
                <strong>No File Storage:</strong> We do not store, save, or retain any of your PDF files or their contents. Files remain on your device at all times.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Information We Collect</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Analytics Data:</strong> We may collect anonymous usage statistics to improve our service, such as page views and feature usage.</li>
                <li><strong>Technical Information:</strong> Basic technical information like browser type and device information for compatibility purposes.</li>
                <li><strong>No Personal Data:</strong> We do not collect personal information, email addresses, or account data as our service requires no registration.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Cookies</h2>
              <p>
                We use minimal cookies for essential website functionality and anonymous analytics. No cookies are used to track personal information or behavior across websites.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Third-Party Services</h2>
              <p>
                Our website may use third-party services for analytics and hosting. These services have their own privacy policies and data handling practices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Data Security</h2>
              <p>
                Since all processing happens locally in your browser, your files never leave your device. This provides the highest level of security and privacy for your documents.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
              <p>
                Since we don&apos;t collect or store personal data, there is no personal information to access, modify, or delete. You maintain complete control over your files at all times.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Contact</h2>
              <p>
                If you have questions about this Privacy Policy, please contact us through our website.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
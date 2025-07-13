import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
          
          <p className="text-muted-foreground mb-8">
            Last updated: January 13, 2025
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Acceptance of Terms</h2>
              <p>
                By accessing and using PDFQuick.io, you accept and agree to be bound by the terms and provision of this agreement.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Service Description</h2>
              <p>
                PDFQuick.io provides web-based PDF processing tools including merge, split, compress, rotate, watermark, and conversion services. All processing is performed client-side in your browser.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">User Responsibilities</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>You are responsible for the content of files you process through our service</li>
                <li>You must not use our service for any illegal or unauthorized purpose</li>
                <li>You must not process files that contain malicious software or illegal content</li>
                <li>You are responsible for ensuring you have the right to process any files you upload</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Service Availability</h2>
              <p>
                We strive to maintain high availability but do not guarantee uninterrupted service. The service is provided &quot;as is&quot; without warranties of any kind.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
              <p>
                The PDFQuick.io website, design, and code are proprietary. You retain all rights to your files and documents processed through our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Limitation of Liability</h2>
              <p>
                PDFQuick.io and its operators shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from the use of our service. Use of this service is at your own risk.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">File Processing</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>All file processing occurs locally in your browser</li>
                <li>We do not store, access, or retain your files</li>
                <li>You are responsible for backing up your original files</li>
                <li>File size limits may apply for optimal performance</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Prohibited Uses</h2>
              <p>
                You may not use our service to:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Process copyrighted material without permission</li>
                <li>Distribute malware or malicious content</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Attempt to circumvent security measures</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Modifications</h2>
              <p>
                We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. Continued use of the service constitutes acceptance of modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Termination</h2>
              <p>
                We may terminate or suspend access to our service immediately, without prior notice, for any reason whatsoever, including breach of these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Governing Law</h2>
              <p>
                These Terms shall be interpreted and governed by applicable law. Any disputes shall be resolved in the appropriate jurisdiction.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
              <p>
                If you have any questions about these Terms of Service, please contact us through our website.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
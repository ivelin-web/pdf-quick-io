"use client";

import { Shield, Lock, Clock, Users, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function TrustBadges() {
  return (
    <section className="py-20 bg-gradient-to-t from-muted/30 to-background border-t">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 px-4 py-2">
            <CheckCircle className="h-3 w-3 mr-2" />
            Trusted Worldwide
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Security & Privacy First
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of professionals who trust PDFQuick.io for secure document processing
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="group text-center p-6 rounded-2xl hover:bg-background/50 transition-all">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-green-500/10 to-green-600/20 flex items-center justify-center group-hover:scale-110 transition-transform border border-green-500/20">
              <Shield className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">256-bit Encryption</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Bank-level security for all your documents
            </p>
          </div>

          <div className="group text-center p-6 rounded-2xl hover:bg-background/50 transition-all">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/20 flex items-center justify-center group-hover:scale-110 transition-transform border border-blue-500/20">
              <Lock className="h-10 w-10 text-blue-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">100% Private</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Files processed locally, never uploaded
            </p>
          </div>

          <div className="group text-center p-6 rounded-2xl hover:bg-background/50 transition-all">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform border border-purple-500/20">
              <Clock className="h-10 w-10 text-purple-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Auto-Delete</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Files automatically deleted after processing
            </p>
          </div>

          <div className="group text-center p-6 rounded-2xl hover:bg-background/50 transition-all">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-500/10 to-orange-600/20 flex items-center justify-center group-hover:scale-110 transition-transform border border-orange-500/20">
              <Users className="h-10 w-10 text-orange-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Growing Community</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Trusted by professionals worldwide
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center px-8 py-4 rounded-2xl bg-primary/5 border border-primary/20">
            <p className="text-lg font-medium text-primary">
              &ldquo;Professional PDF tools without the enterprise price&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Zap, Shield, Clock, Star } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
      
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-4xl mx-auto">
          {/* Social proof badge */}
          <div className="flex justify-center mb-8">
            <Badge variant="secondary" className="px-4 py-2 text-sm font-medium">
              <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
              Trusted by 50,000+ professionals worldwide
            </Badge>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight">
            <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
              Professional PDF tools
            </span>
            <span className="block text-4xl md:text-6xl mt-2">
              <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                without the enterprise price
              </span>
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
            Transform your PDFs instantly with our lightning-fast tools. 
            <span className="text-foreground font-medium">No registration. No limits. No bullshit.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button asChild size="lg" className="text-lg px-10 py-6 h-auto font-semibold shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <a href="/process">
                Start Processing Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-10 py-6 h-auto font-medium cursor-pointer">
              <a href="#tools">
                See Tools
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <div className="group flex flex-col items-center text-center p-6 rounded-2xl hover:bg-muted/30 transition-colors">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold mb-3">Lightning Fast</h3>
              <p className="text-muted-foreground leading-relaxed">
                Process files in seconds with our optimized client-side technology
              </p>
            </div>
            
            <div className="group flex flex-col items-center text-center p-6 rounded-2xl hover:bg-muted/30 transition-colors">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-green-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-bold mb-3">100% Private</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your files never leave your browser. Zero server uploads, maximum privacy
              </p>
            </div>
            
            <div className="group flex flex-col items-center text-center p-6 rounded-2xl hover:bg-muted/30 transition-colors">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold mb-3">No Limits</h3>
              <p className="text-muted-foreground leading-relaxed">
                Process unlimited files of any size without restrictions or watermarks
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
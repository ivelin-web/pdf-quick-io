"use client";

import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 cursor-pointer">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
              <FileText className="h-4 w-4" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              PDFQuick.io
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#tools" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer">
              Tools
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer">
              Pricing
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex cursor-pointer">
              Sign In
            </Button>
            <Button asChild size="sm" className="font-medium cursor-pointer">
              <a href="/process">
                Get Started Free
              </a>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
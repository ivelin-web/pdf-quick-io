"use client";

import { FileText, Heart } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-muted/20">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
          <Link href="/" className="flex items-center space-x-3 cursor-pointer">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
              <FileText className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold">PDFQuick.io</span>
          </Link>

          <div className="flex items-center space-x-8 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors cursor-pointer">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors cursor-pointer">Terms</a>
            <a href="#" className="hover:text-primary transition-colors cursor-pointer">Support</a>
          </div>
        </div>

        <div className="border-t pt-8 mt-8 text-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center space-x-1">
            <span>© 2024 PDFQuick.io. Built with</span>
            <Heart className="h-3 w-3 text-red-500 fill-current" />
            <span>for productivity.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
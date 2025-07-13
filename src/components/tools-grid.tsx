"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Scissors, 
  Archive, 
  RotateCw, 
  Image, 
  Lock,
  Download
} from "lucide-react";
import { PDF_TOOLS } from "@/types/pdf";

const iconMap = {
  FileText,
  Scissors,
  Archive,
  RotateCw,
  Image,
  Lock,
  FileOutput: Download
};

export function ToolsGrid() {
  return (
    <section id="tools" className="py-24 bg-gradient-to-b from-muted/20 to-background">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            All PDF Tools You Need
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Choose from our comprehensive suite of PDF processing tools. 
            Each tool is optimized for speed, quality, and ease of use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PDF_TOOLS.map((tool) => {
            const IconComponent = iconMap[tool.icon as keyof typeof iconMap] || FileText;
            
            return (
              <a key={tool.id} href="/process">
                <Card 
                  className="group relative hover:shadow-2xl transition-all duration-300 cursor-pointer border-border/50 hover:border-primary/30 hover:-translate-y-1 bg-background/50 backdrop-blur-sm"
                >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-lg" />
                
                <CardHeader className="pb-4 relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center group-hover:from-primary/20 group-hover:to-primary/30 transition-all group-hover:scale-110">
                      <IconComponent className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs font-medium capitalize">
                      {tool.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">
                    {tool.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <CardDescription className="text-base leading-relaxed text-muted-foreground group-hover:text-foreground/80 transition-colors">
                    {tool.description}
                  </CardDescription>
                </CardContent>
                </Card>
              </a>
            );
          })}
        </div>

        <div className="text-center mt-16">
          <div className="inline-flex items-center px-6 py-3 rounded-full bg-muted/50 border border-border/50">
            <p className="text-sm text-muted-foreground">
              🚀 More tools coming soon: Password Protection, Digital Signatures, Form Filling
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
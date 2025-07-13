"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Scissors, 
  Archive, 
  RotateCw, 
  Image, 
  Lock,
  Download,
  ArrowRight
} from "lucide-react";
import { PDF_TOOLS, PDFTool } from "@/types/pdf";

const iconMap = {
  FileText,
  Scissors,
  Archive,
  RotateCw,
  Image,
  Lock,
  FileOutput: Download
};

interface ToolSelectorProps {
  onToolSelect: (tool: PDFTool) => void;
  selectedTool?: PDFTool;
  filesCount: number;
}

export function ToolSelector({ onToolSelect, selectedTool, filesCount }: ToolSelectorProps) {
  if (filesCount === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Upload PDF files to see available tools</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getToolAvailability = (tool: PDFTool) => {
    switch (tool.id) {
      case 'merge':
        return filesCount >= 2 ? { available: true, reason: '' } : 
               { available: false, reason: 'Need 2+ files to merge' };
      case 'split':
      case 'compress':
      case 'rotate':
      case 'watermark':
      case 'protect':
      case 'convert-word':
        return filesCount === 1 ? { available: true, reason: '' } : 
               { available: false, reason: 'Works with single file only' };
      default:
        return { available: true, reason: '' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Tool</h2>
        <p className="text-muted-foreground">
          Select what you want to do with your PDF{filesCount > 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PDF_TOOLS.map((tool) => {
          const IconComponent = iconMap[tool.icon as keyof typeof iconMap] || FileText;
          const { available, reason } = getToolAvailability(tool);
          const isSelected = selectedTool?.id === tool.id;
          
          return (
            <Card 
              key={tool.id} 
              className={`group cursor-pointer transition-all duration-200 ${
                available 
                  ? isSelected 
                    ? 'border-primary bg-primary/5 shadow-md' 
                    : 'hover:shadow-lg hover:border-primary/30 hover:-translate-y-0.5'
                  : 'opacity-50 cursor-not-allowed'
              }`}
              onClick={() => available && onToolSelect(tool)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                    isSelected 
                      ? 'bg-primary text-primary-foreground' 
                      : available
                        ? 'bg-primary/10 group-hover:bg-primary/20'
                        : 'bg-muted'
                  }`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={isSelected ? "default" : "secondary"} 
                      className="text-xs capitalize"
                    >
                      {tool.category}
                    </Badge>
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                    )}
                  </div>
                </div>
                <CardTitle className={`text-lg ${isSelected ? 'text-primary' : ''}`}>
                  {tool.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {tool.description}
                </CardDescription>
                {!available && (
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    {reason}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedTool && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                {(() => {
                  const IconComponent = iconMap[selectedTool.icon as keyof typeof iconMap] || FileText;
                  return <IconComponent className="h-5 w-5" />;
                })()}
              </div>
              <div>
                <h3 className="font-semibold">{selectedTool.name} Selected</h3>
                <p className="text-sm text-muted-foreground">Ready to configure for {filesCount} file{filesCount > 1 ? 's' : ''}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
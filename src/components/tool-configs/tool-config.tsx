"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PDFTool } from "@/types/pdf";
import { Settings, Play } from "lucide-react";
import { useState } from "react";

interface ToolConfigProps {
  tool: PDFTool;
  filesCount: number;
  onProcess: (options: Record<string, unknown>) => void;
}

export function ToolConfig({ tool, filesCount, onProcess }: ToolConfigProps) {
  const [config, setConfig] = useState<Record<string, unknown>>({});

  const handleProcess = () => {
    onProcess(config);
  };

  const renderToolConfig = () => {
    switch (tool.id) {
      case 'merge':
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Ready to merge {filesCount} PDF files into a single document.
            </p>
            <div className="p-3 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 Files will be merged in the order they were uploaded. You can reorder them in the upload section if needed.
              </p>
            </div>
          </div>
        );

      case 'split':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="split-type">Split Method</Label>
              <Select 
                value={String(config.type || 'pages')} 
                onValueChange={(value) => setConfig({...config, type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose split method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pages">Split into individual pages</SelectItem>
                  <SelectItem value="range">Split by page ranges</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.type === 'range' && (
              <div>
                <Label htmlFor="page-ranges">Page Ranges (e.g., 1-3,5-7)</Label>
                <Input
                  id="page-ranges"
                  placeholder="1-3,5-7"
                  value={String(config.rangeInput || '')}
                  onChange={(e) => setConfig({...config, rangeInput: e.target.value})}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Separate multiple ranges with commas
                </p>
              </div>
            )}
          </div>
        );

      case 'compress':
        return (
          <div className="space-y-4">
            <div>
              <Label>Compression Quality</Label>
              <Select 
                value={String(config.quality || 'medium')} 
                onValueChange={(value) => setConfig({...config, quality: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">High Compression (Smaller file, lower quality)</SelectItem>
                  <SelectItem value="medium">Balanced (Recommended)</SelectItem>
                  <SelectItem value="high">Light Compression (Better quality, larger file)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="remove-metadata"
                checked={Boolean(config.removeMetadata)}
                onChange={(e) => setConfig({...config, removeMetadata: e.target.checked})}
                className="rounded"
              />
              <Label htmlFor="remove-metadata" className="text-sm">
                Remove metadata for smaller file size
              </Label>
            </div>
          </div>
        );

      case 'rotate':
        return (
          <div className="space-y-4">
            <div>
              <Label>Rotation Angle</Label>
              <Select 
                value={config.rotation?.toString() || '90'} 
                onValueChange={(value) => setConfig({...config, rotation: parseInt(value)})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="90">90° Clockwise</SelectItem>
                  <SelectItem value="180">180° (Upside down)</SelectItem>
                  <SelectItem value="270">270° (90° Counter-clockwise)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Pages to Rotate</Label>
              <Select 
                value={String(config.pages || 'all')} 
                onValueChange={(value) => setConfig({...config, pages: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All pages</SelectItem>
                  <SelectItem value="custom">Specific pages</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.pages === 'custom' && (
              <div>
                <Label htmlFor="custom-pages">Page Numbers (e.g., 1,3,5)</Label>
                <Input
                  id="custom-pages"
                  placeholder="1,3,5"
                  value={String(config.customPages || '')}
                  onChange={(e) => setConfig({...config, customPages: e.target.value})}
                />
              </div>
            )}
          </div>
        );

      case 'watermark':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="watermark-text">Watermark Text</Label>
              <Input
                id="watermark-text"
                placeholder="CONFIDENTIAL"
                value={String(config.text || '')}
                onChange={(e) => setConfig({...config, text: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Position</Label>
                <Select 
                  value={String(config.position || 'center')} 
                  onValueChange={(value) => setConfig({...config, position: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="top-left">Top Left</SelectItem>
                    <SelectItem value="top-right">Top Right</SelectItem>
                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="opacity">Opacity</Label>
                <Select 
                  value={config.opacity?.toString() || '0.3'} 
                  onValueChange={(value) => setConfig({...config, opacity: parseFloat(value)})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.1">10% (Very light)</SelectItem>
                    <SelectItem value="0.3">30% (Light)</SelectItem>
                    <SelectItem value="0.5">50% (Medium)</SelectItem>
                    <SelectItem value="0.7">70% (Strong)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'protect':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={String(config.userPassword || '')}
                onChange={(e) => setConfig({...config, userPassword: e.target.value})}
              />
              <p className="text-xs text-muted-foreground mt-1">
                This password will be required to open the PDF
              </p>
            </div>

            <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-xs text-yellow-800 dark:text-yellow-200">
                ⚠️ Note: This is a basic password protection implementation. For maximum security, consider using specialized PDF encryption tools.
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8 text-muted-foreground">
            <p>Configuration options for {tool.name} will be available soon.</p>
          </div>
        );
    }
  };

  const isConfigValid = () => {
    switch (tool.id) {
      case 'watermark':
        return config.text && String(config.text).trim().length > 0;
      case 'protect':
        return config.userPassword && String(config.userPassword).length > 0;
      default:
        return true;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Configure {tool.name}</span>
          <Badge variant="secondary" className="capitalize">
            {tool.category}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {renderToolConfig()}
        
        <div className="pt-4 border-t">
          <Button 
            onClick={handleProcess} 
            className="w-full font-medium"
            disabled={!isConfigValid()}
          >
            <Play className="mr-2 h-4 w-4" />
            Start Processing
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
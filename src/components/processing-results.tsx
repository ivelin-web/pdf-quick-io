"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProcessingResult } from "@/lib/pdf/processor";
import { Download, Eye, FileText, RotateCcw, TrendingDown } from "lucide-react";
import { PdfPreviewModal } from "./pdf-preview-modal";

interface ProcessingResultsProps {
  result: ProcessingResult;
  onDownload: () => void;
  onStartOver: () => void;
}

export function ProcessingResults({ result, onDownload, onStartOver }: ProcessingResultsProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!result.success) {
    return (
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center space-x-2">
            <span>❌ Processing Failed</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-destructive/80">{result.error}</p>
          <Button onClick={onStartOver} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className="border-green-500/20 bg-green-500/5">
      <CardHeader>
        <CardTitle className="text-green-700 dark:text-green-400 flex items-center space-x-2">
          <span>🎉 Processing Complete!</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* File Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Output Files</span>
            </div>
            <div className="space-y-2">
              {result.filenames?.map((filename, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded bg-muted/30">
                  <span className="text-sm font-medium">{filename}</span>
                  <Badge variant="secondary" className="text-xs">
                    PDF
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Size Information */}
          {result.originalSize && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Size Information</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Original Size:</span>
                  <span className="font-medium">{formatFileSize(result.originalSize)}</span>
                </div>
                {result.compressedSize && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">New Size:</span>
                    <span className="font-medium">{formatFileSize(result.compressedSize)}</span>
                  </div>
                )}
                {result.compressionRatio && result.compressionRatio > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Space Saved:</span>
                    <Badge variant="default" className="text-xs">
                      {result.compressionRatio}%
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          <Button onClick={onDownload} className="flex-1 font-medium">
            <Download className="mr-2 h-4 w-4" />
            Download {result.files?.length === 1 ? 'File' : `Files (${result.files?.length})`}
          </Button>
          {result.files && result.files.length > 0 && (
            <Button onClick={() => setPreviewOpen(true)} variant="outline" className="flex-1 font-medium">
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
          )}
          <Button onClick={onStartOver} variant="outline" className="flex-1">
            <RotateCcw className="mr-2 h-4 w-4" />
            Process Another File
          </Button>
        </div>

        {/* Security Notice */}
        <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
          <p className="font-medium mb-1">🔒 Your Privacy is Protected</p>
          <p>All processing was done locally in your browser. Your files were never uploaded to our servers and will be automatically removed from memory when you close this page.</p>
        </div>
        {/* Preview Modal */}
        {result.files && result.filenames && (
          <PdfPreviewModal
            isOpen={previewOpen}
            onClose={() => setPreviewOpen(false)}
            files={result.files}
            filenames={result.filenames}
          />
        )}
      </CardContent>
    </Card>
  );
}
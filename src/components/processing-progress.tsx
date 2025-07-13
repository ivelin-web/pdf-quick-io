"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ProcessingProgress } from "@/types/pdf";
import { Loader2, CheckCircle, XCircle, FileText } from "lucide-react";

interface ProcessingProgressProps {
  progress: ProcessingProgress;
  fileName?: string;
  toolName?: string;
}

export function ProcessingProgressComponent({ progress, fileName, toolName }: ProcessingProgressProps) {
  const getStageIcon = () => {
    switch (progress.stage) {
      case 'uploading':
        return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
      case 'processing':
        return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
      case 'complete':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStageText = () => {
    switch (progress.stage) {
      case 'uploading':
        return 'Uploading files...';
      case 'processing':
        return `Processing with ${toolName || 'selected tool'}...`;
      case 'complete':
        return 'Processing complete!';
      case 'error':
        return 'Processing failed';
      default:
        return 'Ready to process';
    }
  };

  const getStageColor = () => {
    switch (progress.stage) {
      case 'uploading':
        return 'border-blue-500/20 bg-blue-500/5';
      case 'processing':
        return 'border-primary/20 bg-primary/5';
      case 'complete':
        return 'border-green-500/20 bg-green-500/5';
      case 'error':
        return 'border-destructive/20 bg-destructive/5';
      default:
        return '';
    }
  };

  return (
    <Card className={`transition-all duration-300 ${getStageColor()}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2">
            {getStageIcon()}
            <span>{getStageText()}</span>
          </CardTitle>
          <Badge 
            variant={progress.stage === 'complete' ? 'default' : 'secondary'}
            className="capitalize"
          >
            {progress.stage}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress.progress}%</span>
          </div>
          <Progress 
            value={progress.progress} 
            className="h-3"
          />
        </div>

        {/* Current Message */}
        {progress.message && (
          <div className="text-sm text-muted-foreground">
            <p>{progress.message}</p>
          </div>
        )}

        {/* File Info */}
        {fileName && (
          <div className="text-sm">
            <p className="text-muted-foreground">
              File: <span className="font-medium text-foreground">{fileName}</span>
            </p>
          </div>
        )}

        {/* Error Details */}
        {progress.stage === 'error' && progress.message && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive font-medium">Error Details:</p>
            <p className="text-sm text-destructive/80 mt-1">{progress.message}</p>
          </div>
        )}

        {/* Success Message */}
        {progress.stage === 'complete' && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-sm text-green-700 dark:text-green-400 font-medium">
              ✅ Processing completed successfully!
            </p>
            {progress.message && (
              <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                {progress.message}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
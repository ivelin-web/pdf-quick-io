"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  Loader2,
  Check,
  FileSearch,
  GitMerge,
  Layers,
  Scissors,
  Scan,
  Archive,
  ImageDown,
  RotateCw,
  Type,
  Stamp,
  FileOutput,
  type LucideIcon,
} from "lucide-react";

interface AnimationStep {
  icon: LucideIcon;
  label: string;
}

const TOOL_STEPS: Record<string, AnimationStep[]> = {
  merge: [
    { icon: FileSearch, label: "Reading PDF files" },
    { icon: GitMerge, label: "Analyzing document structure" },
    { icon: Layers, label: "Merging pages" },
    { icon: Check, label: "Finalizing document" },
  ],
  split: [
    { icon: FileSearch, label: "Reading PDF document" },
    { icon: Scan, label: "Analyzing page structure" },
    { icon: Scissors, label: "Splitting pages" },
    { icon: Check, label: "Finalizing documents" },
  ],
  compress: [
    { icon: FileSearch, label: "Analyzing PDF content" },
    { icon: ImageDown, label: "Optimizing images" },
    { icon: Archive, label: "Compressing content" },
    { icon: Check, label: "Finalizing document" },
  ],
  rotate: [
    { icon: FileSearch, label: "Reading PDF pages" },
    { icon: Scan, label: "Detecting page orientation" },
    { icon: RotateCw, label: "Rotating pages" },
    { icon: Check, label: "Finalizing document" },
  ],
  watermark: [
    { icon: FileSearch, label: "Reading PDF document" },
    { icon: Type, label: "Preparing watermark" },
    { icon: Stamp, label: "Applying to pages" },
    { icon: Check, label: "Finalizing document" },
  ],
  "convert-word": [
    { icon: FileSearch, label: "Extracting PDF content" },
    { icon: Scan, label: "Running OCR analysis" },
    { icon: FileOutput, label: "Generating Word document" },
    { icon: Check, label: "Finalizing conversion" },
  ],
};

interface ProcessingAnimationProps {
  toolId: string;
  toolName: string;
  fileName: string;
  onComplete: () => void;
}

export function ProcessingAnimation({
  toolId,
  toolName,
  fileName,
  onComplete,
}: ProcessingAnimationProps) {
  const steps = TOOL_STEPS[toolId] || TOOL_STEPS["merge"];
  const totalSteps = steps.length;

  const [currentStep, setCurrentStep] = useState(0);
  const [stepStatuses, setStepStatuses] = useState<
    ("pending" | "active" | "complete")[]
  >(() => ["active", ...Array(totalSteps - 1).fill("pending")]);
  const [overallProgress, setOverallProgress] = useState(0);

  const stableOnComplete = useCallback(onComplete, [onComplete]);

  // Progress bar smooth fill
  useEffect(() => {
    const targetProgress = ((currentStep + 1) / totalSteps) * 100;
    const interval = setInterval(() => {
      setOverallProgress((prev) => {
        if (prev >= targetProgress) {
          clearInterval(interval);
          return targetProgress;
        }
        return Math.min(prev + 1.5, targetProgress);
      });
    }, 40);

    return () => clearInterval(interval);
  }, [currentStep, totalSteps]);

  // Step advancement
  useEffect(() => {
    const STEP_DURATION = 1100;

    const timer = setTimeout(() => {
      if (currentStep < totalSteps - 1) {
        setStepStatuses((prev) => {
          const next = [...prev];
          next[currentStep] = "complete";
          next[currentStep + 1] = "active";
          return next;
        });
        setCurrentStep((prev) => prev + 1);
      } else {
        // Final step done
        setStepStatuses((prev) => {
          const next = [...prev];
          next[currentStep] = "complete";
          return next;
        });
        setOverallProgress(100);
        setTimeout(() => stableOnComplete(), 500);
      }
    }, STEP_DURATION);

    return () => clearTimeout(timer);
  }, [currentStep, totalSteps, stableOnComplete]);

  return (
    <Card className="border-primary/20 bg-primary/5 transition-all duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span>Processing with {toolName}...</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* File info */}
        <p className="text-sm text-muted-foreground">
          File:{" "}
          <span className="font-medium text-foreground">{fileName}</span>
        </p>

        {/* Steps */}
        <div className="space-y-1">
          {steps.map((step, index) => {
            const status = stepStatuses[index];
            const StepIcon = step.icon;

            return (
              <div
                key={index}
                className={cn(
                  "flex items-center space-x-3 py-2.5 px-3 rounded-lg transition-all duration-500 ease-out",
                  status === "active" && "bg-primary/5",
                  status === "complete" && "bg-transparent",
                  status === "pending" && "opacity-0 translate-y-3"
                )}
              >
                {/* Step circle */}
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-500",
                    status === "active" && "bg-primary text-primary-foreground",
                    status === "complete" && "bg-green-500 text-white",
                    status === "pending" && "bg-muted text-muted-foreground"
                  )}
                >
                  {status === "complete" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <StepIcon
                      className={cn(
                        "h-4 w-4",
                        status === "active" && "animate-pulse"
                      )}
                    />
                  )}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    "text-sm font-medium transition-colors duration-300",
                    status === "active" && "text-foreground",
                    status === "complete" && "text-muted-foreground",
                    status === "pending" && "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>

                {/* Active spinner */}
                {status === "active" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary ml-auto" />
                )}

                {/* Complete check */}
                {status === "complete" && (
                  <Check className="h-3.5 w-3.5 text-green-500 ml-auto" />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Overall progress</span>
            <span className="font-medium">{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* Security note */}
        <p className="text-xs text-muted-foreground text-center">
          All processing is done locally in your browser
        </p>
      </CardContent>
    </Card>
  );
}

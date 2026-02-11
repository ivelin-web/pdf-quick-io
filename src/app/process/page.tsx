"use client";

import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PDFUpload } from "@/components/pdf-upload";
import { ToolSelector } from "@/components/tool-selector";
import { ToolConfig } from "@/components/tool-configs/tool-config";
import { ProcessingAnimation } from "@/components/processing-animation";
import { ProcessingResults } from "@/components/processing-results";
import { UpgradeModal } from "@/components/upgrade-modal";
import { ProcessedFile, PDFTool } from "@/types/pdf";
import { PDFProcessor, ProcessingResult, downloadProcessedFiles } from "@/lib/pdf/processor";
import { PlanManager, type PlanType } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type ProcessingStage = 'upload' | 'tool-select' | 'configure' | 'processing' | 'complete';

export default function ProcessPage() {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [selectedTool, setSelectedTool] = useState<PDFTool | undefined>();
  const [currentStage, setCurrentStage] = useState<ProcessingStage>('upload');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [suggestedPlan, setSuggestedPlan] = useState<PlanType | undefined>();
  const [animationDone, setAnimationDone] = useState(false);
  const [processingDone, setProcessingDone] = useState(false);
  const [pendingResult, setPendingResult] = useState<ProcessingResult | null>(null);

  // Transition to complete only when both animation and processing are done
  useEffect(() => {
    if (animationDone && processingDone && pendingResult) {
      setResult(pendingResult);
      setCurrentStage('complete');
    }
  }, [animationDone, processingDone, pendingResult]);

  const handleAnimationComplete = useCallback(() => {
    setAnimationDone(true);
  }, []);

  const handleFilesUpload = (uploadedFiles: ProcessedFile[]) => {
    setFiles(uploadedFiles);
    // Reset tool selection if no files
    if (uploadedFiles.length === 0) {
      setSelectedTool(undefined);
      setCurrentStage('upload');
    } else {
      setCurrentStage('tool-select');
    }
  };

  const handleToolSelect = (tool: PDFTool) => {
    setSelectedTool(tool);
    setCurrentStage('configure');
  };

  const handleProcessStart = async (options: unknown) => {
    if (!selectedTool || files.length === 0) return;

    setCurrentStage('processing');
    setAnimationDone(false);
    setProcessingDone(false);
    setPendingResult(null);

    const processor = new PDFProcessor(() => {
      // Progress updates handled by animation component
    });

    try {
      const processedOptions = prepareOptions(selectedTool, options as Record<string, unknown>);
      const processingResult = await processor.processPDF(selectedTool, files, processedOptions);

      setPendingResult(processingResult);
      setProcessingDone(true);
    } catch (error) {
      console.error('Processing error:', error);

      // Check if it's a plan limitation error and suggest upgrade
      const errorMessage = error instanceof Error ? error.message : 'Processing failed';
      if (errorMessage.includes('upgrade') || errorMessage.includes('plan') || errorMessage.includes('Pro plan')) {
        // Suggest appropriate plan based on error
        if (errorMessage.includes('OCR') || errorMessage.includes('PDF to Word')) {
          setSuggestedPlan('pro');
        } else if (errorMessage.includes('files') || errorMessage.includes('size')) {
          setSuggestedPlan('basic');
        }
        setShowUpgradeModal(true);
      }

      // Keep files so user doesn't lose their work
      setCurrentStage('configure');
    }
  };

  const prepareOptions = (tool: PDFTool, config: Record<string, unknown>) => {
    switch (tool.id) {
      case 'split':
        if (config.type === 'range' && config.rangeInput) {
          // Validate and sanitize range input
          const cleanInput = String(config.rangeInput || '').replace(/[^\d,-]/g, '');
          const ranges = cleanInput.split(',').map((range: string) => {
            const [start, end] = range.trim().split('-').map(Number);
            const validStart = Math.max(1, start || 1);
            const validEnd = Math.max(validStart, end || validStart);
            return { start: validStart, end: validEnd };
          }).filter((range) => !isNaN(range.start));
          return { type: 'range', ranges };
        }
        return { type: 'pages', pages: Array.from({ length: 100 }, (_, i) => i + 1) };
        
      case 'rotate':
        const rotation = [90, 180, 270].includes(Number(config.rotation)) ? Number(config.rotation) : 90;
        if (config.pages === 'all') {
          return { pages: 'all', rotation };
        }
        // Validate custom pages input
        const cleanPages = String(config.customPages || '').replace(/[^\d,]/g, '');
        const pages = cleanPages ? cleanPages.split(',').map(Number).filter((n: number) => n > 0) : 'all';
        return { pages: pages.length > 0 ? pages : 'all', rotation };
        
      case 'watermark':
        // Sanitize watermark text
        const text = String(config.text || '').slice(0, 100); // Limit length
        return { ...config, text };
        
      default:
        return config;
    }
  };

  const handleDownload = () => {
    if (result) {
      downloadProcessedFiles(result);
    }
  };

  const handleStartOver = () => {
    setFiles([]);
    setSelectedTool(undefined);
    setCurrentStage('upload');
    setResult(null);
    setAnimationDone(false);
    setProcessingDone(false);
    setPendingResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back to Home */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="cursor-pointer">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Process Your PDFs
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your PDF files and choose from our professional tools to transform them instantly
          </p>
        </div>

        {/* Processing Steps */}
        <div className="space-y-16">
          {/* Step 1: Upload */}
          <section>
            <div className="mb-8">
              <div className="flex items-center space-x-4 mb-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                  currentStage === 'upload' ? 'bg-primary text-primary-foreground' : 
                  files.length > 0 ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                }`}>
                  1
                </div>
                <h2 className="text-2xl font-bold">Upload Your Files</h2>
              </div>
              <p className="text-muted-foreground ml-12">
                Start by uploading the PDF files you want to process
              </p>
            </div>
            
            <div className="ml-12">
              <PDFUpload 
                onFilesUpload={handleFilesUpload}
              />
            </div>
          </section>

          {/* Step 2: Choose Tool */}
          {files.length > 0 && (
            <section>
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                    currentStage === 'tool-select' ? 'bg-primary text-primary-foreground' : 
                    selectedTool ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                  }`}>
                    2
                  </div>
                  <h2 className="text-2xl font-bold">Select Tool</h2>
                </div>
                <p className="text-muted-foreground ml-12">
                  Choose what you want to do with your PDF files
                </p>
              </div>
              
              <div className="ml-12">
                <ToolSelector 
                  onToolSelect={handleToolSelect}
                  selectedTool={selectedTool}
                  filesCount={files.length}
                />
              </div>
            </section>
          )}

          {/* Step 3: Configure Tool */}
          {selectedTool && currentStage === 'configure' && (
            <section>
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    3
                  </div>
                  <h2 className="text-2xl font-bold">Configure Tool</h2>
                </div>
                <p className="text-muted-foreground ml-12">
                  Set up options for {selectedTool.name}
                </p>
              </div>
              
              <div className="ml-12">
                <ToolConfig 
                  tool={selectedTool}
                  filesCount={files.length}
                  onProcess={handleProcessStart}
                />
              </div>
            </section>
          )}

          {/* Step 4: Processing */}
          {currentStage === 'processing' && (
            <section>
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    4
                  </div>
                  <h2 className="text-2xl font-bold">Processing</h2>
                </div>
                <p className="text-muted-foreground ml-12">
                  Your files are being processed...
                </p>
              </div>
              
              <div className="ml-12">
                <ProcessingAnimation
                  toolId={selectedTool?.id || 'merge'}
                  toolName={selectedTool?.name || 'Tool'}
                  fileName={files[0]?.name || 'document.pdf'}
                  onComplete={handleAnimationComplete}
                />
              </div>
            </section>
          )}

          {/* Step 5: Results */}
          {currentStage === 'complete' && result && (
            <section>
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
                    ✓
                  </div>
                  <h2 className="text-2xl font-bold">Download Results</h2>
                </div>
                <p className="text-muted-foreground ml-12">
                  Your processed files are ready for download
                </p>
              </div>
              
              <div className="ml-12">
                <ProcessingResults 
                  result={result}
                  onDownload={handleDownload}
                  onStartOver={handleStartOver}
                />
              </div>
            </section>
          )}
        </div>
      </main>
      
      <Footer />
      
      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => {
          setShowUpgradeModal(false);
          setSuggestedPlan(undefined);
        }}
        currentPlan={PlanManager.getUserPlan().type}
        suggestedPlan={suggestedPlan}
      />
    </div>
  );
}
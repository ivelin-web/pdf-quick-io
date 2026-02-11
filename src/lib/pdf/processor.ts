import { ProcessedFile, PDFTool, ProcessingProgress } from '@/types/pdf';
import { mergePDFs } from './merge';
import { splitPDF, SplitOptions } from './split';
import { compressPDF, CompressOptions } from './compress';
import { rotatePDF, RotateOptions } from './rotate';
import { addWatermark, WatermarkOptions } from './watermark';
import { addTextWatermarkToPDF } from './add-watermark-text';
import { PlanManager } from '@/lib/pricing';
// Import type only to avoid SSR issues
import type { ConversionOptions } from './pdf-to-word';

export interface ProcessingResult {
  success: boolean;
  files?: Uint8Array[];
  filenames?: string[];
  error?: string;
  originalSize?: number;
  compressedSize?: number;
  compressionRatio?: number;
}

export class PDFProcessor {
  private onProgress?: (progress: ProcessingProgress) => void;

  constructor(onProgress?: (progress: ProcessingProgress) => void) {
    this.onProgress = onProgress;
  }

  private updateProgress(stage: ProcessingProgress['stage'], progress: number, message?: string) {
    if (this.onProgress) {
      this.onProgress({ stage, progress, message });
    }
  }

  async processPDF(tool: PDFTool, files: ProcessedFile[], options?: unknown): Promise<ProcessingResult> {
    try {
      // Get current user plan limits
      const limits = PlanManager.getCurrentLimits();
      
      // Validate file count
      if (files.length > limits.maxFiles) {
        throw new Error(`Too many files. Your plan allows up to ${limits.maxFiles} files. Upgrade for more capacity.`);
      }

      // Validate file sizes based on plan
      const maxSize = limits.maxFileSizeMB * 1024 * 1024;
      const oversizedFiles = files.filter(file => file.size > maxSize);
      if (oversizedFiles.length > 0) {
        throw new Error(`Files too large. Your plan allows up to ${limits.maxFileSizeMB}MB per file. Found: ${oversizedFiles.map(f => f.name).join(', ')}`);
      }

      // Check OCR access for PDF to Word conversion
      if (tool.id === 'convert-word' && !limits.hasOCR) {
        throw new Error('PDF to Word conversion with OCR requires Pro plan. Please upgrade to access this feature.');
      }

      // Validate file data exists
      if (files.some(file => !file.data)) {
        throw new Error('Invalid file data. Please re-upload your files.');
      }

      this.updateProgress('processing', 0, `Starting ${tool.name}...`);

      switch (tool.id) {
        case 'merge':
          return await this.handleMerge(files);
          
        case 'split':
          return await this.handleSplit(files[0], options as SplitOptions);
          
        case 'compress':
          return await this.handleCompress(files[0], options as CompressOptions);
          
        case 'rotate':
          return await this.handleRotate(files[0], options as RotateOptions);
          
        case 'watermark':
          return await this.handleWatermark(files[0], options as WatermarkOptions);
          
          
        case 'convert-word':
          return await this.handleConvertToWord(files[0], options as ConversionOptions);
          
        default:
          throw new Error(`Tool ${tool.id} is not implemented yet`);
      }
    } catch (error) {
      console.error('PDF processing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Processing failed';
      this.updateProgress('error', 0, errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  private async handleMerge(files: ProcessedFile[]): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Merging PDF files...');
    
    const originalSize = files.reduce((sum, file) => sum + file.size, 0);
    let result = await mergePDFs(files);
    
    this.updateProgress('processing', 60, 'Finalizing merged PDF...');
    
    // Add watermark if user is on free plan
    const limits = PlanManager.getCurrentLimits();
    if (limits.hasWatermark) {
      this.updateProgress('processing', 75, 'Adding watermark...');
      result = await addTextWatermarkToPDF(result, {
        text: 'Processed with PDFQuick.io',
        opacity: 0.4,
        fontSize: 18,
        position: 'bottom-center'
      });
    }
    
    const filename = `merged_${Date.now()}.pdf`;
    
    this.updateProgress('complete', 100, 'Merge completed successfully!');
    
    return {
      success: true,
      files: [result],
      filenames: [filename],
      originalSize,
      compressedSize: result.length
    };
  }

  private async handleSplit(file: ProcessedFile, options: SplitOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Analyzing PDF structure...');
    
    let results = await splitPDF(file, options);
    
    this.updateProgress('processing', 60, 'Creating split files...');
    
    // Add watermark if user is on free plan
    const limits = PlanManager.getCurrentLimits();
    if (limits.hasWatermark) {
      this.updateProgress('processing', 75, 'Adding watermarks...');
      results = await Promise.all(results.map(result => 
        addTextWatermarkToPDF(result, {
          text: 'Processed with PDFQuick.io',
          opacity: 0.4,
          fontSize: 18,
          position: 'bottom-center'
        })
      ));
    }
    
    const baseName = file.name.replace('.pdf', '');
    const filenames = results.map((_, index) => `${baseName}_part_${index + 1}.pdf`);
    
    this.updateProgress('complete', 100, `Split into ${results.length} files!`);
    
    return {
      success: true,
      files: results,
      filenames,
      originalSize: file.size
    };
  }

  private async handleCompress(file: ProcessedFile, options: CompressOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Analyzing PDF for compression...');
    
    const originalSize = file.size;
    const limits = PlanManager.getCurrentLimits();
    
    // Use plan-based compression settings
    const compressionOptions: CompressOptions = {
      ...options,
      quality: limits.compressionQuality,
      removeMetadata: limits.hasAdvancedCompression,
      optimizeImages: limits.hasAdvancedCompression,
    };
    
    let result = await compressPDF(file, compressionOptions);
    
    this.updateProgress('processing', 60, 'Optimizing file size...');
    
    // Add watermark if user is on free plan
    if (limits.hasWatermark) {
      this.updateProgress('processing', 75, 'Adding watermark...');
      result = await addTextWatermarkToPDF(result, {
        text: 'Processed with PDFQuick.io',
        opacity: 0.4,
        fontSize: 18,
        position: 'bottom-center'
      });
    }
    
    const compressedSize = result.length;
    const compressionRatio = Math.round(((originalSize - compressedSize) / originalSize) * 100);
    const filename = file.name.replace('.pdf', '_compressed.pdf');
    
    this.updateProgress('complete', 100, `Compressed by ${compressionRatio}%!`);
    
    return {
      success: true,
      files: [result],
      filenames: [filename],
      originalSize,
      compressedSize,
      compressionRatio
    };
  }

  private async handleRotate(file: ProcessedFile, options: RotateOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Rotating PDF pages...');
    
    let result = await rotatePDF(file, options);
    
    this.updateProgress('processing', 60, 'Finalizing rotated PDF...');
    
    // Add watermark if user is on free plan
    const limits = PlanManager.getCurrentLimits();
    if (limits.hasWatermark) {
      this.updateProgress('processing', 75, 'Adding watermark...');
      result = await addTextWatermarkToPDF(result, {
        text: 'Processed with PDFQuick.io',
        opacity: 0.4,
        fontSize: 18,
        position: 'bottom-center'
      });
    }
    
    const filename = file.name.replace('.pdf', '_rotated.pdf');
    
    this.updateProgress('complete', 100, 'Rotation completed!');
    
    return {
      success: true,
      files: [result],
      filenames: [filename],
      originalSize: file.size,
      compressedSize: result.length
    };
  }

  private async handleWatermark(file: ProcessedFile, options: WatermarkOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Adding custom watermark...');
    
    let result = await addWatermark(file, options);
    
    this.updateProgress('processing', 60, 'Finalizing watermarked PDF...');
    
    // Add service watermark if user is on free plan (in addition to custom watermark)
    const limits = PlanManager.getCurrentLimits();
    if (limits.hasWatermark) {
      this.updateProgress('processing', 75, 'Adding service watermark...');
      result = await addTextWatermarkToPDF(result, {
        text: 'Processed with PDFQuick.io',
        opacity: 0.3,
        fontSize: 16,
        position: 'bottom-right'
      });
    }
    
    const filename = file.name.replace('.pdf', '_watermarked.pdf');
    
    this.updateProgress('complete', 100, 'Watermark added successfully!');
    
    return {
      success: true,
      files: [result],
      filenames: [filename],
      originalSize: file.size,
      compressedSize: result.length
    };
  }


  private async handleConvertToWord(file: ProcessedFile, options: ConversionOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 10, 'Starting PDF to Word conversion...');
    
    // Dynamic import to avoid SSR issues
    const { convertPdfToWord } = await import('./pdf-to-word');
    
    // Convert PDF to Word using OCR (this will handle its own progress updates and file download)
    await convertPdfToWord(file, {
      ...options,
      onProgress: (progress) => {
        // Map OCR progress to our processing progress
        let mappedProgress = 0;
        switch (progress.stage) {
          case 'extracting':
            mappedProgress = 10 + (progress.progress * 0.3); // 10-40%
            break;
          case 'ocr':
            mappedProgress = 40 + (progress.progress * 0.4); // 40-80%
            break;
          case 'generating':
            mappedProgress = 80 + (progress.progress * 0.15); // 80-95%
            break;
          case 'complete':
            mappedProgress = 100;
            break;
          case 'error':
            mappedProgress = 0;
            break;
        }
        
        this.updateProgress('processing', mappedProgress, progress.message);
      }
    });
    
    this.updateProgress('complete', 100, 'PDF converted to Word successfully!');
    
    // Note: convertPdfToWord handles the file download directly,
    // so we return a success result without files
    return {
      success: true,
      originalSize: file.size,
      // No files returned since download is handled by convertPdfToWord
    };
  }
}

// Helper function to download processed files
export function downloadProcessedFiles(result: ProcessingResult) {
  if (!result.success || !result.files || !result.filenames) {
    throw new Error('No files to download');
  }

  result.files.forEach((fileData, index) => {
    const blob = new Blob([fileData], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.href = url;
    link.download = result.filenames![index];
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL
    setTimeout(() => URL.revokeObjectURL(url), 100);
  });
}
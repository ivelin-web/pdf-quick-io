import { ProcessedFile, PDFTool, ProcessingProgress } from '@/types/pdf';
import { mergePDFs } from './merge';
import { splitPDF, splitIntoPages, SplitOptions } from './split';
import { compressPDF, CompressOptions } from './compress';
import { rotatePDF, RotateOptions } from './rotate';
import { addWatermark, WatermarkOptions } from './watermark';
import { protectPDF, ProtectionOptions } from './protect';
import { convertPdfToWord, ConversionOptions } from './pdf-to-word';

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

  async processPDF(tool: PDFTool, files: ProcessedFile[], options?: any): Promise<ProcessingResult> {
    try {
      this.updateProgress('processing', 0, `Starting ${tool.name}...`);

      switch (tool.id) {
        case 'merge':
          return await this.handleMerge(files);
          
        case 'split':
          return await this.handleSplit(files[0], options);
          
        case 'compress':
          return await this.handleCompress(files[0], options);
          
        case 'rotate':
          return await this.handleRotate(files[0], options);
          
        case 'watermark':
          return await this.handleWatermark(files[0], options);
          
        case 'protect':
          return await this.handleProtect(files[0], options);
          
        case 'convert-word':
          return await this.handleConvertToWord(files[0], options);
          
        default:
          throw new Error(`Tool ${tool.id} is not implemented yet`);
      }
    } catch (error) {
      this.updateProgress('error', 0, error instanceof Error ? error.message : 'Unknown error');
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Processing failed'
      };
    }
  }

  private async handleMerge(files: ProcessedFile[]): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Merging PDF files...');
    
    const originalSize = files.reduce((sum, file) => sum + file.size, 0);
    const result = await mergePDFs(files);
    
    this.updateProgress('processing', 75, 'Finalizing merged PDF...');
    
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
    
    const results = await splitPDF(file, options);
    
    this.updateProgress('processing', 75, 'Creating split files...');
    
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
    const result = await compressPDF(file, options);
    
    this.updateProgress('processing', 75, 'Optimizing file size...');
    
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
    
    const result = await rotatePDF(file, options);
    
    this.updateProgress('processing', 75, 'Finalizing rotated PDF...');
    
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
    this.updateProgress('processing', 25, 'Adding watermark...');
    
    const result = await addWatermark(file, options);
    
    this.updateProgress('processing', 75, 'Finalizing watermarked PDF...');
    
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

  private async handleProtect(file: ProcessedFile, options: ProtectionOptions): Promise<ProcessingResult> {
    this.updateProgress('processing', 25, 'Adding password protection...');
    
    const result = await protectPDF(file, options);
    
    this.updateProgress('processing', 75, 'Finalizing protected PDF...');
    
    const filename = file.name.replace('.pdf', '_protected.pdf');
    
    this.updateProgress('complete', 100, 'Password protection added!');
    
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
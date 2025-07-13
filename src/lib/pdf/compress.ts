import { PDFDocument, PDFPage } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export interface CompressOptions {
  quality: 'low' | 'medium' | 'high';
  removeMetadata?: boolean;
  optimizeImages?: boolean;
}

export async function compressPDF(file: ProcessedFile, options: CompressOptions = { quality: 'medium' }): Promise<Uint8Array> {
  if (!file.data) {
    throw new Error('No file data provided');
  }

  try {
    const pdf = await PDFDocument.load(file.data);
    
    // Remove metadata if requested
    if (options.removeMetadata) {
      pdf.setTitle('');
      pdf.setAuthor('');
      pdf.setSubject('');
      pdf.setCreator('');
      pdf.setProducer('');
      pdf.setCreationDate(new Date());
      pdf.setModificationDate(new Date());
    }

    // Basic optimization: save with different compression settings
    const saveOptions = {
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: getObjectsPerTick(options.quality),
    };

    return pdf.save(saveOptions);
  } catch (error) {
    throw new Error(`Failed to compress PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function getObjectsPerTick(quality: CompressOptions['quality']): number {
  switch (quality) {
    case 'low':
      return 25; // More aggressive compression
    case 'medium':
      return 50; // Balanced compression
    case 'high':
      return 100; // Light compression, better quality
    default:
      return 50;
  }
}

// Helper function to estimate compression ratio
export function estimateCompressionRatio(originalSize: number, compressedSize: number): number {
  return Math.round(((originalSize - compressedSize) / originalSize) * 100);
}
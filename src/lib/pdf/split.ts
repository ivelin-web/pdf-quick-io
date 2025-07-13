import { PDFDocument } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export interface SplitOptions {
  type: 'pages' | 'range';
  pages?: number[]; // For specific pages [1, 3, 5]
  ranges?: { start: number; end: number }[]; // For page ranges [{start: 1, end: 3}, {start: 5, end: 7}]
}

export async function splitPDF(file: ProcessedFile, options: SplitOptions): Promise<Uint8Array[]> {
  if (!file.data) {
    throw new Error('No file data provided');
  }

  try {
    const pdf = await PDFDocument.load(file.data);
    const totalPages = pdf.getPageCount();
    const results: Uint8Array[] = [];

    if (options.type === 'pages' && options.pages) {
      // Split into individual pages
      for (const pageNum of options.pages) {
        if (pageNum < 1 || pageNum > totalPages) {
          throw new Error(`Page ${pageNum} does not exist. Document has ${totalPages} pages.`);
        }

        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdf, [pageNum - 1]); // Convert to 0-based index
        newPdf.addPage(copiedPage);
        
        const pdfBytes = await newPdf.save();
        results.push(pdfBytes);
      }
    } else if (options.type === 'range' && options.ranges) {
      // Split into page ranges
      for (const range of options.ranges) {
        if (range.start < 1 || range.end > totalPages || range.start > range.end) {
          throw new Error(`Invalid range ${range.start}-${range.end}. Document has ${totalPages} pages.`);
        }

        const newPdf = await PDFDocument.create();
        const pageIndices = [];
        
        for (let i = range.start - 1; i < range.end; i++) { // Convert to 0-based index
          pageIndices.push(i);
        }
        
        const copiedPages = await newPdf.copyPages(pdf, pageIndices);
        copiedPages.forEach(page => newPdf.addPage(page));
        
        const pdfBytes = await newPdf.save();
        results.push(pdfBytes);
      }
    } else {
      throw new Error('Invalid split options provided');
    }

    return results;
  } catch (error) {
    throw new Error(`Failed to split PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper function to split PDF into individual pages
export async function splitIntoPages(file: ProcessedFile): Promise<Uint8Array[]> {
  const pdf = await PDFDocument.load(file.data);
  const totalPages = pdf.getPageCount();
  
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  
  return splitPDF(file, {
    type: 'pages',
    pages: pages
  });
}
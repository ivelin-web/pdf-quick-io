import { PDFDocument } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export async function mergePDFs(files: ProcessedFile[]): Promise<Uint8Array> {
  if (files.length < 2) {
    throw new Error('At least 2 files are required for merging');
  }

  // Validate all files have data
  if (files.some(file => !file.data)) {
    throw new Error('Invalid file data. Please re-upload your files.');
  }

  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    try {
      // Basic PDF validation
      if (!file.data || file.data.byteLength < 100) {
        throw new Error(`${file.name} appears to be corrupted or too small`);
      }

      const pdf = await PDFDocument.load(file.data);
      const pageCount = pdf.getPageCount();
      
      if (pageCount === 0) {
        throw new Error(`${file.name} contains no pages`);
      }

      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
      });
    } catch (error) {
      throw new Error(`Failed to process ${file.name}: ${error instanceof Error ? error.message : 'Invalid PDF file'}`);
    }
  }

  return mergedPdf.save();
}
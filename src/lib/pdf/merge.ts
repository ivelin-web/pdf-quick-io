import { PDFDocument } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export async function mergePDFs(files: ProcessedFile[]): Promise<Uint8Array> {
  if (files.length < 2) {
    throw new Error('At least 2 files are required for merging');
  }

  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    try {
      const pdf = await PDFDocument.load(file.data);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
      });
    } catch (error) {
      throw new Error(`Failed to process ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return mergedPdf.save();
}
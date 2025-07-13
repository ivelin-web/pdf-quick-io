import { PDFDocument, degrees } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export interface RotateOptions {
  pages: 'all' | number[]; // Which pages to rotate
  rotation: 90 | 180 | 270; // Rotation angle
}

export async function rotatePDF(file: ProcessedFile, options: RotateOptions): Promise<Uint8Array> {
  if (!file.data) {
    throw new Error('No file data provided');
  }

  try {
    const pdf = await PDFDocument.load(file.data);
    const totalPages = pdf.getPageCount();
    
    let pagesToRotate: number[];
    
    if (options.pages === 'all') {
      pagesToRotate = Array.from({ length: totalPages }, (_, i) => i);
    } else {
      // Convert 1-based page numbers to 0-based indices and validate
      pagesToRotate = options.pages.map(pageNum => {
        if (pageNum < 1 || pageNum > totalPages) {
          throw new Error(`Page ${pageNum} does not exist. Document has ${totalPages} pages.`);
        }
        return pageNum - 1;
      });
    }

    const pages = pdf.getPages();
    
    for (const pageIndex of pagesToRotate) {
      const page = pages[pageIndex];
      page.setRotation(degrees(options.rotation));
    }

    return pdf.save();
  } catch (error) {
    throw new Error(`Failed to rotate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper functions for common rotation operations
export async function rotateAllPages(file: ProcessedFile, rotation: 90 | 180 | 270): Promise<Uint8Array> {
  return rotatePDF(file, { pages: 'all', rotation });
}

export async function rotateSpecificPages(file: ProcessedFile, pages: number[], rotation: 90 | 180 | 270): Promise<Uint8Array> {
  return rotatePDF(file, { pages, rotation });
}
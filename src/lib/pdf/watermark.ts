import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export interface WatermarkOptions {
  text: string;
  opacity?: number; // 0-1
  fontSize?: number;
  color?: { r: number; g: number; b: number }; // RGB values 0-1
  position?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  rotation?: number; // Rotation angle in degrees
  pages?: 'all' | number[]; // Which pages to watermark
}

export async function addWatermark(file: ProcessedFile, options: WatermarkOptions): Promise<Uint8Array> {
  if (!file.data) {
    throw new Error('No file data provided');
  }

  const {
    text,
    opacity = 0.3,
    fontSize = 50,
    color = { r: 0.5, g: 0.5, b: 0.5 },
    position = 'center',
    rotation = 45,
    pages = 'all'
  } = options;

  try {
    const pdf = await PDFDocument.load(file.data);
    const totalPages = pdf.getPageCount();
    
    let pagesToWatermark: number[];
    
    if (pages === 'all') {
      pagesToWatermark = Array.from({ length: totalPages }, (_, i) => i);
    } else {
      // Convert 1-based page numbers to 0-based indices and validate
      pagesToWatermark = pages.map(pageNum => {
        if (pageNum < 1 || pageNum > totalPages) {
          throw new Error(`Page ${pageNum} does not exist. Document has ${totalPages} pages.`);
        }
        return pageNum - 1;
      });
    }

    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pdfPages = pdf.getPages();

    for (const pageIndex of pagesToWatermark) {
      const page = pdfPages[pageIndex];
      const { width, height } = page.getSize();
      
      // Calculate text dimensions
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const textHeight = font.heightAtSize(fontSize);
      
      // Calculate position
      const { x, y } = calculatePosition(position, width, height, textWidth, textHeight);
      
      // Add watermark text
      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(color.r, color.g, color.b),
        opacity,
        rotate: { type: 'degrees', angle: rotation },
      });
    }

    return pdf.save();
  } catch (error) {
    throw new Error(`Failed to add watermark: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function calculatePosition(
  position: WatermarkOptions['position'],
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  textHeight: number
): { x: number; y: number } {
  const margin = 50;
  
  switch (position) {
    case 'center':
      return {
        x: (pageWidth - textWidth) / 2,
        y: (pageHeight - textHeight) / 2,
      };
    case 'top-left':
      return {
        x: margin,
        y: pageHeight - textHeight - margin,
      };
    case 'top-right':
      return {
        x: pageWidth - textWidth - margin,
        y: pageHeight - textHeight - margin,
      };
    case 'bottom-left':
      return {
        x: margin,
        y: margin,
      };
    case 'bottom-right':
      return {
        x: pageWidth - textWidth - margin,
        y: margin,
      };
    default:
      return {
        x: (pageWidth - textWidth) / 2,
        y: (pageHeight - textHeight) / 2,
      };
  }
}

// Helper function for common watermark text
export async function addSimpleWatermark(file: ProcessedFile, text: string): Promise<Uint8Array> {
  return addWatermark(file, {
    text,
    opacity: 0.2,
    fontSize: 40,
    color: { r: 0.7, g: 0.7, b: 0.7 },
    position: 'center',
    rotation: 45,
  });
}
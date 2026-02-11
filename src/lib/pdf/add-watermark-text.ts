import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

export interface WatermarkConfig {
  text: string;
  opacity?: number;
  fontSize?: number;
  color?: [number, number, number];
  position?: 'center' | 'bottom-right' | 'bottom-center';
  rotation?: number;
}

export async function addTextWatermarkToPDF(
  pdfBytes: Uint8Array, 
  config: WatermarkConfig
): Promise<Uint8Array> {
  const {
    text,
    opacity = 0.3,
    fontSize = 24,
    color = [0.7, 0.7, 0.7],
    position = 'bottom-center',
    rotation = 0
  } = config;

  try {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pages = pdfDoc.getPages();

    for (const page of pages) {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const textHeight = font.heightAtSize(fontSize);

      // Calculate position
      let x: number, y: number;
      
      switch (position) {
        case 'center':
          x = (width - textWidth) / 2;
          y = (height - textHeight) / 2;
          break;
        case 'bottom-right':
          x = width - textWidth - 20;
          y = 20;
          break;
        case 'bottom-center':
        default:
          x = (width - textWidth) / 2;
          y = 20;
          break;
      }

      // Add watermark text
      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(color[0], color[1], color[2]),
        opacity,
        ...(rotation !== 0 && {
          rotate: degrees(rotation),
        }),
      });
    }

    return pdfDoc.save();
  } catch (error) {
    throw new Error(`Failed to add watermark: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
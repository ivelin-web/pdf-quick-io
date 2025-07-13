import { ProcessedFile } from '@/types/pdf';

// Dynamic imports to avoid SSR issues
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjsLib: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let createWorker: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Document: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Packer: any; 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Paragraph: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let TextRun: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let PageOrientation: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let saveAs: any;

// Initialize libraries only in browser
const initLibraries = async () => {
  if (typeof window === 'undefined') return false;
  
  if (!pdfjsLib) {
    pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }
  
  if (!createWorker) {
    const tesseract = await import('tesseract.js');
    createWorker = tesseract.createWorker;
  }
  
  if (!Document) {
    const docx = await import('docx');
    Document = docx.Document;
    Packer = docx.Packer;
    Paragraph = docx.Paragraph;
    TextRun = docx.TextRun;
    PageOrientation = docx.PageOrientation;
  }
  
  if (!saveAs) {
    const fileSaver = await import('file-saver');
    saveAs = fileSaver.saveAs;
  }
  
  return true;
};

export interface ConversionProgress {
  stage: 'extracting' | 'ocr' | 'generating' | 'complete' | 'error';
  progress: number;
  message?: string;
  currentPage?: number;
  totalPages?: number;
}

export interface ConversionOptions {
  language?: string; // OCR language (default: 'eng')
  onProgress?: (progress: ConversionProgress) => void;
}

/**
 * Converts PDF pages to images using PDF.js
 */
async function pdfToImages(file: ProcessedFile, onProgress?: (progress: ConversionProgress) => void): Promise<ImageData[]> {
  if (!file.data) {
    throw new Error('No PDF data provided');
  }

  try {
    const pdf = await pdfjsLib.getDocument({ data: file.data }).promise;
    const totalPages = pdf.numPages;
    const images: ImageData[] = [];

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        stage: 'extracting',
        progress: (pageNum / totalPages) * 100,
        message: `Extracting page ${pageNum} of ${totalPages}`,
        currentPage: pageNum,
        totalPages
      });

      const page = await pdf.getPage(pageNum);
      
      // Set viewport for reasonable image quality
      const viewport = page.getViewport({ scale: 2.0 });
      
      // Create canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Could not get canvas context');
      }

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // Render page to canvas
      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      // Get image data from canvas
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      images.push(imageData);
    }

    return images;
  } catch (error) {
    throw new Error(`Failed to extract images from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extracts text from images using Tesseract OCR
 */
async function extractTextFromImages(images: ImageData[], options: ConversionOptions = {}): Promise<string[]> {
  const { language = 'eng', onProgress } = options;
  const worker = await createWorker(language);
  const extractedTexts: string[] = [];

  try {
    for (let i = 0; i < images.length; i++) {
      onProgress?.({
        stage: 'ocr',
        progress: (i / images.length) * 100,
        message: `Processing page ${i + 1} with OCR`,
        currentPage: i + 1,
        totalPages: images.length
      });

      // Convert ImageData to canvas for Tesseract
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Could not get canvas context for OCR');
      }

      canvas.width = images[i].width;
      canvas.height = images[i].height;
      ctx.putImageData(images[i], 0, 0);

      // Run OCR on the canvas
      const { data: { text } } = await worker.recognize(canvas);
      extractedTexts.push(text.trim());
    }

    return extractedTexts;
  } finally {
    await worker.terminate();
  }
}

/**
 * Generates a Word document from extracted text
 */
function generateWordDocument(texts: string[], originalFileName: string): Document {
  const sections = texts.map((text, index) => {
    // Split text into paragraphs
    const paragraphs = text.split('\n\n').filter(p => p.trim().length > 0);
    
    return {
      properties: {
        page: {
          size: {
            orientation: PageOrientation.PORTRAIT,
          },
        },
      },
      children: [
        // Page header
        new Paragraph({
          children: [
            new TextRun({
              text: `Page ${index + 1}`,
              bold: true,
              size: 24,
            }),
          ],
          spacing: {
            after: 400,
          },
        }),
        // Content paragraphs
        ...paragraphs.map(paragraph => 
          new Paragraph({
            children: [
              new TextRun({
                text: paragraph,
                size: 22,
              }),
            ],
            spacing: {
              after: 200,
            },
          })
        ),
      ],
    };
  });

  return new Document({
    sections,
    creator: 'PDFQuick.io',
    title: `Converted from ${originalFileName}`,
    description: 'PDF converted to Word using OCR technology',
  });
}

/**
 * Main function to convert PDF to Word using OCR
 */
export async function convertPdfToWord(file: ProcessedFile, options: ConversionOptions = {}): Promise<void> {
  const { onProgress } = options;

  try {
    // Initialize libraries first
    const initialized = await initLibraries();
    if (!initialized) {
      throw new Error('Cannot initialize libraries in server environment');
    }

    onProgress?.({
      stage: 'extracting',
      progress: 0,
      message: 'Starting PDF extraction...'
    });

    // Step 1: Convert PDF pages to images
    const images = await pdfToImages(file, onProgress);

    // Step 2: Extract text using OCR
    const extractedTexts = await extractTextFromImages(images, options);

    onProgress?.({
      stage: 'generating',
      progress: 90,
      message: 'Generating Word document...'
    });

    // Step 3: Generate Word document
    const doc = generateWordDocument(extractedTexts, file.name);

    // Step 4: Save the document
    const blob = await Packer.toBlob(doc);
    const fileName = file.name.replace(/\.pdf$/i, '.docx');
    saveAs(blob, fileName);

    onProgress?.({
      stage: 'complete',
      progress: 100,
      message: 'Conversion completed successfully!'
    });

  } catch (error) {
    onProgress?.({
      stage: 'error',
      progress: 0,
      message: error instanceof Error ? error.message : 'Conversion failed'
    });
    throw error;
  }
}

/**
 * Helper function to check if browser supports required features
 */
export function checkBrowserSupport(): { supported: boolean; missingFeatures: string[] } {
  const missingFeatures: string[] = [];

  if (!window.Worker) {
    missingFeatures.push('Web Workers');
  }

  if (!document.createElement('canvas').getContext('2d')) {
    missingFeatures.push('Canvas 2D Context');
  }

  if (!window.URL.createObjectURL) {
    missingFeatures.push('URL.createObjectURL');
  }

  return {
    supported: missingFeatures.length === 0,
    missingFeatures
  };
}
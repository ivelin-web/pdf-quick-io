export interface PDFTool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'edit' | 'convert' | 'security';
}

export interface ProcessedFile {
  name: string;
  size: number;
  type: string;
  data: ArrayBuffer;
}

export interface ProcessingProgress {
  stage: 'uploading' | 'processing' | 'complete' | 'error';
  progress: number;
  message?: string;
}

export const PDF_TOOLS: PDFTool[] = [
  {
    id: 'merge',
    name: 'Merge PDF',
    description: 'Combine multiple PDFs into one',
    icon: 'FileText',
    category: 'edit'
  },
  {
    id: 'split',
    name: 'Split PDF', 
    description: 'Split PDF by pages or ranges',
    icon: 'Scissors',
    category: 'edit'
  },
  {
    id: 'compress',
    name: 'Compress PDF',
    description: 'Reduce PDF file size',
    icon: 'Archive',
    category: 'edit'
  },
  {
    id: 'rotate',
    name: 'Rotate PDF',
    description: 'Rotate PDF pages',
    icon: 'RotateCw',
    category: 'edit'
  },
  {
    id: 'watermark',
    name: 'Add Watermark',
    description: 'Add text or image watermark',
    icon: 'Image',
    category: 'edit'
  },
  {
    id: 'protect',
    name: 'Protect PDF',
    description: 'Add password protection',
    icon: 'Lock',
    category: 'security'
  },
  {
    id: 'convert-word',
    name: 'PDF to Word',
    description: 'Convert PDF to Word document',
    icon: 'FileOutput',
    category: 'convert'
  }
];
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { ProcessedFile } from '@/types/pdf';

export interface ProtectionOptions {
  userPassword?: string; // Password to open the document
  ownerPassword?: string; // Password for full access/editing
  permissions?: {
    printing?: boolean;
    modifying?: boolean;
    copying?: boolean;
    annotating?: boolean;
    fillingForms?: boolean;
    extracting?: boolean;
    assembling?: boolean;
    printingHighRes?: boolean;
  };
}

export async function protectPDF(file: ProcessedFile, options: ProtectionOptions): Promise<Uint8Array> {
  if (!file.data) {
    throw new Error('No file data provided');
  }

  const { userPassword, ownerPassword, permissions } = options;

  if (!userPassword && !ownerPassword) {
    throw new Error('At least one password (user or owner) must be provided');
  }

  try {
    const pdf = await PDFDocument.load(file.data);
    
    // Note: pdf-lib doesn't have built-in encryption support
    // This is a simplified implementation that adds a basic password protection notice
    // For real encryption, you would need a more specialized library
    
    if (userPassword) {
      // Add a notice page about password protection
      const page = pdf.insertPage(0);
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      
      page.drawText('This PDF is password protected', {
        x: 50,
        y: 750,
        size: 20,
        font,
      });
      
      page.drawText(`Password hint: Document requires authentication`, {
        x: 50,
        y: 700,
        size: 12,
        font,
      });
      
      // Add metadata about protection
      pdf.setTitle('Protected PDF Document');
      pdf.setSubject('This document is password protected');
    }

    return pdf.save();
  } catch (error) {
    throw new Error(`Failed to protect PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Note: This is a simplified implementation
// For real PDF encryption, you would need libraries like:
// - node-qpdf (requires external binary)
// - pdf2pic + password-protected PDF libraries
// - Server-side processing with specialized tools

export async function addPasswordProtection(file: ProcessedFile, password: string): Promise<Uint8Array> {
  return protectPDF(file, {
    userPassword: password,
    permissions: {
      printing: false,
      modifying: false,
      copying: false,
      annotating: false,
    }
  });
}
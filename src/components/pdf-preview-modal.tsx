"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PdfPageRenderer } from "./pdf-page-renderer";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjsLib: any;

const initPdfJs = async () => {
  if (typeof window === "undefined") return null;
  if (!pdfjsLib) {
    pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }
  return pdfjsLib;
};

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: Uint8Array[];
  filenames: string[];
}

export function PdfPreviewModal({
  isOpen,
  onClose,
  files,
  filenames,
}: PdfPreviewModalProps) {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load PDF document when modal opens or file selection changes
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let doc: any = null;

    const loadDocument = async () => {
      setIsLoading(true);
      setError(null);
      setPdfDocument(null);

      try {
        const lib = await initPdfJs();
        if (!lib || cancelled) return;

        // Copy the data so pdfjs worker transfer doesn't detach the original buffer
        const dataCopy = new Uint8Array(files[selectedFileIndex]);
        doc = await lib.getDocument({ data: dataCopy }).promise;
        if (cancelled) {
          doc.destroy();
          return;
        }

        setPdfDocument(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Failed to load PDF preview"
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadDocument();

    return () => {
      cancelled = true;
      if (doc) {
        doc.destroy();
      }
    };
  }, [isOpen, selectedFileIndex, files]);

  // Clean up document when modal closes
  useEffect(() => {
    if (!isOpen && pdfDocument) {
      pdfDocument.destroy();
      setPdfDocument(null);
      setTotalPages(0);
      setCurrentPage(1);
    }
  }, [isOpen, pdfDocument]);

  // Keyboard navigation
  const goToPrevPage = useCallback(() => {
    setCurrentPage((p) => Math.max(1, p - 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  }, [totalPages]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevPage();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNextPage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, goToPrevPage, goToNextPage]);

  const handleFileChange = (value: string) => {
    setSelectedFileIndex(Number(value));
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-4xl h-[90vh] flex flex-col gap-0 p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b space-y-3">
          <DialogTitle className="text-base">
            Preview: {filenames[selectedFileIndex]}
          </DialogTitle>
          {files.length > 1 && (
            <Select
              value={String(selectedFileIndex)}
              onValueChange={handleFileChange}
            >
              <SelectTrigger size="sm">
                <SelectValue placeholder="Select file" />
              </SelectTrigger>
              <SelectContent>
                {filenames.map((name, index) => (
                  <SelectItem key={index} value={String(index)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 bg-muted/30">
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <AlertCircle className="h-10 w-10 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Re-trigger load by toggling selectedFileIndex
                  const idx = selectedFileIndex;
                  setSelectedFileIndex(-1);
                  setTimeout(() => setSelectedFileIndex(idx), 0);
                }}
              >
                Retry
              </Button>
            </div>
          )}

          {pdfDocument && !error && totalPages === 0 && (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-muted-foreground">
                This PDF has no pages.
              </p>
            </div>
          )}

          {pdfDocument && !error && totalPages > 0 && (
            <PdfPageRenderer
              pdfDocument={pdfDocument}
              pageNumber={currentPage}
            />
          )}
        </div>

        {totalPages > 0 && (
          <DialogFooter className="px-6 py-4 border-t flex-row items-center justify-between sm:justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPrevPage}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground min-w-[100px] text-center">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

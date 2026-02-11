"use client";

import { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProcessedFile } from "@/types/pdf";
import { PlanManager } from "@/lib/pricing";

interface PDFUploadProps {
  onFilesUpload: (files: ProcessedFile[]) => void;
  maxFiles?: number;
  maxSize?: number; // in MB
}

export function PDFUpload({ onFilesUpload }: PDFUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<ProcessedFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [planLimits, setPlanLimits] = useState(PlanManager.getCurrentLimits());

  useEffect(() => {
    // Update limits when component mounts or plan changes
    setPlanLimits(PlanManager.getCurrentLimits());
  }, []);

  const maxFiles = planLimits.maxFiles;
  const maxSize = planLimits.maxFileSizeMB;

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const validateFile = (file: File): string | null => {
      if (file.type !== "application/pdf") {
        return `${file.name} is not a PDF file`;
      }
      
      if (file.size < 100) {
        return `${file.name} is too small to be a valid PDF`;
      }
      
      if (file.size > maxSize * 1024 * 1024) {
        return `${file.name} is too large (max ${maxSize}MB)`;
      }

      return null;
    };
    setErrors([]);
    const newErrors: string[] = [];
    const validFiles: ProcessedFile[] = [];

    // Check if adding these files would exceed maxFiles
    if (uploadedFiles.length + acceptedFiles.length > maxFiles) {
      newErrors.push(`Cannot upload more than ${maxFiles} files at once`);
      setErrors(newErrors);
      return;
    }

    for (const file of acceptedFiles) {
      const error = validateFile(file);
      if (error) {
        newErrors.push(error);
        continue;
      }

      try {
        const arrayBuffer = await file.arrayBuffer();
        validFiles.push({
          name: file.name,
          size: file.size,
          type: file.type,
          data: arrayBuffer,
        });
      } catch {
        newErrors.push(`Failed to read ${file.name}`);
      }
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
    }

    if (validFiles.length > 0) {
      const allFiles = [...uploadedFiles, ...validFiles];
      setUploadedFiles(allFiles);
      onFilesUpload(allFiles);
    }
  }, [uploadedFiles, maxFiles, maxSize, onFilesUpload]);

  const removeFile = (index: number) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(newFiles);
    onFilesUpload(newFiles);
  };

  const clearAll = () => {
    setUploadedFiles([]);
    setErrors([]);
    onFilesUpload([]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: true,
    disabled: uploadedFiles.length >= maxFiles
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Upload Zone */}
      <Card className="border-2 border-dashed transition-all duration-200 hover:border-primary/50">
        <CardContent className="p-8">
          <div
            {...getRootProps()}
            className={`text-center cursor-pointer transition-colors ${
              isDragActive ? 'text-primary' : 'text-muted-foreground'
            } ${uploadedFiles.length >= maxFiles ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center space-y-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                isDragActive ? 'bg-primary/20' : 'bg-muted'
              }`}>
                <Upload className={`h-8 w-8 ${isDragActive ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  {isDragActive ? 'Drop your PDFs here' : 'Upload PDF Files'}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Drag and drop PDF files here, or click to browse
                </p>
                <div className="flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">PDF files only</Badge>
                  <Badge variant="secondary">Max {maxSize}MB per file</Badge>
                  <Badge variant="secondary">Up to {maxFiles} files</Badge>
                </div>
              </div>

              {uploadedFiles.length < maxFiles && (
                <Button variant="outline" type="button">
                  Choose Files
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Messages */}
      {errors.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5" />
              <div className="space-y-1">
                {errors.map((error, index) => (
                  <p key={index} className="text-sm text-destructive">{error}</p>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Uploaded Files ({uploadedFiles.length})</h3>
              <Button variant="ghost" size="sm" onClick={clearAll}>
                Clear All
              </Button>
            </div>
            
            <div className="space-y-3">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
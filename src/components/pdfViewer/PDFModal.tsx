"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface PdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
  title: string;
}

export function PdfModal({ isOpen, onClose, pdfUrl, title }: PdfModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{title}</span>
            <div className="flex gap-2">
              <a
                href={pdfUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2 bg-transparent"
                >
                  <Download className="h-4 w-4" />
                  Descargar
                </Button>
              </a>
            </div>
          </DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto">
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            className="border-none rounded-lg"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

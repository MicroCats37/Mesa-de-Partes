"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, ExternalLink } from "lucide-react";

interface PDFViewerProps {
  url: string;
  title?: string;
}

export function PDFViewer({ url, title = "Documento" }: PDFViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getFileExtension = (url: string) => {
    return url.split(".").pop()?.toLowerCase() || "";
  };

  const isPDF = getFileExtension(url) === "pdf";

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="w-full justify-start gap-2 bg-transparent"
        onClick={() => setIsOpen(true)}
      >
        <span className="truncate flex-1 text-left">{title}</span>
        <ExternalLink className="h-3 w-3 shrink-0" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          <div className="relative flex-1 bg-gray-100 rounded-lg overflow-hidden">
            {isPDF ? (
              <>
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                )}
                <iframe
                  src={`${url}#toolbar=1`}
                  className="w-full h-full border-0"
                  onLoad={() => setIsLoading(false)}
                  title={title}
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    Vista previa no disponible
                  </p>
                  <Button asChild variant="default" size="sm">
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Descargar archivo
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

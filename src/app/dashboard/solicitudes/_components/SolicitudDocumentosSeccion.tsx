"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { PDFViewer } from "@/components/pdfViewer/PDFViewer";
import { Button } from "@/components/ui/button";

interface Document {
  id: number;
  archivo_anexo: string;
  descripcion: string;
}

interface SolicitudDocumentsSectionProps {
  documentoPrincipal?: string;
  documentosAnexados?: Document[];
}

export function SolicitudDocumentsSection({
  documentoPrincipal,
  documentosAnexados = [],
}: SolicitudDocumentsSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const totalDocuments =
    (documentoPrincipal ? 1 : 0) + documentosAnexados.length;

  if (totalDocuments === 0) {
    return null;
  }

  return (
    <div className="border-t pt-4 mt-4 space-y-2">
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-between text-left"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="text-sm font-medium">
          Documentos ({totalDocuments})
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
        />
      </Button>

      {isExpanded && (
        <div className="space-y-2 pl-2">
          {documentoPrincipal && (
            <PDFViewer url={documentoPrincipal} title="Documento Principal" />
          )}

          {documentosAnexados.map((doc) => (
            <PDFViewer
              key={doc.id}
              url={doc.archivo_anexo}
              title={doc.descripcion}
            />
          ))}
        </div>
      )}
    </div>
  );
}

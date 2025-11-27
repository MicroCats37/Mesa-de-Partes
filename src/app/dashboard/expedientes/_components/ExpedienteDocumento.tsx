import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Expediente } from "@/validations/expedientes";
import { FileText } from "lucide-react";

export const ExpedienteDocumentsSection = ({
  documento_principal,
  documentos_anexados,
}: {
  documento_principal: string;
  documentos_anexados: Expediente["archivos_anexados"];
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="text-lg flex items-center gap-2">
        <FileText className="h-5 w-5" />
        Documentos Adjuntos ({1 + documentos_anexados.length})
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <h3 className="font-semibold text-gray-700">Documento Principal</h3>
      <div className="flex justify-between items-center p-3 border rounded-lg bg-blue-50/50">
        <span className="text-sm font-medium text-blue-700 truncate">
          Archivo Principal (PDF)
        </span>
        <a href={documento_principal} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm">
            Ver Archivo
          </Button>
        </a>
      </div>

      {documentos_anexados.length > 0 && (
        <>
          <h3 className="font-semibold text-gray-700 pt-2">
            Archivos Anexados
          </h3>
          <div className="space-y-2">
            {documentos_anexados.map((doc) => (
              <div
                key={doc.id}
                className="flex justify-between items-center p-3 border rounded-lg bg-white shadow-sm"
              >
                <div>
                  <p className="text-sm font-medium">{doc.descripcion}</p>
                  <p className="text-xs text-gray-500">
                    Subido:{" "}
                    {new Date(doc.fecha_creacion).toLocaleDateString("es-ES")}
                  </p>
                </div>
                <a
                  href={doc.archivo_anexo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    Descargar
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </CardContent>
  </Card>
);

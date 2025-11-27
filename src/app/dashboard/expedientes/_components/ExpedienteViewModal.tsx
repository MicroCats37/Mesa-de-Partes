"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  FileText,
  User,
  MapPin,
  Calendar,
  Phone,
  Mail,
  File,
  Building2,
  ExternalLink,
  Hash,
  Clock,
  Layers,
  Paperclip,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Timer,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import type { Expediente } from "@/validations/expedientes";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ExpedienteViewModalProps {
  expediente: Expediente | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ExpedienteViewModal({
  expediente,
  isOpen,
  onClose,
}: ExpedienteViewModalProps) {
  if (!expediente) return null;

  const isJuridica = expediente.tipo_persona === "JURIDICA";
  const hasSolicitud = !!expediente.solicitud;
  const solicitud = expediente.solicitud;

  const getEstadoConfig = (estado: string) => {
    switch (estado?.toUpperCase()) {
      case "PENDIENTE":
        return {
          color: "bg-amber-100 text-amber-800 border-amber-200",
          icon: Timer,
          iconColor: "text-amber-600",
        };
      case "EN_PROCESO":
      case "EN_REVISION":
        return {
          color: "bg-blue-100 text-blue-800 border-blue-200",
          icon: Clock,
          iconColor: "text-blue-600",
        };
      case "APROBADA":
      case "APROBADO":
        return {
          color: "bg-emerald-100 text-emerald-800 border-emerald-200",
          icon: CheckCircle2,
          iconColor: "text-emerald-600",
        };
      case "RECHAZADA":
      case "RECHAZADO":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: XCircle,
          iconColor: "text-red-600",
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: AlertCircle,
          iconColor: "text-gray-600",
        };
    }
  };

  const isVencida =
    solicitud?.fecha_limite && new Date(solicitud.fecha_limite) < new Date();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] p-0 gap-0 overflow-hidden">
        {/* Header con gradiente */}
        <DialogHeader className="px-6 py-4 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-foreground">
                  {expediente.id_publico}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Creado{" "}
                  {formatDistanceToNow(new Date(expediente.fecha_creacion), {
                    addSuffix: true,
                    locale: es,
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={
                  isJuridica
                    ? "bg-violet-50 text-violet-700 border-violet-200"
                    : "bg-sky-50 text-sky-700 border-sky-200"
                }
              >
                {isJuridica ? (
                  <Building2 className="w-3 h-3 mr-1" />
                ) : (
                  <User className="w-3 h-3 mr-1" />
                )}
                {isJuridica ? "Jurídica" : "Natural"}
              </Badge>
              {hasSolicitud && solicitud?.estado && (
                <Badge
                  variant="outline"
                  className={getEstadoConfig(solicitud.estado).color}
                >
                  {solicitud.estado}
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-180px)]">
          <div className="p-6 space-y-6">
            {/* Grid principal */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Datos del Solicitante */}
              <Card className="border-l-4 border-l-primary shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    {isJuridica ? (
                      <Building2 className="h-4 w-4 text-primary" />
                    ) : (
                      <User className="h-4 w-4 text-primary" />
                    )}
                    Datos del Solicitante
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {expediente.nombres?.charAt(0)}
                        {expediente.apellidos?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {expediente.nombres} {expediente.apellidos}
                      </p>
                      {isJuridica && expediente.razon_social && (
                        <p className="text-sm text-muted-foreground truncate">
                          {expediente.razon_social}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        {isJuridica ? "RUC" : "DNI"}
                      </p>
                      <p className="font-mono font-medium text-sm bg-muted/50 px-2 py-1 rounded">
                        {isJuridica ? expediente.ruc : expediente.dni}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Tipo
                      </p>
                      <p className="font-medium text-sm">
                        {expediente.tipo_persona}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Teléfono:</span>
                      <span className="font-medium">
                        {expediente.telefono || "No registrado"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Correo:</span>
                      <span className="font-medium truncate">
                        {expediente.correo}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Ubicación */}
              <Card className="border-l-4 border-l-emerald-500 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-500" />
                    Ubicación Geográfica
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-gradient-to-br from-emerald-50 to-transparent rounded-xl border border-emerald-100 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-sm text-muted-foreground">
                        Departamento:
                      </span>
                      <span className="font-semibold text-foreground">
                        {expediente.departamento}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-sm text-muted-foreground">
                        Provincia:
                      </span>
                      <span className="font-semibold text-foreground">
                        {expediente.provincia}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-300" />
                      <span className="text-sm text-muted-foreground">
                        Distrito:
                      </span>
                      <span className="font-semibold text-foreground">
                        {expediente.distrito}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detalles del Documento */}
            <Card className="border-l-4 border-l-amber-500 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <File className="h-4 w-4 text-amber-500" />
                  Detalles del Documento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <Hash className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">
                      N° Documento
                    </p>
                    <p className="font-mono font-semibold text-sm">
                      {expediente.numero_documento}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <FileText className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">Tipo</p>
                    <p className="font-semibold text-sm">
                      {expediente.tipo_documento.replace(/_/g, " ")}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <Layers className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">Folios</p>
                    <p className="font-semibold text-sm">
                      {expediente.numero_folios}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <Calendar className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">
                      Fecha Creación
                    </p>
                    <p className="font-semibold text-sm">
                      {format(
                        new Date(expediente.fecha_creacion),
                        "dd/MM/yyyy",
                        { locale: es },
                      )}
                    </p>
                  </div>
                </div>

                {/* Asunto */}
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-2">
                    Asunto
                  </p>
                  <p className="text-foreground leading-relaxed">
                    {expediente.asunto}
                  </p>
                </div>

                {/* Creado por */}
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <UserCheck className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Creado por</p>
                    <p className="font-medium text-sm">
                      {expediente.creado_por.username}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Solicitud Asociada */}
            {hasSolicitud && solicitud && (
              <Card
                className={`shadow-sm ${isVencida ? "border-l-4 border-l-red-500 ring-1 ring-red-200" : "border-l-4 border-l-blue-500"}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <Paperclip className="h-4 w-4 text-blue-500" />
                      Solicitud Asociada
                    </CardTitle>
                    {isVencida && (
                      <Badge variant="destructive" className="animate-pulse">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Vencida
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Estado
                      </p>
                      <Badge
                        variant="outline"
                        className={
                          getEstadoConfig(solicitud.estado || "").color
                        }
                      >
                        {solicitud.estado || "Sin estado"}
                      </Badge>
                    </div>
                    {solicitud.usuario_asignado && (
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          Asignado a
                        </p>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {solicitud.usuario_asignado.username
                                ?.charAt(0)
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {solicitud.usuario_asignado.username}
                          </span>
                        </div>
                      </div>
                    )}
                    {solicitud.fecha_limite && (
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          Fecha Límite
                        </p>
                        <p
                          className={`font-medium text-sm ${isVencida ? "text-red-600" : ""}`}
                        >
                          {format(
                            new Date(solicitud.fecha_limite),
                            "dd/MM/yyyy HH:mm",
                            { locale: es },
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Archivos */}
            <Card className="border-l-4 border-l-violet-500 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-violet-500" />
                  Archivos Adjuntos
                  <Badge variant="secondary" className="ml-auto">
                    {1 + (expediente.archivos_anexados?.length || 0)} archivo(s)
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {expediente.archivo_principal && (
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-red-50 to-transparent hover:from-red-100 border-red-200"
                    asChild
                  >
                    <a
                      href={expediente.archivo_principal}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="p-2 rounded-lg bg-red-100">
                        <FileText className="h-5 w-5 text-red-600" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-foreground">
                          Archivo Principal
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Documento principal del expediente
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                  </Button>
                )}

                {expediente.archivos_anexados &&
                  expediente.archivos_anexados.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider px-1">
                        Anexos ({expediente.archivos_anexados.length})
                      </p>
                      {expediente.archivos_anexados.map((anexo) => (
                        <Button
                          key={anexo.id}
                          variant="outline"
                          className="w-full justify-start gap-3 h-auto py-3 hover:bg-blue-50/50 bg-transparent"
                          asChild
                        >
                          <a
                            href={anexo.archivo_anexo}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <div className="p-2 rounded-lg bg-blue-100">
                              <File className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex-1 text-left">
                              <p className="font-medium text-foreground text-sm">
                                {anexo.descripcion}
                              </p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  )}

                {!expediente.archivo_principal &&
                  (!expediente.archivos_anexados ||
                    expediente.archivos_anexados.length === 0) && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Paperclip className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No hay archivos adjuntos</p>
                    </div>
                  )}
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t bg-muted/30">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
            <FileText className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

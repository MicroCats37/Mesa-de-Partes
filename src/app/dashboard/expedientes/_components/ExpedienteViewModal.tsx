"use client";

import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { formatDateTime } from "@/lib/utils";
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileBox,
  FileText,
  Hash,
  Mail,
  Paperclip,
  Phone,
  Timer,
  User,
  MessageSquare
} from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
// Eliminamos ScrollArea
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Expediente } from "@/validations/expedientes";

interface ExpedienteViewModalProps {
  expediente: Expediente | null;
  isOpen: boolean;
  onClose: () => void;
}

// --- HELPERS VISUALES ---

const SectionTitle = ({ title, icon: Icon }: { title: string; icon: any }) => (
  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-primary/10">
    <div className="p-1.5 bg-primary/10 rounded-md text-primary shrink-0">
      <Icon className="w-4 h-4" />
    </div>
    <h4 className="text-sm font-bold text-foreground/80 uppercase tracking-wide truncate">
      {title}
    </h4>
  </div>
);

const DetailRow = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) => (
  <div className={`flex flex-col gap-1 min-w-0 ${className}`}>
    <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-wider truncate">
      {label}
    </span>
    <span className="text-sm font-medium text-foreground break-words leading-tight">
      {value || <span className="italic text-muted-foreground/40">--</span>}
    </span>
  </div>
);

const UserInfo = ({ user, label }: { user: any; label: string }) => {
  if (!user) return null;
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card/50">
      <Avatar className="h-9 w-9 border border-primary/20 shrink-0">
        <AvatarFallback className="text-xs font-bold bg-primary/5 text-primary">
          {user.first_name?.[0]}
          {user.last_name?.[0]}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0 overflow-hidden">
        <p className="text-[10px] font-bold text-muted-foreground uppercase mb-0.5 truncate">
          {label}
        </p>
        <p className="text-xs font-semibold text-foreground truncate">
          {user.first_name} {user.last_name}
        </p>
        {user.area?.nombre && (
          <p className="text-[10px] text-primary/80 truncate font-medium">
            {user.area.nombre}
          </p>
        )}
      </div>
    </div>
  );
};

export default function ExpedienteViewModal({
  expediente,
  isOpen,
  onClose,
}: ExpedienteViewModalProps) {
  if (!expediente) return null;

  // Lógica de Datos
  const isJuridica = expediente.tipo_persona === "JURIDICA";
  const solicitud = expediente.solicitud;
  const hasSolicitud = !!solicitud;

  // Formatos de fecha
  const fechaCreacion = formatDateTime(expediente.fecha_creacion);
  const fechaActualizacion = formatDateTime(expediente.fecha_actualizacion);
  const tiempoTranscurrido = formatDistanceToNow(
    new Date(expediente.fecha_creacion),
    { addSuffix: true, locale: es },
  );

  // Configuración de Estado
  const getEstadoConfig = (estado: string) => {
    switch (estado?.toUpperCase()) {
      case "EN_GESTION_MP":
        return {
          color: "bg-orange-50 text-orange-700 border-orange-200",
          icon: Timer,
        };
      case "EN_PROCESO":
        return {
          color: "bg-primary/5 text-primary border-primary/20",
          icon: Clock,
        };
      case "COMPLETADA":
        return {
          color: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: CheckCircle2,
        };
      case "OBSERVADA":
        return {
          color: "bg-red-50 text-red-700 border-red-200",
          icon: AlertCircle,
        };
      default:
        return {
          color: "bg-slate-100 text-slate-700 border-slate-200",
          icon: AlertCircle,
        };
    }
  };

  const statusConfig =
    hasSolicitud && solicitud?.estado
      ? getEstadoConfig(solicitud.estado)
      : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[90vh] p-0 gap-0 overflow-hidden bg-background flex flex-col">

        {/* ================= HEADER ================= */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 bg-primary/5 border-b border-primary/10 flex flex-col sm:flex-row justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="p-2.5 sm:p-3 bg-background border border-primary/20 rounded-xl shadow-sm text-primary shrink-0">
              <FileText className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <DialogTitle className="text-lg sm:text-2xl font-bold text-foreground tracking-tight truncate">
                  {expediente.id_publico}
                </DialogTitle>
                <Badge
                  variant="outline"
                  className="text-[10px] font-bold text-foreground/60 bg-background border-border whitespace-nowrap"
                >
                  {expediente.tipo_documento.replace(/_/g, " ")}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium truncate">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Registrado {tiempoTranscurrido}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 justify-start sm:justify-center overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            <Badge
              className={`px-3 py-1 ${isJuridica ? "bg-indigo-600" : "bg-teal-600"} hover:opacity-90 transition-opacity whitespace-nowrap`}
            >
              {isJuridica ? (
                <Building2 className="w-3 h-3 mr-1.5" />
              ) : (
                <User className="w-3 h-3 mr-1.5" />
              )}
              {isJuridica ? "PERSONA JURÍDICA" : "PERSONA NATURAL"}
            </Badge>
            {statusConfig && solicitud && (
              <Badge
                variant="outline"
                className={`${statusConfig.color} border font-medium flex items-center gap-1.5 px-3 whitespace-nowrap`}
              >
                {statusConfig.icon && <statusConfig.icon className="w-3 h-3" />}
                {solicitud.estado.replace(/_/g, " ")}
              </Badge>
            )}
          </div>
        </div>

        {/* ================= BODY (NUEVO LAYOUT COMPACTO) ================= */}
        <div className="flex-1 overflow-y-auto min-h-0 w-full bg-slate-50/30">
          <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">

            {/* GRID PRINCIPAL: 2 COLUMNAS BALANCEADAS */}
            <div className={`grid grid-cols-1 gap-6 ${hasSolicitud ? 'lg:grid-cols-2' : ''}`}>

              {/* === COLUMNA 1: BASE DOCUMENTARIA === */}
              <div className="flex flex-col gap-4">

                {/* 1. INFORMACIÓN DEL SOLICITANTE */}
                <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-500" />
                    <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide">Solicitante</h4>
                  </div>
                  <div className="p-4 space-y-4">
                    {/* Nombre Principal */}
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full shrink-0">
                        {isJuridica ? <Building2 className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                          {isJuridica ? "Razón Social" : "Apellidos y Nombres"}
                        </span>
                        <p className="text-base font-bold text-slate-900 leading-tight">
                          {isJuridica
                            ? expediente.razon_social
                            : `${expediente.apellidos}, ${expediente.nombres}`}
                        </p>
                        {(expediente.ruc || expediente.dni) && (
                          <Badge variant="secondary" className="mt-1.5 text-[10px] h-5 font-mono bg-slate-100 text-slate-600">
                            {expediente.ruc ? `RUC: ${expediente.ruc}` : `DNI: ${expediente.dni}`}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Datos de Contacto Compactos */}
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                          <Phone className="w-3 h-3" /> Teléfono
                        </span>
                        <p className="text-xs font-medium text-slate-700">{expediente.telefono}</p>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                          <Mail className="w-3 h-3" /> E-mail
                        </span>
                        <p className="text-xs font-medium text-slate-700 truncate" title={expediente.correo || undefined}>{expediente.correo}</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. DETALLE DOCUMENTARIO (Expediente) */}
                <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center gap-2">
                    <FileBox className="w-4 h-4 text-slate-500" />
                    <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide">Expediente</h4>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* Asunto */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Asunto</span>
                      <p className="text-sm text-slate-800 leading-relaxed font-medium">
                        {expediente.asunto}
                      </p>
                    </div>

                    {/* Grid de Metadatos */}
                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 bg-slate-50 p-3 rounded-md border border-slate-100">
                      <DetailRow label="N° Documento" value={expediente.numero_documento} className="text-xs" />
                      <DetailRow label="Folios" value={expediente.numero_folios} className="text-xs" />
                      <DetailRow label="Fecha Registro" value={fechaCreacion} className="text-xs" />
                      <DetailRow label="Expediente CIP" value={expediente.cip} className="text-xs" />
                    </div>

                    {/* Archivos */}
                    <div className="space-y-2 pt-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Adjuntos</span>
                      {expediente.archivo_principal ? (
                        <div className="flex items-center justify-between p-2 rounded-md border border-blue-100 bg-blue-50/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-blue-600" />
                            <span className="text-xs font-medium text-blue-900 truncate">Archivo Principal</span>
                          </div>
                          <Button size="icon" variant="ghost" className="h-6 w-6" asChild>
                            <a href={expediente.archivo_principal} target="_blank">
                              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                            </a>
                          </Button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No hay archivo principal.</p>
                      )}

                      {expediente.anexos?.length > 0 && (
                        <div className="pl-2 border-l-2 border-slate-100 space-y-1">
                          {expediente.anexos.map(anexo => (
                            <a key={anexo.id} href={anexo.archivo_anexo} target="_blank" className="flex items-center gap-2 text-xs text-slate-600 hover:text-primary hover:underline">
                              <Paperclip className="w-3 h-3" /> {anexo.descripcion}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

              </div>

              {/* === COLUMNA 2: FLUJO DE GESTIÓN (SOLICITUD) === */}
              {hasSolicitud && solicitud && (
                <div className="flex flex-col h-full gap-4">

                  {/* Card Principal de Estado */}
                  <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
                    <div className="px-4 py-3 bg-amber-50/50 border-b border-amber-100/50 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-amber-600" />
                        <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wide">Gestión del Trámite</h4>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-mono bg-white border-amber-200 text-amber-700">
                        {solicitud.id_publico}
                      </Badge>
                    </div>

                    <div className="p-4 space-y-6 flex-1">

                      {/* Estado Actual Grande */}
                      <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-100 text-center space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estado Actual</span>
                        {statusConfig && (
                          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border ${statusConfig.color} bg-white`}>
                            <statusConfig.icon className="w-4 h-4" />
                            <span className="text-sm font-bold">{solicitud.estado.replace(/_/g, " ")}</span>
                          </div>
                        )}
                        <p className="text-[10px] text-slate-400">
                          Actualizado {fechaActualizacion}
                        </p>
                      </div>

                      {/* Línea de Tiempos Vertical */}
                      <div className="space-y-4 px-2">
                        <div className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                            <div className="w-0.5 flex-1 bg-slate-200 my-1"></div>
                          </div>
                          <div className="pb-4">
                            <span className="text-[10px] font-bold text-slate-500 uppercase block">Inicio del Trámite</span>
                            <span className="text-xs font-medium text-slate-800">{fechaCreacion}</span>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className={`w-2 h-2 rounded-full ${solicitud.fecha_limite ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase block">Fecha Límite</span>
                            {solicitud.fecha_limite ? (
                              <span className="text-xs font-bold text-amber-700">{formatDateTime(solicitud.fecha_limite)}</span>
                            ) : (
                              <span className="text-xs italic text-slate-400">Sin límite definido</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Equipo Asignado */}
                      <div className="pt-4 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase mb-3 block">Equipo Responsable</span>
                        <div className="space-y-3">
                          {/* Responsable */}
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8 border border-white shadow-sm">
                              <AvatarFallback className="bg-slate-800 text-white text-[10px]">
                                {solicitud.usuario_asignado?.first_name?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-700">
                                {solicitud.usuario_asignado?.first_name} {solicitud.usuario_asignado?.last_name}
                              </p>
                              <p className="text-[10px] text-slate-500">Asignado Principal</p>
                            </div>
                          </div>

                          {/* Colaboradores */}
                          {solicitud.usuarios_adjuntados.length > 0 && (
                            <div className="flex items-center gap-2 pl-2 border-l-2 border-slate-100">
                              {solicitud.usuarios_adjuntados.map((ua, i) => (
                                <TooltipProvider key={i}>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Avatar className="w-6 h-6 border bg-white">
                                        <AvatarFallback className="text-[9px] text-slate-500">
                                          {ua.usuario.first_name?.[0]}
                                        </AvatarFallback>
                                      </Avatar>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom">
                                      <p className="text-xs">{ua.usuario.first_name} {ua.usuario.last_name}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              ))}
                              <span className="text-[10px] text-slate-400 ml-1">Colaboradores</span>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Footer de Card: Link rápido */}
                    <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 text-center">
                      <Link href={`/dashboard/expedientes/${expediente.id}`} className="text-xs font-medium text-primary hover:underline flex items-center justify-center gap-1">
                        Ver bitácora completa <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>


        {/* ================= FOOTER ================= */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t border-border bg-muted/20 shrink-0">
          <Button variant="outline" onClick={onClose} className="h-10 sm:h-9 w-full sm:w-auto">
            Cerrar
          </Button>
          <Button className="bg-foreground text-background hover:bg-foreground/90 h-10 sm:h-9 gap-2 w-full sm:w-auto" asChild>
            <Link
              href={`/dashboard/expedientes/${expediente.id}`}
              rel="noopener noreferrer"
            >
              <FileText className="w-4 h-4" />
              Ver Detalles Completos
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
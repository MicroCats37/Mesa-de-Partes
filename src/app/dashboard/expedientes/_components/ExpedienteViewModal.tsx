"use client";

import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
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
  const fechaCreacion = format(
    new Date(expediente.fecha_creacion),
    "dd MMM yyyy, HH:mm",
    { locale: es },
  );
  const fechaActualizacion = format(
    new Date(expediente.fecha_actualizacion),
    "dd MMM yyyy, HH:mm",
    { locale: es },
  );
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

        {/* ================= BODY (SCROLL NATIVO) ================= */}
        {/* Cambiado ScrollArea por un div nativo con overflow-y-auto */}
        <div className="flex-1 overflow-y-auto min-h-0 w-full p-4 sm:p-6 space-y-6 sm:space-y-8">
            
            {/* 1. INFORMACIÓN DEL SOLICITANTE */}
            <section>
              <SectionTitle title="Datos del Solicitante" icon={User} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                
                {/* Tarjeta Principal */}
                <div className="p-4 sm:p-5 bg-card rounded-xl border border-border shadow-sm flex flex-col gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">
                      Nombre / Razón Social
                    </span>
                    <p className="text-base sm:text-lg font-bold text-foreground mt-1 leading-tight wrap-break-words">
                      {isJuridica
                        ? expediente.razon_social
                        : `${expediente.nombres} ${expediente.apellidos}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {expediente.ruc && (
                      <div className="bg-muted/50 px-2.5 py-1.5 rounded-md border border-border flex items-center max-w-full">
                        <span className="text-[10px] font-bold text-muted-foreground mr-2 shrink-0">
                          RUC:
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-medium truncate">
                          {expediente.ruc}
                        </span>
                      </div>
                    )}
                    {expediente.dni && (
                      <div className="bg-muted/50 px-2.5 py-1.5 rounded-md border border-border flex items-center max-w-full">
                        <span className="text-[10px] font-bold text-muted-foreground mr-2 shrink-0">
                          DNI:
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-medium truncate">
                          {expediente.dni}
                        </span>
                      </div>
                    )}
                  </div>

                  {isJuridica &&
                    (expediente.nombres || expediente.apellidos) && (
                      <div className="mt-1 pt-3 border-t border-border">
                        <DetailRow
                          label="Representante"
                          value={`${expediente.nombres} ${expediente.apellidos}`}
                        />
                      </div>
                    )}
                </div>

                {/* Datos de Contacto */}
                <div className="flex flex-col gap-3 sm:gap-4 justify-center">
                  <div className="flex items-center gap-3 sm:gap-4 p-3 rounded-lg border border-dashed border-border">
                    <div className="p-2 bg-muted rounded-full text-muted-foreground shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <DetailRow label="Teléfono" value={expediente.telefono} />
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 p-3 rounded-lg border border-dashed border-border overflow-hidden">
                    <div className="p-2 bg-muted rounded-full text-muted-foreground shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <DetailRow
                      label="Correo Electrónico"
                      value={expediente.correo}
                      className="break-all"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. DETALLES DEL EXPEDIENTE */}
            <section>
              <SectionTitle title="Detalles del Documento" icon={FileBox} />
              <div className="bg-muted/30 rounded-xl p-4 sm:p-5 border border-border/60">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 sm:gap-y-6 gap-x-4 mb-4 sm:mb-6">
                  <DetailRow
                    label="N° Documento"
                    value={expediente.numero_documento}
                  />
                  <DetailRow
                    label="N° Folios"
                    value={expediente.numero_folios}
                  />
                  <DetailRow label="Fecha Creación" value={fechaCreacion} />
                  <DetailRow
                    label="Última Actualización"
                    value={fechaActualizacion}
                  />
                </div>

                <div className="bg-background p-3 sm:p-4 rounded-lg border border-border">
                  <span className="text-[10px] uppercase font-bold text-primary/70  mb-1.5 flex items-center gap-1.5">
                    <Hash className="w-3 h-3" /> Asunto del Expediente
                  </span>
                  <p className="text-sm text-foreground leading-relaxed font-medium -wrap-break-words">
                    {expediente.asunto}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-border/60">
                  <UserInfo
                    user={expediente.creado_por}
                    label="Registrado Por"
                  />
                  {expediente.modificado_por && (
                    <UserInfo
                      user={expediente.modificado_por}
                      label="Modificado Por"
                    />
                  )}
                </div>
              </div>
            </section>
             {/* 4. ARCHIVOS ADJUNTOS */}
            <section>
              <SectionTitle title="Archivos Adjuntos de Expediente" icon={Paperclip} />

              <div className="space-y-3">
                {/* Archivo Principal */}
                {expediente.archivo_principal ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors group cursor-default gap-3">
                    <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                      <div className="p-2 sm:p-2.5 bg-background rounded-lg text-primary shadow-sm border border-primary/10 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          Archivo Principal
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          Documento original del expediente
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="default"
                      size="sm"
                      className="w-full sm:w-auto h-9 px-4 gap-2 shadow-sm"
                      asChild
                    >
                      <a
                        href={expediente.archivo_principal}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Abrir
                      </a>
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 sm:p-6 rounded-xl border border-dashed border-border bg-muted/20 text-center">
                    <span className="text-xs text-muted-foreground italic">
                      Sin archivo principal
                    </span>
                  </div>
                )}

                {/* Anexos */}
                {expediente.anexos && expediente.anexos.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-3 pl-1">
                      Anexos Adicionales ({expediente.anexos.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {expediente.anexos.map((anexo) => (
                        <div
                          key={anexo.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:border-primary/40 hover:shadow-sm transition-all group gap-2"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="p-1.5 bg-muted rounded text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                              <Paperclip className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-xs font-semibold text-foreground truncate"
                                title={anexo.descripcion}
                              >
                                {anexo.descripcion}
                              </p>
                              <p className="text-[10px] text-muted-foreground truncate">
                                Documento Anexo
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                            asChild
                          >
                            <a
                              href={anexo.archivo_anexo}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>       
            {/* 3. SOLICITUD / FLUJO */}
            {hasSolicitud && solicitud && (
              <section>
                <SectionTitle title="Estado del Flujo" icon={Briefcase} />
                <div className="border border-primary/20 bg-primary/5 rounded-xl overflow-hidden">
                  
                  {/* Cabecera Solicitud */}
                  <div className="px-4 py-3 sm:px-5 bg-primary/10 border-b border-primary/20 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-primary uppercase flex items-center gap-1.5 shrink-0">
                        <Timer className="w-3.5 h-3.5" /> Solicitud Activa
                      </span>
                      <Badge
                        variant="outline"
                        className="bg-background border-primary/30 text-primary text-[10px] shadow-sm"
                      >
                        {solicitud.id_publico}
                      </Badge>
                    </div>
                    {solicitud.fecha_limite && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/70">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Límite:{" "}
                        <span className="text-foreground whitespace-nowrap">
                          {format(
                            new Date(solicitud.fecha_limite),
                            "dd/MM/yyyy",
                            { locale: es },
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                  

                  {/* Cuerpo Solicitud */}
                  <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    <UserInfo
                      user={solicitud.usuario_asignado}
                      label="Responsable Actual"
                    />

                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-3 pl-1">
                        Usuarios Adjuntados ({solicitud.usuarios_adjuntados.length})
                      </span>
                      {solicitud.usuarios_adjuntados.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {solicitud.usuarios_adjuntados.map((ua: any) => (
                            <TooltipProvider key={ua.id}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Avatar className="h-9 w-9 border-2 border-background shadow-sm cursor-help hover:scale-105 transition-transform">
                                    <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
                                      {ua.usuario.first_name?.[0]}
                                      {ua.usuario.last_name?.[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="text-xs font-bold">
                                    {ua.usuario.first_name}{" "}
                                    {ua.usuario.last_name}
                                  </p>
                                  <p className="text-[10px] opacity-80">
                                    {ua.usuario.area?.nombre}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 border border-dashed border-border rounded-lg bg-background/50 text-center">
                          <span className="text-xs text-muted-foreground italic">
                            Sin Colaboradores
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
        
            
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
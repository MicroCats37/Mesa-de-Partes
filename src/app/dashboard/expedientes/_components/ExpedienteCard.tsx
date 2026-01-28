"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Edit,
  ExternalLink,
  Eye,
  FileText,
  Hash,
  Layers,
  Mail,
  Paperclip,
  Phone,
  Send,
  Settings,
  User,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react"; // Hook useState necesario
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// --- IMPORTS DE TUS TIPOS ---
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente } from "@/validations/expedientes";

// --- MODALES ---
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import ModalComentariosSolicitud from "../../solicitudes/_components/modal/ModalComentario/ModalComentarioSolicitud";

interface ExpedienteCardProps {
  user: LoginUserData;
  expediente: Expediente;
  onView: (expediente: Expediente) => void;
  onEditExpediente: (expediente: Expediente) => void;
  onEditSolicitud: (expediente: Expediente) => void;
  currentUserId?: number;
}

// =====================================================================
// HELPERS VISUALES (Ajustados a Primary)
// =====================================================================

const LabelValue = ({
  label,
  value,
  icon: Icon,
  className = "",
  highlight = false,
}: {
  label: string;
  value: string | number | null | undefined;
  icon?: any;
  className?: string;
  highlight?: boolean;
}) => (
  <div className={`flex flex-col gap-0.5 ${className}`}>
    <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wider flex items-center gap-1.5 opacity-90">
      {Icon && <Icon className="w-3 h-3" />} {label}
    </span>
    <span
      className={`text-xs font-semibold truncate block ${highlight ? "text-foreground" : "text-slate-700"}`}
      title={String(value || "")}
    >
      {value || (
        <span className="opacity-40 text-[10px] italic font-normal">--</span>
      )}
    </span>
  </div>
);

// Helper para avatar
const UserBadge = ({ user }: { user: any }) => {
  if (!user)
    return (
      <span className="text-xs text-muted-foreground italic">Sin asignar</span>
    );

  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`;

  return (
    <div className="flex items-center gap-2 max-w-full bg-background border border-border rounded-full pr-3 py-0.5 pl-0.5 shadow-sm">
      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary border border-primary/20 shrink-0">
        {initials}
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        <p className="text-[10px] font-bold truncate leading-none text-foreground">
          {user.first_name} {user.last_name}
        </p>
        {user.area?.nombre && (
          <p className="text-[9px] text-muted-foreground truncate leading-none scale-95 origin-left mt-0.5">
            {user.area.nombre}
          </p>
        )}
      </div>
    </div>
  );
};

// =====================================================================
// COMPONENTE PRINCIPAL
// =====================================================================

export function ExpedienteCard({
  user,
  expediente,
  onView,
  onEditExpediente,
  onEditSolicitud,
}: ExpedienteCardProps) {
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false); // Estado para modal comentarios

  // A. DATOS
  const solicitud = expediente.solicitud;
  const isJuridica = expediente.tipo_persona === "JURIDICA";

  // Fechas
  const createdDate = format(
    new Date(expediente.fecha_creacion),
    "dd/MM/yyyy HH:mm",
    { locale: es },
  );
  const updatedDate = format(
    new Date(expediente.fecha_actualizacion),
    "dd/MM/yyyy HH:mm",
    { locale: es },
  );

  // Lógica de Solicitud
  const solStartDate = solicitud?.fecha_creacion
    ? format(new Date(solicitud.fecha_creacion), "dd/MM/yy", { locale: es })
    : null;
  const limitDate = solicitud?.fecha_limite
    ? new Date(solicitud.fecha_limite)
    : null;
  const isOverdue =
    limitDate && limitDate < new Date() && !solicitud?.finalizado;

  // Colores de estado (Mantienen semántica universal)
  const getStatusColor = (status: string) => {
    if (!status) return "bg-slate-100 text-slate-700";
    switch (status) {
      case "COMPLETADA":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "EN_PROCESO":
        return "bg-slate-50 text-slate-700 border-slate-200";
      case "EN_GESTION_MP":
        return "bg-cip-red/10 text-cip-red border-cip-red/20";
      case "OBSERVADA":
        return "bg-cip-gold/10 text-cip-gold-dark border-cip-gold/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // Lógica de Archivos
  const hasPrincipal = !!expediente.archivo_principal;
  const anexosCount = expediente.anexos?.length || 0;

  let filesLabel = "Documentos";
  if (hasPrincipal && anexosCount > 0)
    filesLabel = `Principal + Anexos (${anexosCount})`;
  else if (hasPrincipal) filesLabel = "Archivo Principal";
  else if (anexosCount > 0) filesLabel = `Anexos (${anexosCount})`;
  const isSameDateExpediente = createdDate === updatedDate;
  return (
    <Card className="p-0 group border border-border shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 bg-card overflow-hidden">
      <div className="p-4 space-y-3">

        {/* ========== FILA 1: ID, IDENTIDAD, CONTACTO ========== */}
        <div className="flex flex-wrap items-start gap-4">

          {/* Bloque 1: ID y Tipo */}
          <div className="flex flex-col gap-2 min-w-fit">
            <Badge variant="outline" className="font-mono text-[10px] font-bold tracking-wider bg-background text-foreground border-border h-6 px-3 w-fit">
              {expediente.id_publico}
            </Badge>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide">
              {expediente.tipo_documento?.replace(/_/g, " ")}
            </span>
          </div>

          {/* Bloque 2: Identidad (Nombre, Tipo, Documentos) */}
          <div className="flex items-start gap-2 flex-1 min-w-[200px]">
            <div className={`p-2 rounded shrink-0 border text-sm ${isJuridica ? "bg-cip-gold/10 border-cip-gold/20 text-cip-gold-dark" : "bg-slate-50 border-slate-100 text-slate-600"}`}>
              {isJuridica ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm text-foreground">
                  {isJuridica ? expediente.razon_social : `${expediente.nombres} ${expediente.apellidos}`}
                </h3>
                <Badge className={`px-2 py-0.5 text-[12px] h-5 shrink-0 ${isJuridica ? "bg-cip-gold text-white hover:bg-cip-gold-dark" : "bg-slate-600 text-white hover:bg-slate-700"}`}>
                  {isJuridica ? "JURÍDICA" : "NATURAL"}
                </Badge>
              </div>
              <div className="text-[9px] text-muted-foreground mt-1">
                {expediente.ruc && <span className="font-mono font-semibold">RUC: {expediente.ruc}</span>}
                {expediente.dni && <span className="ml-3 font-mono font-semibold">DNI: {expediente.dni}</span>}
              </div>
            </div>
          </div>

          {/* Bloque 3: Contacto */}
          <div className="flex flex-col gap-1.5 text-[9px] min-w-fit">
            {expediente.telefono && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-muted-foreground opacity-60 shrink-0" />
                <span className="font-semibold text-foreground">{expediente.telefono}</span>
              </div>
            )}
            {expediente.correo && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-muted-foreground opacity-60 shrink-0" />
                <span className="font-semibold text-foreground truncate max-w-[200px]">{expediente.correo}</span>
              </div>
            )}
            {expediente.numero_folios > 0 && (
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-muted-foreground opacity-60 shrink-0" />
                <span className="font-semibold text-foreground">Folios: {expediente.numero_folios}</span>
              </div>
            )}
          </div>
        </div>

        {/* ========== FILA 2: ASUNTO EXPEDIENTE ========== */}
        {expediente.asunto && (
          <div className=" border rounded-md p-3 bg-background">
            <span className="text-[12px] font-bold uppercase tracking-wide block mb-1 text-muted-foreground">Asunto Expediente</span>
            <p className="text-[10px] font-medium text-foreground line-clamp-2">{expediente.asunto}</p>
          </div>
        )}

        {/* ========== FILA 3: ARCHIVOS EXPEDIENTE ========== */}
        {(expediente.archivo_principal || expediente.anexos?.length > 0) && (
          <div className="border border-border rounded-md p-3 space-y-2 bg-background">
            <span className="text-[12px] font-bold text-muted-foreground uppercase tracking-wide block">Documentos Expediente</span>

            {/* Archivo Principal */}
            {expediente.archivo_principal && (
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-muted-foreground">Archivo:</span>
                <a
                  href={expediente.archivo_principal}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 text-[9px] font-semibold hover:bg-primary/20 transition-colors"
                  title="Descargar archivo principal"
                >
                  <FileText className="w-4 h-4" />
                  <span>Principal</span>
                </a>
              </div>
            )}

            {/* Anexos */}
            {expediente.anexos && expediente.anexos.length > 0 && (
              <div>
                <span className="text-[12px] font-semibold text-muted-foreground block mb-1.5">Anexos:</span>
                <div className="flex flex-wrap gap-2">
                  {expediente.anexos.map((anexo) => (
                    <a
                      key={anexo.id}
                      href={anexo.archivo_anexo}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[9px] font-medium hover:bg-slate-200 transition-colors"
                      title={anexo.descripcion}
                    >
                      <Paperclip className="w-3 h-3" />
                      <span>{anexo.descripcion || "Anexo"}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== FILA 4: FECHA CREACIÓN EXPEDIENTE ========== */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary opacity-70 shrink-0" />
            <span className="text-[12px] font-bold text-muted-foreground uppercase tracking-wide">Creado:</span>
            <div className="text-[10px] sm:text-[9px] font-semibold text-foreground">{createdDate}</div>
          </div>

          {!isSameDateExpediente && (
            <div className="flex items-center gap-2 sm:ml-auto">
              <Clock className="w-4 h-4 text-amber-600 opacity-70 shrink-0" />
              <span className="text-[12px] font-bold text-amber-600 uppercase tracking-wide">Modificado:</span>
              <div className="text-[10px] sm:text-[9px] font-semibold text-amber-600">{updatedDate}</div>
            </div>
          )}
        </div>

        {/* ========== FILA 5: SOLICITUD (SEPARADA Y DESTACADA) ========== */}
        {solicitud && (
          <div className="border-2 border-primary/30 rounded-lg p-4 bg-primary/5 space-y-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary shrink-0" />
              <span className="text-[10px] font-bold text-primary uppercase tracking-wide">Solicitud en Proceso</span>
              <Badge variant="outline" className={`${getStatusColor(solicitud.estado)} border text-[9px] px-2 h-5`}>
                {solicitud.estado?.replace(/_/g, " ")}
              </Badge>
            </div>

            {/* Usuario Asignado y Área */}
            {solicitud.usuario_asignado && (
              <div className="bg-white rounded-md p-2.5 border border-primary/10">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0">
                    {solicitud.usuario_asignado.first_name?.[0]}
                    {solicitud.usuario_asignado.last_name?.[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-bold text-foreground truncate">
                      {solicitud.usuario_asignado.first_name} {solicitud.usuario_asignado.last_name}
                    </div>
                    <div className="text-[12px] text-muted-foreground truncate">
                      Área: {solicitud.usuario_asignado.area?.nombre || "Sin área"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Fechas Solicitud */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {solicitud.fecha_creacion && (
                <div className="bg-white rounded-md p-2 border border-primary/10">
                  <div className="text-[12px] font-bold text-muted-foreground uppercase">Inicio Solicitud</div>
                  <div className="text-[9px] font-semibold text-foreground mt-1">{format(new Date(solicitud.fecha_creacion), "dd/MM/yyyy HH:mm", { locale: es })}</div>
                </div>
              )}
              {limitDate && (
                <div className={`rounded-md p-2 border-2 ${isOverdue ? "bg-red-50 border-red-200" : "bg-white border-primary/10"}`}>
                  <div className={`text-[12px] font-bold uppercase ${isOverdue ? "text-red-700" : "text-muted-foreground"}`}>Límite Solicitud</div>
                  <div className={`text-[9px] font-semibold mt-1 flex items-center gap-1 ${isOverdue ? "text-red-700" : "text-foreground"}`}>
                    {format(limitDate, "dd/MM/yyyy HH:mm", { locale: es })}
                    {isOverdue && <AlertTriangle className="w-3 h-3 fill-current" />}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== FILA 6: ACCIONES ========== */}
        <div className="flex items-center gap-2 justify-end pt-2 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-[12px] font-medium px-3 bg-transparent hover:bg-slate-50"
            onClick={() => onView(expediente)}
          >
            <Eye className="w-3.5 h-3.5 mr-1.5" /> Ver Detalle
          </Button>

          {/* Botón Comentarios (Solo si hay solicitud) */}
          {solicitud && (
            <Dialog open={isCommentModalOpen} onOpenChange={setIsCommentModalOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-8 text-[12px] font-medium px-3 bg-muted/50 hover:bg-muted text-muted-foreground"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                  ({solicitud.comentarios?.length || 0})
                </Button>
              </DialogTrigger>
              <ModalComentariosSolicitud solicitudActual={solicitud} />
            </Dialog>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Settings className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!solicitud && (
                <DropdownMenuItem onClick={() => onEditExpediente(expediente)}>
                  <Edit className="w-4 h-4 mr-2" /> Editar Expediente
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onEditSolicitud(expediente)}>
                <Briefcase className="w-4 h-4 mr-2" />{solicitud ? "Administrar Solicitud" : "Crear Solicitud"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}
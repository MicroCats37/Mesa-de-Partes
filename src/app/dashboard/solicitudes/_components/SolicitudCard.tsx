"use client";

import {
  differenceInDays,
  formatDistanceToNow,
  parseISO,
} from "date-fns";
import { es } from "date-fns/locale";
import { formatDateTime } from "@/lib/utils";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  MoreVertical,
  Paperclip,
  Repeat2,
  Send,
  Timer,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// --- COMPONENTS ---
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// --- TYPES & SCHEMAS ---
import type { LoginUserData } from "@/schemas/auth";
import { Expediente } from "@/validations/expedientes";
import type {
  SolicitudCard as SolicitudCardType,
  SolicitudUpdateFormData,
} from "@/validations/solicitudes";
import {
  useUpdateSolicitud,
} from "../_hooks/useSolicitudes";
import ModalSolicitudForm from "./ModalCrearSolicitud";
// --- MODALES ---
import ModalComentariosSolicitud from "./modal/ModalComentario/ModalComentarioSolicitud"; // Ajusta la ruta

// =========================================================================
// CONFIGURACIÓN DE ESTADOS (Estilo Refinado)
// =========================================================================
const estadoConfig: Record<
  string,
  { label: string; className: string; icon: React.ReactNode }
> = {
  EN_GESTION_MP: {
    label: "En Gestión MP",
    className:
      "bg-cip-red/10 text-cip-red border-cip-red/20 hover:bg-cip-red/20",
    icon: <FileText className="h-3 w-3" />,
  },
  REENVIO_MP: {
    label: "Reenvío a MP",
    className: "bg-cip-red/20 text-cip-red-dark border-cip-red/30 hover:bg-cip-red/30",
    icon: <Repeat2 className="h-3 w-3" />,
  },
  ENVIADO_A_AREA: {
    label: "Enviado a Área",
    className: "bg-cip-gold/10 text-cip-gold-dark border-cip-gold/20 hover:bg-cip-gold/20",
    icon: <Send className="h-3 w-3" />,
  },
  EN_TRAMITE_AREA: {
    label: "En Trámite",
    className:
      "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200",
    icon: <Clock className="h-3 w-3" />,
  },
  CERRADO: {
    label: "Cerrado",
    className: "bg-slate-200 text-slate-600 border-slate-300",
    icon: <Lock className="h-3 w-3" />,
  },
  COMPLETADA: {
    label: "Completada",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  DEFAULT: {
    label: "Desconocido",
    className: "bg-gray-50 text-gray-600 border-gray-200",
    icon: <AlertCircle className="h-3 w-3" />,
  },
};

// =========================================================================
// HELPERS
// =========================================================================
const getUserInitials = (user: {
  first_name?: string | null;
  last_name?: string | null;
  username: string;
}) => {
  if (user.first_name && user.last_name) {
    return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
  }
  return user.username.substring(0, 2).toUpperCase();
};

const getRequesterName = (expediente: any) => {
  if (expediente.razon_social) return expediente.razon_social;
  return `${expediente.nombres || ""} ${expediente.apellidos || ""}`.trim();
};

interface SolicitudCardProps {
  user: LoginUserData;
  solicitud: SolicitudCardType;
  // Puedes pasar una función onEdit si quieres manejar el click de "Gestionar" desde el padre
}

export function SolicitudCard({ solicitud, user }: SolicitudCardProps) {
  const [isModalSolicitudOpen, setIsModalSolicitudOpen] = useState(false);
  const SolicitudupdateMutation = useUpdateSolicitud();
  const handleSaveSolicitud = async (data: SolicitudUpdateFormData) => {
    await SolicitudupdateMutation.mutateAsync({ id: solicitud.id, data });
  };

  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const config = estadoConfig[solicitud.estado] || estadoConfig.DEFAULT;

  // --- DATOS COMPUTADOS ---
  const fechaCreacion = parseISO(solicitud.fecha_creacion);
  const fechaLimite = solicitud.fecha_limite
    ? parseISO(solicitud.fecha_limite)
    : null;
  const now = new Date();

  // Lógica de Vencimiento
  const isOverdue = fechaLimite && fechaLimite < now && !solicitud.finalizado;
  const daysLeft = fechaLimite ? differenceInDays(fechaLimite, now) : null;

  // Lógica de Solicitante
  const requesterName = getRequesterName(solicitud.expediente);
  const requesterId =
    solicitud.expediente!.ruc || solicitud.expediente!.dni || "S/N";

  // Estilo de Borde Lateral (Indicador de Estado Crítico)
  const borderClass = isOverdue
    ? "border-l-4 border-l-cip-red"
    : solicitud.finalizado
      ? "border-l-4 border-l-emerald-500"
      : "border-l-4 border-l-cip-gold";

  return (
    <Card
      className={`flex flex-col shadow-sm hover:shadow-md transition-shadow duration-200 ${borderClass}`}
    >
      {/* 1. HEADER: ID, Estado y Menú */}
      <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg tracking-tight text-foreground">
              {solicitud.expediente!.id_publico}
            </span>
            <Badge
              variant="outline"
              className={`gap-1 pr-2.5 font-semibold ${config.className}`}
            >
              {config.icon} {config.label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Creado{" "}
            {formatDistanceToNow(fechaCreacion, {
              addSuffix: true,
              locale: es,
            })}
          </p>
        </div>

        {/* Placeholder para menú de acciones rápidas si lo necesitas */}
        {/* <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground">
          <MoreVertical className="h-4 w-4" />
        </Button> */}
      </CardHeader>

      <Separator className="opacity-50" />

      {/* 2. CONTENIDO: Grid de Información */}
      <CardContent className="p-4 grid gap-4">
        {/* A. SOLICITANTE */}
        <div className="flex items-start gap-3">
          <div className="p-2 bg-muted/30 rounded-full shrink-0">
            <User className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Solicitante
            </p>
            <p
              className="text-sm font-semibold truncate text-foreground"
              title={requesterName}
            >
              {requesterName}
            </p>
            <p className="text-xs text-muted-foreground font-mono">
              {solicitud.expediente!.tipo_documento}: {requesterId}
            </p>
          </div>
        </div>

        {/* B. PLAZOS & ASIGNACIÓN */}
        <div className="grid grid-cols-2 gap-4">
          {/* Plazo */}
          <div
            className={`p-2.5 rounded-lg border ${isOverdue ? "bg-red-50 border-red-100" : "bg-muted/20 border-border/50"}`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Timer
                className={`h-3.5 w-3.5 ${isOverdue ? "text-red-600" : "text-primary"}`}
              />
              <span
                className={`text-xs font-bold uppercase ${isOverdue ? "text-red-700" : "text-muted-foreground"}`}
              >
                Plazo
              </span>
            </div>
            {fechaLimite ? (
              <>
                <p
                  className={`text-sm font-bold ${isOverdue ? "text-red-700" : "text-foreground"}`}
                >
                  {formatDateTime(solicitud.fecha_limite)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {isOverdue
                    ? "Vencido hace días"
                    : `${daysLeft} días restantes`}
                </p>
              </>
            ) : (
              <p className="text-xs italic text-muted-foreground">
                Sin fecha límite
              </p>
            )}
          </div>

          {/* Usuario Asignado */}
          <div className="p-2.5 rounded-lg border bg-muted/20 border-border/50 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Asignado
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6 border border-background">
                <AvatarFallback className="text-[9px] bg-primary text-primary-foreground">
                  {getUserInitials(solicitud.usuario_asignado)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  {solicitud.usuario_asignado.first_name}
                </p>
                <p className="text-[9px] text-muted-foreground truncate">
                  {solicitud.usuario_asignado.area?.nombre || "Sin Área"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* C. META INFO (Usuarios Adjuntados y Adjuntos) */}
        <div className="flex items-center justify-between pt-1">
          {/* Avatares de Usuarios Adjuntados */}
          <div className="flex items-center gap-1.5 mb-1">
            <Users
              className={`h-3.5 w-3.5 ${isOverdue ? "text-red-600" : "text-primary"}`}
            />
            <span
              className={`text-xs font-bold uppercase ${isOverdue ? "text-red-700" : "text-muted-foreground"}`}
            >
              Usuarios Adjuntados
            </span>
            <div className="flex -space-x-2">
              {solicitud.usuarios_adjuntados.length > 0 ? (
                solicitud.usuarios_adjuntados.slice(0, 3).map((ua, i) => (
                  <TooltipProvider key={i}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Avatar className="h-6 w-6 border-2 border-background ring-1 ring-border/20">
                          <AvatarFallback className="text-[8px] bg-slate-200 text-slate-700 font-bold">
                            {getUserInitials(ua.usuario)}
                          </AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">
                          {ua.usuario.first_name} {ua.usuario.last_name}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))
              ) : (
                <span className="text-[10px] text-muted-foreground italic pl-1">
                  Sin Usuarios Adjuntados
                </span>
              )}
              {solicitud.usuarios_adjuntados.length > 3 && (
                <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[8px] font-bold text-muted-foreground">
                  +{solicitud.usuarios_adjuntados.length - 3}
                </div>
              )}
            </div>
          </div>

          {/* Contadores */}
          <div className="flex items-center gap-3 text-muted-foreground">
            {solicitud.anexos.length > 0 && (
              <div
                className="flex items-center gap-1 text-xs"
                title="Evidencias adjuntas"
              >
                <Paperclip className="h-3.5 w-3.5" />
                <span>{solicitud.anexos.length}</span>
              </div>
            )}
            <div
              className="flex items-center gap-1 text-xs"
              title="Comentarios"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{solicitud.comentarios.length}</span>
            </div>
          </div>
        </div>
      </CardContent>

      {/* 3. FOOTER: Acciones */}
      <CardFooter className="p-4 pt-0 flex flex-wrap gap-2 mt-auto">
        <Link
          href={`/dashboard/expedientes/${solicitud.expediente!.id}`}
          className="flex-1"
        >
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto flex-1 text-xs font-semibold h-8"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            Ver Detalles
          </Button>
        </Link>

        {/* Botón Comentarios */}
        <Dialog open={isCommentModalOpen} onOpenChange={setIsCommentModalOpen}>
          <DialogTrigger asChild>
            <Button
              variant="secondary"
              size="sm"
              className="w-full sm:w-auto flex-1 text-xs font-semibold h-8 bg-muted hover:bg-muted/80"
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
              Comentarios ({solicitud.comentarios.length})
            </Button>
          </DialogTrigger>
          <ModalComentariosSolicitud solicitudActual={solicitud} />
        </Dialog>

        <Button
          onClick={() => setIsModalSolicitudOpen(true)}
          size="sm"
          className="w-full sm:w-auto flex-1 text-xs font-semibold h-8 bg-primary hover:bg-primary/90"
        >
          <FileText className="w-3.5 h-3.5 mr-1.5" />
          Gestionar Solicitud
        </Button>
      </CardFooter>
      <ModalSolicitudForm
        currentUser={user!}
        isOpen={isModalSolicitudOpen}
        onClose={() => setIsModalSolicitudOpen(false)}
        solicitud={solicitud}
        expediente={solicitud.expediente!}
        onSave={handleSaveSolicitud}
        isLoading={SolicitudupdateMutation.isPending}
      />
    </Card>
  );
}

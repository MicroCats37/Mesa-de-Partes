"use client";

import {
  differenceInMinutes,
  format,
  formatDistanceToNow,
  parseISO,
} from "date-fns";
import { es } from "date-fns/locale";
import {
  CalendarCheck,
  CalendarX,
  CheckCircle2,
  Clock,
  Edit,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Phone,
  Repeat2,
  Send,
  Timer,
  User,
  Users2,
} from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import type { LoginUserData } from "@/schemas/auth";
import type { Solicitud } from "@/validations/solicitudes";
// --- IMPORTS DE MODALES ---
import ModalActualizarSolicitud from "./modal/ModalActualizarSolicitud";
// Ajusta la ruta si es necesario
import ModalComentariosSolicitud from "./modal/ModalComentario/ModalComentarioSolicitud";

// =========================================================================
// !!! CONFIGURACIÓN DE ESTADOS (SIN CAMBIOS) !!!
// =========================================================================
const estadoConfig: Record<
  string,
  { label: string; color: string; bgColor: string; icon: React.ReactNode }
> = {
  EN_GESTION_MP: {
    label: "En Gestión (Mesa de Partes)",
    color: "text-blue-700",
    bgColor: "bg-blue-50 border-blue-200",
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  REENVIO_MP: {
    label: "Reenvío a Mesa de Partes",
    color: "text-red-700",
    bgColor: "bg-red-50 border-red-200",
    icon: <Repeat2 className="h-3.5 w-3.5" />,
  },
  ENVIADO_A_AREA: {
    label: "Enviado a Área Encargada",
    color: "text-indigo-700",
    bgColor: "bg-indigo-50 border-indigo-200",
    icon: <Send className="h-3.5 w-3.5" />,
  },
  EN_TRAMITE_AREA: {
    label: "En Trámite (Área)",
    color: "text-amber-700",
    bgColor: "bg-amber-50 border-amber-200",
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  CERRADO: {
    label: "Cerrado",
    color: "text-gray-700",
    bgColor: "bg-gray-200 border-gray-400",
    icon: <Lock className="h-3.5 w-3.5" />,
  },
  DEFAULT: {
    label: "Desconocido",
    color: "text-gray-700",
    bgColor: "bg-gray-100 border-gray-300",
    icon: <FileText className="h-3.5 w-3.5" />,
  },
};
// =========================================================================

// Función auxiliar para obtener el nombre completo o el username
const getFullNameOrUsername = (user: {
  first_name?: string | null;
  last_name?: string | null;
  username: string;
}) => {
  const firstName = user.first_name || "";
  const lastName = user.last_name || "";
  const fullName = `${firstName} ${lastName}`.trim();
  return fullName || user.username;
};

interface SolicitudCardProps {
  user: LoginUserData;
  solicitud: Solicitud;
}

export function SolicitudCard({ solicitud, user }: SolicitudCardProps) {
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);

  const config = estadoConfig[solicitud.estado] || estadoConfig.DEFAULT;

  // --- LÓGICA DE TIEMPOS Y CUMPLIMIENTO ---

  const fechaLimite = solicitud.fecha_limite
    ? parseISO(solicitud.fecha_limite)
    : null;
  const fechaCierre = solicitud.fecha_cierre
    ? parseISO(solicitud.fecha_cierre)
    : null;
  const fechaCreacion = parseISO(solicitud.fecha_creacion);
  const now = new Date();

  // Nombres completos para los campos de usuario
  const assignedUserName = getFullNameOrUsername(solicitud.usuario_asignado);
  const modifiedByUserName = getFullNameOrUsername(solicitud.modificado_por);

  // 1. Estado de Vencimiento/Plazo (si no está finalizado)
  const isOverdue = fechaLimite
    ? fechaLimite < now && !solicitud.finalizado
    : false;

  // 2. Estado de Cumplimiento (si está finalizado)
  let cumplimientoBadge = null;
  if (solicitud.finalizado && fechaCierre && fechaLimite) {
    if (fechaCierre <= fechaLimite) {
      cumplimientoBadge = (
        <Badge className="bg-emerald-100 text-emerald-700 text-xs font-semibold gap-1">
          <CalendarCheck className="h-3 w-3" /> A TIEMPO
        </Badge>
      );
    } else {
      const diffMinutes = differenceInMinutes(fechaCierre, fechaLimite);
      const diffHours = (diffMinutes / 60).toFixed(1);
      cumplimientoBadge = (
        <Badge className="bg-rose-100 text-rose-700 text-xs font-semibold gap-1">
          <CalendarX className="h-3 w-3" /> TARDÍA (+{diffHours}h)
        </Badge>
      );
    }
  } else if (solicitud.finalizado) {
    cumplimientoBadge = (
      <Badge
        variant="secondary"
        className="bg-green-100 text-green-700 text-xs font-semibold"
      >
        FINALIZADO
      </Badge>
    );
  }
  // ------------------------------------------

  return (
    <Card className="flex flex-col border shadow-lg transition-shadow hover:shadow-xl">
      <CardContent className="p-4 flex-1 flex flex-col justify-between">
        {/* HEADER: Status & Expediente ID */}
        <div className="flex justify-between items-start mb-4 pb-2 border-b">
          {/* Badge de Estado */}
          <Badge
            className={`text-xs font-semibold ${config.bgColor} ${config.color} uppercase`}
            variant="outline"
          >
            {config.icon}
            {config.label}
          </Badge>
          {/* ID de Expediente */}
          <span className="text-sm font-semibold text-gray-500">
            ID: {solicitud.expediente.id_publico}
          </span>
        </div>

        {/* CONTENIDO PRINCIPAL: Dividido en 2 Columnas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-4">
          {/* COLUMNA 1: DATOS DEL SOLICITANTE (Expediente) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase text-gray-700 border-b pb-1">
              Solicitante
            </h3>

            {/* Nombre y DNI */}
            <div className="space-y-0.5">
              <p className="text-base font-semibold truncate text-gray-900 leading-tight">
                {solicitud.expediente.nombres} {solicitud.expediente.apellidos}
              </p>
              <div className="flex items-center text-xs text-muted-foreground">
                <User className="h-3 w-3 mr-1.5 text-primary/70" />
                <span className="font-medium text-gray-700">
                  DNI: {solicitud.expediente.dni}
                </span>
                {/* Tipo de Documento */}
                <span className="ml-3 font-medium text-gray-700 border-l pl-3">
                  Tipo Doc: {solicitud.expediente.tipo_documento}
                </span>
              </div>
            </div>

            {/* Contacto y Ubicación (3 columnas compactas) */}
            <div className="grid grid-cols-3 gap-y-2 text-xs text-muted-foreground p-2 border rounded-md bg-gray-50">
              {/* Teléfono */}
              <div className="flex items-center truncate col-span-1">
                <Phone className="h-3 w-3 mr-1.5 text-green-600/70" />
                <span className="font-medium text-gray-700 truncate">
                  {solicitud.expediente.telefono}
                </span>
              </div>

              {/* Correo */}
              <div className="flex items-center truncate col-span-2">
                <Mail className="h-3 w-3 mr-1.5 text-red-600/70" />
                <span className="font-medium text-gray-700 truncate">
                  {solicitud.expediente.correo}
                </span>
              </div>

              {/* Ubicación */}
              <div className="flex items-center truncate col-span-3">
                <MapPin className="h-3 w-3 mr-1.5 text-blue-600/70" />
                <span className="font-medium text-gray-700 truncate">
                  {solicitud.expediente.distrito},{" "}
                  {solicitud.expediente.provincia},{" "}
                  {solicitud.expediente.departamento}
                </span>
              </div>
            </div>
          </div>

          {/* COLUMNA 2: ASIGNACIÓN Y AUDITORÍA DE TIEMPOS Y DETALLES ADICIONALES */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase text-gray-700 border-b pb-1">
              Gestión y Tiempos
            </h3>

            {/* Usuario Asignado y Cumplimiento */}
            <div className="flex justify-between items-center border-b pb-2">
              <div className="flex items-center text-sm text-gray-600 truncate">
                <User className="h-4 w-4 mr-2 text-blue-500" />
                <span className="font-medium">Asignado: </span>
                <span className="ml-1 font-semibold text-gray-800 truncate">
                  {assignedUserName}
                </span>
              </div>
              {cumplimientoBadge}
            </div>

            {/* CREADO HACE (Tiempo Transcurrido) Y ACTUALIZADO POR */}
            <div className="space-y-1">
              {/* Creado hace... */}
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="h-3 w-3 mr-2 text-gray-500" />
                <span className="font-medium">Creado: </span>
                <span className="ml-1 font-semibold text-gray-700">
                  {format(fechaCreacion, "dd/MM/yyyy HH:mm")}
                </span>
                <span className="ml-2 italic text-gray-500">
                  (
                  {formatDistanceToNow(fechaCreacion, {
                    addSuffix: true,
                    locale: es,
                  })}
                  )
                </span>
              </div>

              {/* Última Actualización y Quién */}
              <div className="flex items-center text-xs text-muted-foreground pt-1">
                <Edit className="h-3 w-3 mr-2 text-gray-500" />
                <span className="font-medium">Ultima Modificacíon: </span>
                <span className="ml-1 font-semibold text-gray-700">
                  {format(
                    parseISO(solicitud.fecha_actualizacion),
                    "dd/MM/yyyy HH:mm",
                  )}
                </span>
                <span className="ml-2 italic text-gray-500">
                  (por {modifiedByUserName})
                </span>
              </div>
            </div>

            {/* FECHAS IMPORTANTES (Límite/Cierre) */}
            <div className="space-y-2 text-xs text-muted-foreground pt-3 border-t">
              {/* Fecha Límite (Condicional a Null) */}
              <div
                className={`flex items-center gap-1.5 truncate font-semibold col-span-2 
                        ${isOverdue ? "text-red-600" : "text-orange-600"}`}
              >
                <Timer className="h-3 w-3" />
                Límite:
                <span className="text-gray-800">
                  {fechaLimite
                    ? format(fechaLimite, "dd/MM/yyyy HH:mm")
                    : "No establecido"}
                </span>
                {isOverdue && (
                  <span className="text-red-600 font-bold ml-1">(VENCIDA)</span>
                )}
              </div>

              {/* Fecha de Cierre */}
              {solicitud.fecha_cierre && (
                <div className="flex items-center gap-1.5 text-green-700 col-span-2 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  Cerrado:{" "}
                  {fechaCierre
                    ? format(fechaCierre, "dd/MM/yyyy HH:mm")
                    : "Fecha no disponible"}
                </div>
              )}
            </div>

            {/* DETALLE DE USUARIOS ADJUNTADOS */}
            <div className="space-y-2 pt-3 border-t">
              <h4 className="text-xs font-bold uppercase text-gray-700 flex items-center gap-1">
                <Users2 className="h-3 w-3 text-blue-500" /> Usuarios Adjuntados
                ({solicitud.usuarios_adjuntados.length})
              </h4>
              <div className="flex flex-wrap gap-1">
                {/* 💡 CORRECCIÓN: Acceder a item.usuario para obtener los datos del usuario */}
                {solicitud.usuarios_adjuntados.map((item, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="text-xs font-medium bg-blue-100/70 text-blue-700"
                  >
                    {item.usuario.username}
                  </Badge>
                ))}
                {solicitud.usuarios_adjuntados.length === 0 && (
                  <span className="text-xs text-muted-foreground italic">
                    Ninguno
                  </span>
                )}
              </div>
            </div>

            {/* DETALLE DE EVIDENCIAS ANEXADAS (Con Enlaces) */}
            <div className="space-y-2 pt-3 border-t">
              <h4 className="text-xs font-bold uppercase text-gray-700 flex items-center gap-1">
                <Paperclip className="h-3 w-3 text-amber-500" /> Evidencias
                Anexadas ({solicitud.evidencia_anexada.length})
              </h4>
              {solicitud.evidencia_anexada.length > 0 ? (
                <div className="space-y-1">
                  {/* Mostramos TODAS las evidencias con enlace */}
                  {solicitud.evidencia_anexada.map((evidencia) => (
                    <a
                      key={evidencia.id}
                      href={evidencia.archivo_anexo} // Enlace del archivo
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between text-xs text-gray-700 hover:text-primary transition-colors p-1 rounded-md bg-gray-50 hover:bg-gray-100 border"
                    >
                      <span className="truncate flex items-center gap-1">
                        <LinkIcon className="h-3 w-3 shrink-0" />
                        {evidencia.descripcion}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-muted-foreground italic">
                  No hay evidencias anexadas.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER: Actions */}
        <div className="flex gap-2 pt-4 border-t mt-auto">
          {/* Botón Ver Expediente (Link) */}
          <Link
            href={`/dashboard/expedientes/${solicitud.expediente.id}`}
            className="flex-1"
          >
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 bg-transparent"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ver Expediente
            </Button>
          </Link>

          {/* Botón de Comentarios */}
          <Dialog
            open={isCommentModalOpen}
            onOpenChange={setIsCommentModalOpen}
          >
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-primary hover:text-primary/90"
              >
                <MessageSquare className="h-3.5 w-3.5" />(
                {solicitud.comentarios.length})
              </Button>
            </DialogTrigger>

            <ModalComentariosSolicitud solicitudActual={solicitud} />
          </Dialog>

          {/* Botón de Editar/Actualizar */}
          {
            <ModalActualizarSolicitud
              user={user}
              solicitudActual={solicitud}
              isLoading={false}
            />
          }
        </div>
      </CardContent>
    </Card>
  );
}

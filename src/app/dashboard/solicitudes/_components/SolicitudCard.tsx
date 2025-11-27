"use client";

import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Edit2,
  FileText,
  User,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Timer,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { format, formatDistanceToNow, isPast } from "date-fns";
import { es } from "date-fns/locale";
import type { Solicitud } from "@/validations/solicitudes";

interface SolicitudCardProps {
  solicitud: Solicitud;
  onEdit: () => void;
}

const estadoConfig: Record<
  string,
  { color: string; bgColor: string; icon: React.ReactNode }
> = {
  PENDIENTE: {
    color: "text-amber-700",
    bgColor: "bg-amber-50 border-amber-200",
    icon: <Timer className="h-3.5 w-3.5" />,
  },
  EN_PROCESO: {
    color: "text-blue-700",
    bgColor: "bg-blue-50 border-blue-200",
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  EN_REVISION: {
    color: "text-purple-700",
    bgColor: "bg-purple-50 border-purple-200",
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  COMPLETADO: {
    color: "text-green-700",
    bgColor: "bg-green-50 border-green-200",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  RECHAZADO: {
    color: "text-red-700",
    bgColor: "bg-red-50 border-red-200",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
};

export function SolicitudCard({ solicitud, onEdit }: SolicitudCardProps) {
  const config = estadoConfig[solicitud.estado] || estadoConfig.PENDIENTE;
  const isVencida =
    solicitud.fecha_limite &&
    isPast(new Date(solicitud.fecha_limite)) &&
    !solicitud.finalizado;

  return (
    <Card
      className={`overflow-hidden transition-all hover:shadow-md ${isVencida ? "ring-2 ring-red-200" : ""}`}
    >
      {/* Header con estado */}
      <div className={`px-4 py-3 border-b ${config.bgColor}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`${config.color} border-current gap-1.5 font-medium`}
            >
              {config.icon}
              {solicitud.estado.replace(/_/g, " ")}
            </Badge>
            {solicitud.finalizado && (
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-700 border-green-200"
              >
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Finalizado
              </Badge>
            )}
            {isVencida && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                Vencida
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            ID: {solicitud.id}
          </span>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Expediente Info */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Expediente
              </p>
              <p className="font-semibold text-base">
                {solicitud.expediente.id_publico}
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              {solicitud.expediente.tipo_documento}
            </Badge>
          </div>
        </div>

        {/* Solicitante */}
        <div className="p-3 bg-muted/40 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
              {solicitud.expediente.nombres} {solicitud.expediente.apellidos}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <FileText className="h-3 w-3" />
              DNI: {solicitud.expediente.dni}
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="h-3 w-3" />
              {solicitud.expediente.telefono}
            </div>
            <div className="flex items-center gap-1.5 col-span-2">
              <Mail className="h-3 w-3" />
              {solicitud.expediente.correo}
            </div>
            <div className="flex items-center gap-1.5 col-span-2">
              <MapPin className="h-3 w-3" />
              {solicitud.expediente.distrito}, {solicitud.expediente.provincia},{" "}
              {solicitud.expediente.departamento}
            </div>
          </div>
        </div>

        {/* Usuario Asignado y Fechas */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Asignado a</p>
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm leading-tight">
                  {solicitud.usuario_asignado.username}
                </p>
                {solicitud.usuario_asignado.email && (
                  <p className="text-xs text-muted-foreground">
                    {solicitud.usuario_asignado.email}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Fecha Límite</p>
            {solicitud.fecha_limite ? (
              <div
                className={`flex items-center gap-1.5 ${isVencida ? "text-red-600" : ""}`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span className="font-medium">
                  {format(new Date(solicitud.fecha_limite), "dd/MM/yyyy", {
                    locale: es,
                  })}
                </span>
              </div>
            ) : (
              <span className="text-muted-foreground text-xs">
                Sin fecha límite
              </span>
            )}
          </div>
        </div>

        {/* Timestamps */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Creado:{" "}
            {formatDistanceToNow(new Date(solicitud.fecha_creacion), {
              addSuffix: true,
              locale: es,
            })}
          </div>
          {solicitud.fecha_cierre && (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle2 className="h-3 w-3" />
              Cerrado: {format(new Date(solicitud.fecha_cierre), "dd/MM/yyyy")}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Link
            href={`expedientes/${solicitud.expediente.id}`}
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
          <Button
            variant="default"
            size="sm"
            onClick={onEdit}
            className="gap-2"
          >
            <Edit2 className="h-3.5 w-3.5" />
            Editar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

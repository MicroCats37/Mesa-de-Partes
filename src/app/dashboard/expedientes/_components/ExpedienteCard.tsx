"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Edit,
  ExternalLink,
  Eye,
  Files,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  Send,
  User,
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente } from "@/validations/expedientes";
import { CreateSolicitudModal } from "./modal/ModalCrearSolicitud";

interface ExpedienteCardProps {
  user: LoginUserData;
  expediente: Expediente;
  onView: (expediente: Expediente) => void;
  onEdit: (expediente: Expediente) => void;
  currentUserId?: number;
}

function InfoRow({
  icon: Icon,
  label,
  value,
  className = "",
}: {
  icon: React.ElementType;
  label: string;
  value: string | number | null;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-2 ${className}`}>
      <Icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-sm text-foreground truncate" title={String(value)}>
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "EN_REVISION":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "EN_GESTION_MP":
      return "bg-red-100 text-red-800 border-red-300";
    case "COMPLETADA":
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
    case "EN_PROCESO":
      return "bg-sky-100 text-sky-800 border-sky-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
}

function formatStatusText(text: string) {
  if (!text) return "N/A";
  return text
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function ExpedienteCard({
  user,
  expediente,
  onView,
  onEdit,
  currentUserId,
}: ExpedienteCardProps) {
  const isJuridica = expediente.tipo_persona === "JURIDICA";
  const personTypeLabel = isJuridica ? "Jurídica" : "Natural";
  const idTypeLabel = isJuridica ? "RUC" : "DNI";
  const idValue = isJuridica ? expediente.ruc : expediente.dni;

  const mainTitle =
    isJuridica && expediente.razon_social
      ? expediente.razon_social
      : `${expediente.nombres} ${expediente.apellidos}`;

  const canEdit =
    currentUserId === expediente.creado_por.id && !expediente.solicitud;

  const [solicitudModalisOpen, useSolicitudModalisOpen] = useState(false);

  const HandleOpenModalSolicitud = () => {
    useSolicitudModalisOpen(true);
  };

  const HandleCloseModalSolicitud = () => {
    useSolicitudModalisOpen(false);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col border">
      {/* Header */}
      <div className="bg-linear-to-r from-primary/5 to-primary/10 border-b p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-5 h-5 text-primary shrink-0" />
              <span className="font-mono text-base font-bold truncate">
                {expediente.id_publico}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(
                  new Date(expediente.fecha_creacion),
                  "dd MMM yyyy, HH:mm",
                  { locale: es },
                )}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Act:{" "}
                {format(
                  new Date(expediente.fecha_actualizacion),
                  "dd MMM yyyy",
                  { locale: es },
                )}
              </span>
            </div>
          </div>

          <Badge
            className={`shrink-0 ${isJuridica ? "bg-primary text-primary-foreground" : "bg-emerald-600 text-white"}`}
          >
            {personTypeLabel}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 space-y-4">
        {/* Persona/Entidad */}
        <div className="border-b pb-4">
          <div className="flex items-start gap-3 mb-3">
            {isJuridica ? (
              <Building2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
            ) : (
              <User className="w-6 h-6 text-primary shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <p
                className="font-semibold text-foreground truncate"
                title={mainTitle}
              >
                {mainTitle}
              </p>
              <p className="text-sm text-muted-foreground">
                {idTypeLabel}:{" "}
                <span className="font-medium text-foreground">
                  {idValue || "N/A"}
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoRow
              icon={Phone}
              label="Teléfono"
              value={expediente.telefono}
            />
            <InfoRow icon={Mail} label="Correo" value={expediente.correo} />
            {isJuridica && (
              <InfoRow
                icon={User}
                label="Representante"
                value={`${expediente.nombres} ${expediente.apellidos}`}
                className="col-span-2"
              />
            )}
          </div>
        </div>

        {/* Documento */}
        <div className="grid grid-cols-2 gap-3">
          <InfoRow
            icon={Hash}
            label="N° Documento"
            value={`${expediente.numero_documento} (${expediente.tipo_documento.replace(/_/g, " ")})`}
          />
          <InfoRow
            icon={Files}
            label="Folios"
            value={expediente.numero_folios}
          />
        </div>

        {/* Creado por */}
        <div className="flex items-center gap-2 text-xs bg-muted/50 p-2 rounded-lg border">
          <Send className="w-4 h-4 text-primary shrink-0" />
          <span>
            Creado por:{" "}
            <span className="font-medium">
              {expediente.creado_por.username}
            </span>
            {expediente.creado_por.email && ` (${expediente.creado_por.email})`}
          </span>
        </div>

        {/* Solicitud asociada */}
        {expediente.solicitud && (
          <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-lg border border-amber-200 dark:border-amber-800 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Solicitud Asociada
              </h4>
              <Badge
                variant="outline"
                className={getStatusBadgeVariant(expediente.solicitud.estado)}
              >
                {formatStatusText(expediente.solicitud.estado)}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">Asignado a:</p>
                <p className="font-medium truncate">
                  {expediente.solicitud.usuario_asignado.username}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Fecha Límite:</p>
                <p
                  className={`font-medium ${
                    new Date(expediente.solicitud.fecha_limite) < new Date()
                      ? "text-destructive"
                      : "text-emerald-600"
                  }`}
                >
                  {format(
                    new Date(expediente.solicitud.fecha_limite),
                    "dd MMM yyyy",
                    { locale: es },
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Asunto y Ubicación */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-muted/50 p-3 rounded-lg border">
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Asunto
            </p>
            <p className="text-sm line-clamp-2" title={expediente.asunto}>
              {expediente.asunto}
            </p>
          </div>

          <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg border">
            <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground font-medium">
                Ubicación
              </p>
              <p className="text-sm line-clamp-2">
                {expediente.distrito}, {expediente.provincia},{" "}
                {expediente.departamento}
              </p>
            </div>
          </div>
        </div>

        {/* Archivos */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4 text-sm">
            <a
              href={expediente.archivo_principal}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <FileText className="w-4 h-4" />
              Archivo Principal
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-muted-foreground">
              {expediente.archivos_anexados.length} anexo(s)
            </span>
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="border-t bg-muted/30 p-3 flex gap-2 justify-end items-center">
        <Button variant="outline" size="sm" onClick={() => onView(expediente)}>
          <Eye className="w-4 h-4 mr-1" />
          Ver Detalle
        </Button>

        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(expediente)}
          >
            <Edit className="w-4 h-4 mr-1" />
            Editar
          </Button>
        )}

        {expediente.solicitud ? (
          <Badge variant="secondary" className="h-8 px-3">
            <Briefcase className="w-3 h-3 mr-1" />
            Con Solicitud
          </Badge>
        ) : (
          expediente.creado_por.id === user.user_id && (
            <>
              <Button
                onClick={HandleOpenModalSolicitud}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Crear Solicitud
              </Button>

              <CreateSolicitudModal
                user={user}
                isOpen={solicitudModalisOpen}
                expediente={expediente}
                onClose={HandleCloseModalSolicitud}
              ></CreateSolicitudModal>
            </>
          )
        )}
      </div>
    </Card>
  );
}

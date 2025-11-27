"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Calendar,
  FolderOpen,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import Link from "next/link";

import { useParams, useRouter } from "next/navigation";

import { useFetchExpedientesForId } from "../_hooks/useExpedientes";
import { ExpedienteDocumentsSection } from "../_components/ExpedienteDocumento";

export default function ExpedienteDetailPage() {
  const params = useParams();
  const router = useRouter();
  // Asumiendo que 'id' puede ser un array o string en Next.js, lo forzamos a string.
  const expedienteId = Array.isArray(params.id)
    ? params.id[0]
    : (params.id as string);

  const {
    data: expediente,
    isLoading,
    error,
  } = useFetchExpedientesForId(expedienteId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            className="mb-4 gap-2 text-gray-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Cargando Expediente...
          </Button>
          <div className="animate-pulse space-y-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !expediente) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="mb-4 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
          <Card className="border-red-400 bg-red-50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-red-700">
                Error al Cargar Expediente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-600 font-mono text-sm break-all">
                {error
                  ? JSON.stringify(error)
                  : "El expediente solicitado no existe o hubo un error de conexión."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const tipoPersonaLabel =
    expediente.tipo_persona === "NATURAL" ? "Persona Natural" : "Jurídica";

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-4">
            {/* Botón de Volver Destacado */}
            <Button
              onClick={() => router.back()}
              variant="outline"
              size="icon"
              className="shadow-md"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">
                {expediente.id_publico}
              </h1>
              <p className="text-gray-500 font-medium">{tipoPersonaLabel}</p>
            </div>
          </div>
          {/* Botón de Acción Principal (e.g., Editar) - Espacio para futuras acciones */}
          <Link href={`/expedientes/editar/${expediente.id_publico}`}>
            <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg">
              Editar Expediente
            </Button>
          </Link>
        </div>

        {/* Informacion del Expediente (Nueva Tarjeta) */}
        <Card className="border-l-4 border-blue-500">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-blue-700">
              <FolderOpen className="h-5 w-5" />
              Detalles del Caso
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Asunto</p>
              <p className="font-semibold text-lg">{expediente.asunto}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-gray-600">ID Interno</p>
                <p className="font-medium text-gray-800">{expediente.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Folios Registrados</p>
                <p className="font-medium text-gray-800">
                  {expediente.numero_folios}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tipo de Persona</p>
                <p className="font-medium text-gray-800">{tipoPersonaLabel}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Info Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Datos Personales/Jurídicos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Datos del Interesado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {expediente.tipo_persona === "NATURAL" ? (
                <>
                  <div>
                    <p className="text-sm text-gray-600">Nombre Completo</p>
                    <p className="font-medium">
                      {expediente.nombres} {expediente.apellidos}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      Tipo/Número de Documento
                    </p>
                    <p className="font-medium">
                      {expediente.tipo_documento} -{" "}
                      {expediente.numero_documento}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-sm text-gray-600">Razón Social</p>
                    <p className="font-medium">
                      {expediente.razon_social || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">RUC</p>
                    <p className="font-medium">{expediente.ruc || "-"}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Información de Contacto */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contacto y Domicilio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-gray-600 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{expediente.correo || "-"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-gray-600 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  <p className="font-medium">{expediente.telefono || "-"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-600 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Ubicación</p>
                  <p className="font-medium">
                    {expediente.departamento}, {expediente.provincia},{" "}
                    {expediente.distrito}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Documents Section (Se mantiene igual) */}
        <ExpedienteDocumentsSection
          documento_principal={expediente.archivo_principal}
          documentos_anexados={expediente.archivos_anexados}
        />

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Información de Trazabilidad
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-gray-600">Creado por</p>
                <p className="font-medium">
                  {expediente.creado_por.first_name || "N/A"}{" "}
                  {expediente.creado_por.last_name || ""}
                </p>
                <p className="text-xs text-gray-500">
                  @{expediente.creado_por.username}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Fecha de Creación</p>
                <p className="font-medium">
                  {new Date(expediente.fecha_creacion).toLocaleDateString(
                    "es-ES",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  )}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Última Actualización</p>
              <p className="font-medium">
                {new Date(expediente.fecha_actualizacion).toLocaleDateString(
                  "es-ES",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  },
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

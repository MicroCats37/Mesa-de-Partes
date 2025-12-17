"use client";

import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  User,
  UserCircle,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge"; // Asegúrate de tener este componente, si no, usa un div con clases
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator"; // Componente standard de shadcn, opcional si no lo tienes
import { ExpedienteDocumentsSection } from "../_components/ExpedienteDocumento";
import { useFetchExpedienteById } from "../_hooks/useExpedientes";

export default function ExpedienteDetailPage() {
  const params = useParams();
  const router = useRouter();

  const expedienteId = Array.isArray(params.id)
    ? params.id[0]
    : (params.id as string);

  const {
    data: expediente,
    isLoading,
    error,
  } = useFetchExpedienteById(expedienteId);

  // --- LOADING STATE MEJORADO ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/20 p-6 flex flex-col gap-6">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-64 bg-gray-200 rounded-xl animate-pulse" />
          <div className="h-64 bg-gray-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  // --- ERROR STATE ---
  if (error || !expediente) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <h2 className="text-xl font-bold text-destructive">
          No se pudo cargar el expediente
        </h2>
        <Button onClick={() => router.back()} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Volver
        </Button>
      </div>
    );
  }

  // --- HELPERS ---
  const isPersonaNatural = expediente.tipo_persona === "NATURAL";

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-muted/10 p-4 md:p-8 space-y-6">
      {/* 1. HEADER: Navegación y Título Principal */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                {expediente.id_publico}
              </h1>
              <Badge
                variant={isPersonaNatural ? "default" : "secondary"}
                className="uppercase text-[10px] tracking-wider"
              >
                {isPersonaNatural ? "Natural" : "Jurídica"}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* 2. GRID PRINCIPAL */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* COLUMNA IZQUIERDA (2/3): Información Principal */}
        <div className="md:col-span-2 space-y-6">
          {/* Tarjeta de Datos del Solicitante */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-muted/30">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                {isPersonaNatural ? (
                  <User className="w-4 h-4 text-primary" />
                ) : (
                  <Building2 className="w-4 h-4 text-primary" />
                )}
                Datos del Solicitante
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Nombre / Razón Social
                </p>
                <p className="text-sm font-semibold mt-1">
                  {isPersonaNatural
                    ? `${expediente.nombres} ${expediente.apellidos}`
                    : expediente.razon_social}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Documento Identidad
                </p>
                <p className="text-sm font-medium mt-1 font-mono text-foreground/80">
                  {isPersonaNatural
                    ? `DNI: ${expediente.dni} `
                    : `RUC: ${expediente.ruc}`}
                </p>
                {/* Mostrar el otro doc si existe y es jurídica */}
                {!isPersonaNatural && expediente.numero_documento && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {expediente.tipo_documento}: {expediente.numero_documento}
                  </p>
                )}
              </div>

              {/* Sección de Contacto Compacta */}
              <div className="md:col-span-2 flex flex-col md:flex-row gap-4 pt-2">
                <div className="flex items-center gap-2 bg-blue-50/50 p-2 rounded-md border border-blue-100 flex-1">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-900">
                    {expediente.correo}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-green-50/50 p-2 rounded-md border border-green-100 flex-1">
                  <Phone className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-900">
                    {expediente.telefono}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tarjeta del Asunto (Detalle del Caso) */}
          <Card className="shadow-sm border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                Asunto del Expediente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-foreground/90 bg-muted/20 p-4 rounded-md border border-border">
                {expediente.asunto}
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {expediente.numero_folios}
                </span>{" "}
                folios registrados en total.
              </div>
            </CardContent>
          </Card>

          {/* DOCUMENTOS */}
          <ExpedienteDocumentsSection
            documento_principal={expediente.archivo_principal}
            documentos_anexados={expediente.archivos_anexados}
          />
        </div>

        {/* COLUMNA DERECHA (1/3): Metadata y Trazabilidad */}
        <div className="space-y-6">
          {/* Ubicación */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-muted/30">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500" /> Ubicación
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Departamento</p>
                <p className="text-sm font-medium">{expediente.departamento}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Provincia</p>
                <p className="text-sm font-medium">{expediente.provincia}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Distrito</p>
                <p className="text-sm font-medium">{expediente.distrito}</p>
              </div>
            </CardContent>
          </Card>

          {/* Trazabilidad (Timeline vertical simple) */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-muted/30">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-500" /> Trazabilidad
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-6 relative pl-2">
                {/* Línea vertical decorativa */}
                <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-muted" />

                {/* Item 1: Creación */}
                <div className="relative pl-6">
                  <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-background border-2 border-primary z-10" />
                  <p className="text-xs font-semibold text-primary">Creado</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(expediente.fecha_creacion as any)}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-foreground/80 bg-muted/50 w-fit px-2 py-0.5 rounded">
                    <UserCircle className="w-3 h-3" />
                    {expediente.creado_por.first_name}{" "}
                    {expediente.creado_por.last_name}
                  </div>
                </div>

                {/* Item 2: Actualización */}
                <div className="relative pl-6">
                  <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-background border-2 border-muted-foreground z-10" />
                  <p className="text-xs font-semibold text-muted-foreground">
                    Última actualización
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(expediente.fecha_actualizacion as any)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

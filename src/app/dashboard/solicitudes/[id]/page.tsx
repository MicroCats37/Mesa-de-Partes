"use client";

import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Link as LinkIcon,
  MessageSquare,
  Paperclip,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getUserCookie } from "@/lib/auth/utils";
import type { LoginUserData } from "@/schemas/auth";
// Tu modal
import { useAppStore } from "@/store/authStorage"; // Asumo que aquí guardas el user logueado
import type { Solicitud } from "@/validations/solicitudes";
import ModalActualizarSolicitud from "../_components/modal/ModalActualizarSolicitud";
import { useFetchSolicitudById } from "../_hooks/useSolicitudes";

export default function SolicitudDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<LoginUserData | undefined>(undefined); // Obtener usuario logueado para el modal
  useEffect(() => {
    getUserCookie()
      .then(setUser)
      .catch(() => {});
  }, []);
  // Obtener ID
  const solicitudId = Array.isArray(params.id) ? params.id[0] : params.id;

  // Fetch Data
  const {
    data: solicitud,
    isLoading,
    isError,
  } = useFetchSolicitudById(solicitudId);

  if (isLoading)
    return (
      <div className="p-8 flex justify-center text-muted-foreground">
        Cargando solicitud...
      </div>
    );
  if (isError || !solicitud)
    return (
      <div className="p-8 text-destructive">Error al cargar la solicitud.</div>
    );

  // --- HELPERS VISUALES ---

  const getEstadoBadgeColor = (estado: string) => {
    if (estado.includes("FINALIZADO") || estado.includes("CERRADO"))
      return "bg-green-100 text-green-700 border-green-200 hover:bg-green-100";
    if (estado.includes("RECHAZADO") || estado.includes("OBSERVADO"))
      return "bg-red-100 text-red-700 border-red-200 hover:bg-red-100";
    if (estado.includes("EN_GESTION"))
      return "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100";
    return "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100";
  };

  const isVencida = solicitud.fecha_limite
    ? new Date(solicitud.fecha_limite) < new Date()
    : false;

  return (
    <div className="min-h-screen bg-muted/10 p-4 md:p-8 space-y-6">
      {/* --- HEADER --- */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="h-6 px-2 -ml-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Volver
            </Button>
            <span>/</span>
            <span className="text-sm">Detalle de Solicitud</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            Solicitud
            <Badge
              variant="outline"
              className={getEstadoBadgeColor(solicitud.estado)}
            >
              {solicitud.estado.replace(/_/g, " ")}
            </Badge>
          </h1>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            Creada{" "}
            {formatDistanceToNow(new Date(solicitud.fecha_creacion), {
              addSuffix: true,
              locale: es,
            })}
            {solicitud.finalizado && (
              <span className="text-green-600 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Finalizada
              </span>
            )}
          </p>
        </div>

        {/* --- ACCIONES (MODAL) --- */}
        <div className="flex items-center gap-3">
          {user && (
            <ModalActualizarSolicitud user={user} solicitudActual={solicitud} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* === COLUMNA IZQUIERDA (2/3) === */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. INFORMACIÓN DEL EXPEDIENTE */}
          <Card className="border-l-4 border-l-blue-500 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Expediente Vinculado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between bg-muted/30 p-4 rounded-lg border">
                <div>
                  <Link
                    href={`/dashboard/expedientes/${solicitud.expediente.id}`}
                    className="text-lg font-bold text-blue-600 hover:underline flex items-center gap-2"
                  >
                    {solicitud.expediente.id_publico}
                    <LinkIcon className="w-4 h-4" />
                  </Link>
                  <div className="text-sm text-muted-foreground mt-1">
                    {solicitud.expediente.nombres}{" "}
                    {solicitud.expediente.apellidos}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />{" "}
                    {solicitud.expediente.departamento},{" "}
                    {solicitud.expediente.distrito}
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/dashboard/expedientes/${solicitud.expediente.id}`}
                  >
                    Ver Expediente
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 2. EVIDENCIA ANEXADA */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2 border-b bg-muted/20">
              <CardTitle className="text-base flex items-center gap-2">
                <Paperclip className="w-4 h-4" /> Evidencias y Adjuntos
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {solicitud.evidencia_anexada.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  No hay archivos de evidencia adjuntos.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {solicitud.evidencia_anexada.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/30 transition-colors"
                    >
                      <div className="p-2 bg-red-100 text-red-600 rounded">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {file.descripcion || "Sin descripción"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(
                            new Date(file.fecha_creacion),
                            "dd MMM yyyy",
                            { locale: es },
                          )}
                        </p>
                        <a
                          href={file.archivo_anexo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                        >
                          Descargar / Ver Archivo
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. COMENTARIOS (HILO DE CONVERSACIÓN) */}
          <Card className="shadow-sm flex flex-col h-auto">
            <CardHeader className="border-b pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> Historial de Comentarios
                <Badge variant="secondary" className="ml-auto">
                  {solicitud.comentarios.length}
                </Badge>
              </CardTitle>
              <CardDescription>
                Seguimiento e interacciones del caso
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden relative">
              <ScrollArea className="h-full p-4">
                <CommentThread comentarios={solicitud.comentarios} />
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* === COLUMNA DERECHA (1/3) === */}
        <div className="space-y-6">
          {/* CARD: PLAZOS Y FECHAS */}
          <Card
            className={`shadow-sm border-t-4 ${isVencida ? "border-t-red-500" : "border-t-green-500"}`}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium uppercase text-muted-foreground">
                Plazos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Fecha Límite</span>
                  {isVencida && !solicitud.finalizado && (
                    <Badge variant="destructive" className="text-[10px]">
                      Vencido
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-lg font-bold">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  {solicitud.fecha_limite
                    ? format(new Date(solicitud.fecha_limite), "dd MMM yyyy", {
                        locale: es,
                      })
                    : "Sin límite"}
                </div>
                {solicitud.fecha_limite && !solicitud.finalizado && (
                  <p
                    className={`text-xs mt-1 ${isVencida ? "text-red-600" : "text-muted-foreground"}`}
                  >
                    {formatDistanceToNow(new Date(solicitud.fecha_limite), {
                      addSuffix: true,
                      locale: es,
                    })}
                  </p>
                )}
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Actualización</p>
                  <p className="text-sm font-medium">
                    {format(
                      new Date(solicitud.fecha_actualizacion),
                      "dd/MM/yy HH:mm",
                    )}
                  </p>
                </div>
                {solicitud.fecha_cierre && (
                  <div>
                    <p className="text-xs text-muted-foreground">Cierre</p>
                    <p className="text-sm font-medium">
                      {format(
                        new Date(solicitud.fecha_cierre),
                        "dd/MM/yy HH:mm",
                      )}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* CARD: RESPONSABLES */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2 border-b bg-muted/20">
              <CardTitle className="text-sm font-medium uppercase text-muted-foreground flex items-center gap-2">
                <User className="w-4 h-4" /> Personal Asignado
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-6">
              {/* Responsable Principal */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Responsable Principal
                </p>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                      {solicitud.usuario_asignado.first_name?.[0]}
                      {solicitud.usuario_asignado.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">
                      {solicitud.usuario_asignado.first_name}{" "}
                      {solicitud.usuario_asignado.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @{solicitud.usuario_asignado.username}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                      {solicitud.usuario_asignado.email}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Modificado Por */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <History className="w-3 h-3" /> Última Modificación
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">
                    {solicitud.modificado_por.first_name}{" "}
                    {solicitud.modificado_por.last_name}
                  </span>
                </div>
              </div>

              {/* Usuarios Adjuntados */}
              {solicitud.usuarios_adjuntados.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      Colaboradores Adjuntos
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {solicitud.usuarios_adjuntados.map((ua) => (
                        <div
                          key={ua.id}
                          className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md flex items-center gap-1"
                        >
                          <User className="w-3 h-3 opacity-50" />
                          {ua.usuario.username}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// COMPONENTE HELPER: HILO DE COMENTARIOS (Recursivo/Arbol)
// =========================================================

// Tipo auxiliar para el árbol de comentarios
type ComentarioTree = Solicitud["comentarios"][0] & {
  children: ComentarioTree[];
};

function CommentThread({
  comentarios,
}: {
  comentarios: Solicitud["comentarios"];
}) {
  // 1. Convertir lista plana a árbol
  const commentTree = useMemo(() => {
    const map = new Map<number, ComentarioTree>();
    const roots: ComentarioTree[] = [];

    // Inicializar mapa
    comentarios.forEach((c) => {
      map.set(c.id, { ...c, children: [] });
    });

    // Construir jerarquía
    comentarios.forEach((c) => {
      const node = map.get(c.id);
      if (c.parent) {
        const parent = map.get(c.parent);
        if (parent && node) {
          parent.children.push(node);
        }
      } else if (node) {
        roots.push(node);
      }
    });

    // Ordenar por fecha (más recientes abajo en el root, o arriba según preferencia)
    // Aquí ordenamos los roots por fecha ascendente (cronológico)
    return roots.sort(
      (a, b) =>
        new Date(a.fecha_creacion).getTime() -
        new Date(b.fecha_creacion).getTime(),
    );
  }, [comentarios]);

  if (commentTree.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        No hay comentarios en esta solicitud.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {commentTree.map((rootComment) => (
        <CommentItem key={rootComment.id} comment={rootComment} level={0} />
      ))}
    </div>
  );
}

function CommentItem({
  comment,
  level,
}: {
  comment: ComentarioTree;
  level: number;
}) {
  return (
    <div
      className={`relative ${level > 0 ? "ml-6 mt-3 pl-4 border-l-2 border-muted" : ""}`}
    >
      <div className="flex gap-3">
        <Avatar className="w-8 h-8 mt-1 border">
          <AvatarFallback className="text-xs bg-slate-200 text-slate-700">
            {comment.usuario.first_name?.[0]}
            {comment.usuario.last_name?.[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {comment.usuario.first_name} {comment.usuario.last_name}
              </span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(comment.fecha_creacion), "dd MMM HH:mm", {
                  locale: es,
                })}
              </span>
            </div>
          </div>

          <div className="text-sm text-foreground/90 bg-muted/30 p-2 rounded-md rounded-tl-none">
            {comment.texto}
          </div>

          {/* Archivos adjuntos al comentario */}
          {comment.archivos_anexados &&
            comment.archivos_anexados.length > 0 && (
              <div className="mt-2 space-y-1">
                {comment.archivos_anexados.map((file) => (
                  <a
                    key={file.id}
                    href={file.archivo_anexo}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 w-fit px-2 py-1 rounded hover:underline"
                  >
                    <Paperclip className="w-3 h-3" />{" "}
                    {file.descripcion || "Adjunto"}
                  </a>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* Recursividad para hijos */}
      {comment.children.length > 0 && (
        <div className="mt-2">
          {comment.children
            .sort(
              (a, b) =>
                new Date(a.fecha_creacion).getTime() -
                new Date(b.fecha_creacion).getTime(),
            )
            .map((child) => (
              <CommentItem key={child.id} comment={child} level={level + 1} />
            ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Hash,
  Layers,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Send,
  Timer,
  User,
  Activity,
  FileSearch
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// --- COMPONENTES ---
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// --- AUTH & UTILS ---
import { getUserCookie } from "@/lib/auth/utils";
import type { LoginUserData } from "@/schemas/auth";
import { useCreateSolicitud, useUpdateSolicitud } from "../../solicitudes/_hooks/useSolicitudes";
import { useFetchExpedienteById } from "../_hooks/useExpedientes";

// --- MODALES Y FORMS ---
import ModalSolicitudForm from "../../solicitudes/_components/ModalCrearSolicitud";
import { CommentSection } from "../../solicitudes/_components/comentarios";
import { ExpedienteCreateFormData, ExpedienteUpdateFormData } from "@/validations/expedientes";
import { SolicitudCreateFormData, SolicitudUpdateFormData } from "@/validations/solicitudes";

// =====================================================================
// HELPERS
// =====================================================================

const DetailRow = ({ label, value, icon: Icon }: any) => (
  <div className="space-y-1">
    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </p>
    <p className="text-sm font-medium text-foreground wrap-break-word leading-snug">
      {value || <span className="italic text-muted-foreground/40">--</span>}
    </p>
  </div>
);

const UserBadge = ({ user, role, color = "bg-slate-100" }: any) => {
  if (!user) return <span className="text-xs text-muted-foreground italic">No asignado</span>;
  return (
    <div className={`flex items-center gap-3 p-2 rounded-lg border border-border/50 ${color}`}>
      <Avatar className="h-7 w-7 border border-background shadow-sm">
        <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
          {user.first_name?.[0]}{user.last_name?.[0]}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {role && <p className="text-[8px] font-bold text-muted-foreground uppercase leading-none mb-1">{role}</p>}
        <p className="text-xs font-semibold text-foreground truncate leading-none">
          {user.first_name} {user.last_name}
        </p>
      </div>
    </div>
  );
};

export default function ExpedienteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [isModalSolicitudOpen, setIsModalSolicitudOpen] = useState(false);
  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  const expedienteId = Array.isArray(params.id) ? params.id[0] : (params.id as string);
  const { data: expediente, isLoading, error } = useFetchExpedienteById(expedienteId);

  useEffect(() => {
    getUserCookie().then(setUser).catch(() => { });
  }, []);

  const SolicitudcreateMutation = useCreateSolicitud();
  const SolicitudupdateMutation = useUpdateSolicitud();

  const handleSaveSolicitud = async (data: SolicitudCreateFormData | SolicitudUpdateFormData) => {
    if (expediente && !expediente.solicitud) {
      await SolicitudcreateMutation.mutateAsync(data as SolicitudCreateFormData);
    } else if (expediente?.solicitud) {
      await SolicitudupdateMutation.mutateAsync({ id: expediente.solicitud.id, data } as { id: number | string; data: SolicitudUpdateFormData });
    }
    setIsModalSolicitudOpen(false);
  };

  if (isLoading) return <div className="p-8 animate-pulse space-y-4"><div className="h-12 bg-muted rounded-lg w-full" /><div className="h-64 bg-muted rounded-lg w-full" /></div>;
  if (error || !expediente) return <div className="p-20 text-center"><Button onClick={() => router.back()}>Volver</Button></div>;

  const isJuridica = expediente.tipo_persona === "JURIDICA";
  const solicitud = expediente.solicitud;
  const hasSolicitud = !!solicitud;

  const getStatusConfig = (status: string) => {
    switch (status?.toUpperCase()) {
      case "EN_GESTION_MP": return { bg: "bg-orange-100", text: "text-orange-700", icon: Timer };
      case "EN_PROCESO": return { bg: "bg-blue-100", text: "text-blue-700", icon: Clock };
      case "COMPLETADA": return { bg: "bg-emerald-100", text: "text-emerald-700", icon: CheckCircle2 };
      default: return { bg: "bg-slate-100", text: "text-slate-700", icon: FileText };
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      {/* HEADER PRINCIPAL */}
      <div className="bg-white border-b sticky top-0 z-20 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
            <Button onClick={() => router.back()} variant="ghost" size="icon" className="-ml-2 md:ml-0"><ArrowLeft /></Button>
            <div className="flex-1 md:flex-none min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-widest truncate">Expediente Digital</span>
                <Badge variant="outline" className="font-mono text-[10px] md:text-xs">{expediente.id_publico}</Badge>
              </div>
              <h1 className="text-lg md:text-xl font-bold text-slate-900 leading-tight truncate">
                {isJuridica ? expediente.razon_social : `${expediente.nombres} ${expediente.apellidos}`}
              </h1>
            </div>
          </div>
          <Button onClick={() => setIsModalSolicitudOpen(true)} className="w-full md:w-auto gap-2 shadow-lg text-xs md:text-sm">
            {hasSolicitud ? <><Briefcase className="w-4 h-4" /> Gestionar Flujo</> : <><Send className="w-4 h-4" /> Iniciar Trámite</>}
          </Button>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-12 gap-6 md:gap-8">

          {/* ==========================================================
              SECCIÓN 1: DATOS DEL EXPEDIENTE (ESTÁTICO) 
              ========================================================== */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <FileSearch className="w-5 h-5 text-slate-400" />
              <h2 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Información de Origen</h2>
            </div>

            {/* Datos Solicitante */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="py-3 px-4 bg-slate-50/50 border-b">
                <CardTitle className="text-xs font-bold flex items-center gap-2 uppercase text-slate-500">
                  <User className="w-3.5 h-3.5" /> Datos del Solicitante
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-1 gap-4">
                <DetailRow label={isJuridica ? "RUC" : "DNI"} value={isJuridica ? expediente.ruc : expediente.dni} icon={Hash} />
                <DetailRow label="Correo Electrónico" value={expediente.correo} icon={Mail} />
                <DetailRow label="Teléfono" value={expediente.telefono} icon={Phone} />
              </CardContent>
            </Card>

            {/* Datos Técnicos Documento */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="py-3 px-4 bg-slate-50/50 border-b">
                <CardTitle className="text-xs font-bold flex items-center gap-2 uppercase text-slate-500">
                  <FileText className="w-3.5 h-3.5" /> Detalles del Documento
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <DetailRow label="Tipo" value={expediente.tipo_documento} />
                  <DetailRow label="Folios" value={expediente.numero_folios} icon={Layers} />
                </div>
                <Separator />
                <DetailRow label="Asunto" value={expediente.asunto} />
                {expediente.archivo_principal && (
                  <Button variant="outline" className="w-full justify-start gap-2 text-xs" asChild>
                    <a href={expediente.archivo_principal} target="_blank"><ExternalLink className="w-3.5 h-3.5" /> Ver PDF Original</a>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ==========================================================
              SECCIÓN 2: FLUJO DE LA SOLICITUD (DINÁMICO)
              ========================================================== */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Seguimiento y Flujo de Trabajo</h2>
              </div>
              {hasSolicitud && (
                <Badge className={`${getStatusConfig(solicitud.estado).bg} ${getStatusConfig(solicitud.estado).text} border-none px-4`}>
                  {solicitud.estado.replace(/_/g, " ")}
                </Badge>
              )}
            </div>

            {hasSolicitud ? (
              <div className="flex flex-col gap-6 h-full">

                {/* 1. FICHA DE DATOS VITALES (Fechas, Responsables, Tiempos) */}
                <Card className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* A. Tiempos */}
                    <div className="space-y-4">
                      <DetailRow
                        label="Fecha de Inicio"
                        value={format(new Date(solicitud.fecha_creacion), "PPP", { locale: es })}
                        icon={Calendar}
                      />
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <Timer className="w-3 h-3 text-red-500" />
                          Vencimiento
                        </p>
                        <p className={`text-sm font-bold ${solicitud.fecha_limite ? 'text-red-600' : 'text-slate-500'}`}>
                          {solicitud.fecha_limite ? format(new Date(solicitud.fecha_limite), "dd/MM/yy") : "Sin límite"}
                        </p>
                      </div>
                    </div>

                    {/* B. Responsable */}
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <User className="w-3 h-3" /> Especialista Asignado
                      </p>
                      <UserBadge user={solicitud.usuario_asignado} role="Responsable" color="bg-primary/5 border-primary/10" />
                    </div>

                    {/* C. Equipo */}
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <Layers className="w-3 h-3" /> Equipo de Apoyo
                      </p>
                      {solicitud.usuarios_adjuntados.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {solicitud.usuarios_adjuntados.slice(0, 3).map((ua: any) => (
                            <UserBadge key={ua.id} user={ua.usuario} />
                          ))}
                          {solicitud.usuarios_adjuntados.length > 3 && (
                            <span className="text-xs text-muted-foreground italic pl-1">+{solicitud.usuarios_adjuntados.length - 3} más...</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">Sin colaboradores</span>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 2. EVIDENCIAS Y ADJUNTOS DE RESPUESTA */}
                {solicitud.anexos.length > 0 && (
                  <Card className="shadow-sm border-slate-200">
                    <CardHeader className="py-3 px-4 bg-slate-50/50 border-b">
                      <CardTitle className="text-xs font-bold flex items-center gap-2 uppercase text-slate-500">
                        <Paperclip className="w-3.5 h-3.5" /> Evidencias de Gestión ({solicitud.anexos.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <ScrollArea className="max-h-[200px]">
                        <div className="divide-y divide-slate-100">
                          {solicitud.anexos.map((anexo: any) => (
                            <div key={anexo.id} className="p-3 flex items-center justify-between hover:bg-slate-50 px-4">
                              <span className="text-xs font-medium text-slate-600 truncate flex-1 mr-4">{anexo.descripcion}</span>
                              <Button variant="ghost" size="sm" className="h-7 gap-2 text-xs" asChild>
                                <a href={anexo.archivo_anexo} target="_blank"><Download className="w-3 h-3" /> Descargar</a>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}

                {/* 3. LÍNEA DE TIEMPO Y COMENTARIOS (Principal) */}
                <Card className="flex-1 min-h-[500px] border-slate-200 shadow-md flex flex-col">
                  <CardHeader className="py-3 px-5 border-b bg-white shrink-0">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <MessageSquare className="w-4 h-4 text-primary" />
                        Historial de Conversación
                      </CardTitle>
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                        {solicitud.comentarios.length} mensajes
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 p-0 overflow-hidden relative">
                    <div className="absolute inset-0">
                      <CommentSection
                        comentarios={solicitud.comentarios}
                        solicitudId={String(solicitud.id)}
                        expedienteId={String(expediente.id)}
                        isFinalizado={solicitud.finalizado}
                        variant="page"
                        showHeader={false} // Header ya manejado por la Card ext
                      />
                    </div>
                  </CardContent>
                </Card>

              </div>
            ) : (
              /* ESTADO CUANDO NO HAY SOLICITUD */
              <Card className="bg-slate-50 border-dashed border-2 border-slate-200 flex flex-col items-center justify-center py-20 h-full min-h-[400px]">
                <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                  <Send className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="font-bold text-slate-600">No se ha iniciado el flujo de trabajo</h3>
                <p className="text-sm text-slate-400 max-w-xs text-center mt-2 mb-6">
                  Este expediente está registrado pero no tiene un flujo de atención activo. Inicia el trámite para asignar responsables y plazos.
                </p>
                <Button onClick={() => setIsModalSolicitudOpen(true)} variant="outline" className="gap-2 border-primary/20 hover:bg-primary/5 text-primary sticky top-4">
                  <Briefcase className="w-4 h-4" /> Configurar Flujo de Atención
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* MODAL UNIFICADO */}
      <ModalSolicitudForm
        currentUser={user!}
        isOpen={isModalSolicitudOpen}
        onClose={() => setIsModalSolicitudOpen(false)}
        solicitud={expediente?.solicitud}
        expediente={expediente}
        onSave={handleSaveSolicitud}
        isLoading={SolicitudcreateMutation.isPending || SolicitudupdateMutation.isPending}
      />
    </div>
  );
}
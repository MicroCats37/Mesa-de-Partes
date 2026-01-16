"use client";

import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  FileText,
  Hash,
  Layers,
  Mail,
  Paperclip,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
  Timer,
  Briefcase,
  Download,
  ExternalLink,
  Send,
  MessageSquare,
  UserCheck,
  Users,
  MapPin,
  History
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect, useState } from "react";

// --- COMPONENTS UI ---
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// --- MODALES Y HOOKS --- // Ajusta la ruta a tu modal
// import ModalCrearSolicitud from "../../_components/modal/ModalCrearSolicitud"; // Importa tu modal de crear si lo tienes separado
import { useFetchExpedienteById } from "../_hooks/useExpedientes";
import { SolicitudFormData } from "@/validations/solicitudes";
import { getUserCookie } from "@/lib/auth/utils";
import { LoginUserData } from "@/schemas/auth";
import { Expediente } from "@/validations/expedientes";
import { useCreateSolicitud, useUpdateSolicitud } from "../../solicitudes/_hooks/useSolicitudes";
import ModalSolicitudForm from "../../solicitudes/_components/ModalCrearSolicitud";
import { CommentThread } from "@/components/general/comment/CommentThread";

// Asumo que tienes un hook de auth

// =====================================================================
// HELPERS VISUALES
// =====================================================================

const DetailRow = ({ label, value, icon: Icon, className = "" }: any) => (
  <div className={`space-y-1 ${className}`}>
    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 opacity-80">
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </p>
    <p className="text-sm font-medium text-foreground break-words leading-snug">
      {value || <span className="italic text-muted-foreground/40">--</span>}
    </p>
  </div>
);

const UserBadge = ({ user, role, color = "bg-slate-100" }: { user: any; role?: string; color?: string }) => {
  if (!user) return <span className="text-xs text-muted-foreground italic">No asignado</span>;
  return (
    <div className={`flex items-center gap-3 p-2.5 rounded-lg border border-border/50 ${color}`}>
      <Avatar className="h-8 w-8 border border-background shadow-sm">
        <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
          {user.first_name?.[0]}{user.last_name?.[0]}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {role && <p className="text-[9px] font-bold text-muted-foreground uppercase mb-0.5">{role}</p>}
        <p className="text-xs font-semibold text-foreground truncate">
          {user.first_name} {user.last_name}
        </p>
        <p className="text-[10px] text-muted-foreground truncate">{user.area?.nombre}</p>
      </div>
    </div>
  );
};

// =====================================================================
// PÁGINA PRINCIPAL
// =====================================================================

export default function ExpedienteDetailPage() {
  const params = useParams();
  const router = useRouter(); // Obtenemos usuario actual para permisos
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); // Estado para el modal

  const expedienteId = Array.isArray(params.id) ? params.id[0] : (params.id as string);
  const { data: expediente, isLoading, error } = useFetchExpedienteById(expedienteId);

  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- ESTADO DEL MODAL (Centralizado) ---

  const [isModalSolicitudOpen, setIsModalSolicitudOpen] = useState(false);

  // Obtener usuario
  useEffect(() => {
    getUserCookie()
      .then(setUser)
      .catch(() => { });
  }, []);

  const SolicitudcreateMutation = useCreateSolicitud();
  const SolicitudupdateMutation = useUpdateSolicitud();


  const formDataToObject = (formData: FormData) => {
    const obj: Record<string, any> = {};
    for (const [key, value] of formData.entries()) {
      obj[key] = value instanceof File ? value.name : value;
    }
    return obj;
  };
  const handleSaveSolicitud = async (data: SolicitudFormData) => {
    console.log("DEBUG:", formDataToObject(data as FormData));

    if (
      expediente &&
      (expediente.solicitud === null ||
        expediente.solicitud === undefined)
    ) {
      await SolicitudcreateMutation.mutateAsync(data);
    }
    else if (expediente?.solicitud) {
      await SolicitudupdateMutation.mutateAsync({
        id: expediente.solicitud.id,
        data: data, // 👈 envuelto correctamente
      });
    }
  };

  // --- LOADING ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/10 p-8 space-y-6 animate-pulse">
        <div className="h-10 w-1/3 bg-muted rounded-md" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 bg-muted rounded-xl" />
          <div className="h-96 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  // --- ERROR ---
  if (error || !expediente) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="p-4 rounded-full bg-red-50 text-red-500"><AlertCircle className="w-8 h-8" /></div>
        <h2 className="text-xl font-bold">No se encontró el expediente</h2>
        <Button onClick={() => router.back()} variant="outline">Volver</Button>
      </div>
    );
  }

  // --- VARIABLES ---
  const isJuridica = expediente.tipo_persona === "JURIDICA";
  const solicitud = expediente.solicitud;
  const hasSolicitud = !!solicitud;

  // Fechas
  const createdDate = format(new Date(expediente.fecha_creacion), "dd MMM yyyy, HH:mm", { locale: es });
  const updatedDate = format(new Date(expediente.fecha_actualizacion), "dd MMM yyyy, HH:mm", { locale: es });

  // Configuración de Estado
  const getStatusConfig = (status: string) => {
    switch (status?.toUpperCase()) {
      case "EN_GESTION_MP": return { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", icon: Timer };
      case "EN_PROCESO": return { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", icon: Clock };
      case "COMPLETADA": return { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: CheckCircle2 };
      default: return { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200", icon: FileText };
    }
  };
  const statusConfig = solicitud ? getStatusConfig(solicitud.estado) : null;





  return (
    <div className="min-h-screen bg-muted/10 pb-20">

      {/* 1. HEADER & ACCIONES */}
      <div className="bg-background border-b border-border sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            {/* Título y Breadcrumb */}
            <div className="flex items-start gap-4">
              <Button onClick={() => router.back()} variant="ghost" size="icon" className="mt-1">
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </Button>
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold tracking-tight text-foreground">{expediente.id_publico}</h1>
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                    {expediente.tipo_documento.replace(/_/g, " ")}
                  </Badge>
                  {solicitud?.finalizado && (
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Finalizado
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {createdDate}</span>
                  <span className="flex items-center gap-1"><History className="w-3.5 h-3.5" /> Actualizado: {updatedDate}</span>
                </div>
              </div>
            </div>

            {/* BOTONES DE ACCIÓN (AQUÍ ESTÁ EL BOTÓN QUE PEDÍAS) */}
            <div className="flex items-center gap-2">
              {hasSolicitud ? (
                // Si existe solicitud -> Botón de Gestionar (Abre tu ModalActualizarSolicitud)
                <Button
                  onClick={() => setIsEditModalOpen(true)} // <--- ESTO ABRE EL MODAL
                  className="bg-primary hover:bg-primary/90 shadow-sm gap-2"
                >
                  <Briefcase className="w-4 h-4" />
                  Gestionar Solicitud
                </Button>
              ) : (
                // Si NO existe -> Botón de Crear (Debe abrir ModalCrearSolicitud)
                expediente?.solicitud === null ? (
                  <Button onClick={isModalSolicitudOpen ? () => setIsModalSolicitudOpen(false) : () => setIsModalSolicitudOpen(true)} className="bg-primary hover:bg-primary/90 shadow-sm gap-2">
                    <Send className="w-4 h-4" />
                    Iniciar Solicitud
                  </Button>
                ) : (
                  <Button onClick={isModalSolicitudOpen ? () => setIsModalSolicitudOpen(false) : () => setIsModalSolicitudOpen(true)} className="bg-primary hover:bg-primary/90 shadow-sm gap-2">
                    <Send className="w-4 h-4" />
                    Flujo de Solicitud
                  </Button>

                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. CONTENIDO GRID */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* === COLUMNA IZQUIERDA (Info Estática) - Span 7 === */}
        <div className="lg:col-span-7 space-y-8">

          {/* A. TARJETA DE IDENTIDAD */}
          <Card className="border-l-4 border-l-primary/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                {isJuridica ? <Building2 className="w-5 h-5 text-primary" /> : <User className="w-5 h-5 text-primary" />}
                Información del Solicitante
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid sm:grid-cols-2 gap-6">
              <div className="col-span-2">
                <DetailRow
                  label="Nombre / Razón Social"
                  value={isJuridica ? expediente.razon_social : `${expediente.nombres} ${expediente.apellidos}`}
                  className="text-lg"
                />
              </div>
              <DetailRow label={isJuridica ? "RUC" : "DNI"} value={isJuridica ? expediente.ruc : expediente.dni} icon={Hash} />
              {isJuridica && <DetailRow label="Representante" value={`${expediente.nombres} ${expediente.apellidos}`} icon={User} />}
              <DetailRow label="Correo Electrónico" value={expediente.correo} icon={Mail} />
              <DetailRow label="Teléfono" value={expediente.telefono} icon={Phone} />
            </CardContent>
          </Card>

          {/* B. DETALLES DEL DOCUMENTO */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-muted-foreground" /> Detalles del Documento
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <DetailRow label="N° Documento" value={expediente.numero_documento} />
                <DetailRow label="Folios" value={expediente.numero_folios} icon={Layers} />
                <DetailRow label="Tipo" value={expediente.tipo_documento} />
              </div>

              <div className="bg-muted/30 p-4 rounded-lg border border-border">
                <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Asunto</p>
                <p className="text-sm text-foreground leading-relaxed font-medium">
                  {expediente.asunto || "Sin asunto."}
                </p>
              </div>

              {/* OBSERVACIONES (Del Expediente) */}
              {expediente.observaciones && (
                <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-100">
                  <p className="text-xs font-bold text-amber-700 uppercase mb-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Observaciones
                  </p>
                  <p className="text-sm text-foreground/80">{expediente.observaciones}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* C. ARCHIVOS DEL EXPEDIENTE */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Paperclip className="w-5 h-5 text-muted-foreground" /> Documentos Adjuntos
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {expediente.archivo_principal ? (
                <div className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-background rounded-md text-primary shadow-sm border border-primary/10">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Archivo Principal</p>
                      <p className="text-xs text-muted-foreground">Original del expediente</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild className="h-8 gap-2">
                    <a href={expediente.archivo_principal} target="_blank" rel="noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" /> Abrir
                    </a>
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-4">Sin archivo principal.</p>
              )}

              {expediente.anexos && expediente.anexos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {expediente.anexos.map((anexo) => (
                    <div key={anexo.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <Paperclip className="w-4 h-4 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate" title={anexo.descripcion}>{anexo.descripcion}</p>
                          <p className="text-[10px] text-muted-foreground">Anexo</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <a href={anexo.archivo_anexo} target="_blank" rel="noreferrer"><Download className="w-3.5 h-3.5" /></a>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* === COLUMNA DERECHA (Solicitud, Comentarios, Info) - Span 5 === */}
        <div className="lg:col-span-5 space-y-8">

          {/* D. TARJETA DE SOLICITUD (El "Mucho" que pedías) */}
          <Card className={`shadow-md border-t-4 ${hasSolicitud ? 'border-t-primary' : 'border-t-slate-300'}`}>
            <CardHeader className="pb-4 border-b border-border/50 bg-muted/10">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  Gestión del Trámite
                </CardTitle>
                {statusConfig && (
                  <Badge variant="outline" className={`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} font-bold px-3 py-1`}>
                    {statusConfig.icon && <statusConfig.icon className="w-3.5 h-3.5 mr-1.5" />}
                    {solicitud?.estado.replace(/_/g, " ")}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="pt-6 space-y-6">
              {hasSolicitud && solicitud ? (
                <>
                  {/* Fechas Importantes */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-muted/20 rounded-lg border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Iniciado</p>
                      <p className="text-sm font-medium">{format(new Date(solicitud.fecha_creacion), "dd/MM/yyyy", { locale: es })}</p>
                    </div>
                    <div className={`p-3 rounded-lg border ${solicitud.fecha_limite ? 'bg-red-50 border-red-100' : 'bg-muted/20 border-border'}`}>
                      <p className={`text-xs uppercase font-bold mb-1 ${solicitud.fecha_limite ? 'text-red-700' : 'text-muted-foreground'}`}>Vence</p>
                      <p className={`text-sm font-medium ${solicitud.fecha_limite ? 'text-red-900' : ''}`}>
                        {solicitud.fecha_limite ? format(new Date(solicitud.fecha_limite), "dd/MM/yyyy", { locale: es }) : "Sin plazo"}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  {/* Personal */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Responsable Asignado</p>
                      <UserBadge user={solicitud.usuario_asignado} role="Principal" color="bg-primary/5 border-primary/20" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase mb-2 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Colaboradores ({solicitud.usuarios_adjuntados.length})
                      </p>
                      {solicitud.usuarios_adjuntados.length > 0 ? (
                        <div className="space-y-2">
                          {solicitud.usuarios_adjuntados.map((ua: any) => (
                            <UserBadge key={ua.id} user={ua.usuario} />
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic pl-2">No hay colaboradores.</p>
                      )}
                    </div>
                  </div>

                  {/* Evidencias de Solicitud */}
                  {solicitud.anexos && solicitud.anexos.length > 0 && (
                    <div className="pt-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Evidencias Adjuntas</p>
                      <ScrollArea className="h-32 rounded-md border border-border bg-muted/10 p-2">
                        <div className="space-y-2">
                          {solicitud.anexos.map((evidencia: any) => (
                            <div key={evidencia.id} className="flex items-center justify-between text-xs p-2 bg-white rounded border border-border">
                              <span className="truncate flex-1 font-medium">{evidencia.descripcion}</span>
                              <a href={evidencia.archivo_anexo} target="_blank" className="text-primary hover:underline ml-2">Ver</a>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground">No se ha iniciado el flujo</p>
                  <p className="text-xs text-muted-foreground mt-1 mb-4">Este expediente está registrado pero no tiene solicitud activa.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* E. SECCIÓN DE COMENTARIOS (¡AQUÍ ESTÁ LO QUE FALTABA!) */}
          {hasSolicitud && solicitud && (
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
          )}

        </div>
      </div>


      <ModalSolicitudForm
        currentUser={user!}
        isOpen={isModalSolicitudOpen}
        onClose={() => setIsModalSolicitudOpen(false)}
        solicitud={expediente?.solicitud}
        expediente={expediente}
        onSave={handleSaveSolicitud}
        isLoading={SolicitudcreateMutation.isPending || SolicitudupdateMutation.isPending}
      />


      {/* TRUCO: Si tu ModalActualizarSolicitud tiene control interno con Trigger, 
          puedes renderizarlo oculto y usar su Trigger, PERO aquí lo ideal es refactorizar el modal
          para que acepte 'isOpen' y 'onClose' como props. 
          
          Como solución rápida, si tu ModalActualizarSolicitud espera ser renderizado solo cuando se abre:
      */}
      {isEditModalOpen && hasSolicitud && solicitud && (
        // Aquí deberías pasar isOpen={true} y onClose={() => setIsEditModalOpen(false)}
        // al ModalActualizarSolicitud si lo refactorizas.
        // Si usas la versión que pasaste, tendrás que cambiarla ligeramente.
        <div />
      )}

    </div>
  );
}
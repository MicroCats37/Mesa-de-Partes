"use client";

import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import {
   Building2,
   Calendar,
   Clock,
   ExternalLink,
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
   MapPin,
   FileBox
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
   Tooltip,
   TooltipContent,
   TooltipProvider,
   TooltipTrigger,
} from "@/components/ui/tooltip";

// Importamos tus tipos existentes
import type { Expediente } from "@/validations/expedientes";
import Link from "next/link";

interface ExpedienteViewModalProps {
   expediente: Expediente | null;
   isOpen: boolean;
   onClose: () => void;
}

// --- HELPERS VISUALES (Estilo Rojizo/Primary) ---

const SectionTitle = ({ title, icon: Icon }: { title: string; icon: any }) => (
   <div className="flex items-center gap-2 mb-4 pb-2 border-b border-primary/10">
      <div className="p-1.5 bg-primary/10 rounded-md text-primary">
         <Icon className="w-4 h-4" />
      </div>
      <h4 className="text-sm font-bold text-foreground/80 uppercase tracking-wide">
         {title}
      </h4>
   </div>
);

const DetailRow = ({ label, value, className = "" }: { label: string; value: React.ReactNode; className?: string }) => (
   <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-wider">
         {label}
      </span>
      <span className="text-sm font-medium text-foreground break-words">
         {value || <span className="italic text-muted-foreground/40">--</span>}
      </span>
   </div>
);

const UserInfo = ({ user, label }: { user: any; label: string }) => {
   if (!user) return null;
   return (
      <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card/50">
         <Avatar className="h-9 w-9 border border-primary/20">
            <AvatarFallback className="text-xs font-bold bg-primary/5 text-primary">
               {user.first_name?.[0]}{user.last_name?.[0]}
            </AvatarFallback>
         </Avatar>
         <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-0.5">{label}</p>
            <p className="text-xs font-semibold text-foreground truncate">
               {user.first_name} {user.last_name}
            </p>
            {user.area?.nombre && (
               <p className="text-[10px] text-primary/80 truncate font-medium">{user.area.nombre}</p>
            )}
         </div>
      </div>
   );
};

export default function ExpedienteViewModal({
   expediente,
   isOpen,
   onClose,
}: ExpedienteViewModalProps) {
   if (!expediente) return null;

   // Lógica de Datos
   const isJuridica = expediente.tipo_persona === "JURIDICA";
   const solicitud = expediente.solicitud;
   const hasSolicitud = !!solicitud;

   // Formatos de fecha
   const fechaCreacion = format(new Date(expediente.fecha_creacion), "dd MMM yyyy, HH:mm", { locale: es });
   const fechaActualizacion = format(new Date(expediente.fecha_actualizacion), "dd MMM yyyy, HH:mm", { locale: es });
   const tiempoTranscurrido = formatDistanceToNow(new Date(expediente.fecha_creacion), { addSuffix: true, locale: es });

   // Configuración de Estado (Manteniendo semántica pero suavizada)
   const getEstadoConfig = (estado: string) => {
      switch (estado?.toUpperCase()) {
         case "EN_GESTION_MP":
            return { color: "bg-orange-50 text-orange-700 border-orange-200", icon: Timer };
         case "EN_PROCESO":
            return { color: "bg-primary/5 text-primary border-primary/20", icon: Clock }; // Usa primary aquí
         case "COMPLETADA":
            return { color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 };
         case "OBSERVADA":
            return { color: "bg-red-50 text-red-700 border-red-200", icon: AlertCircle };
         default:
            return { color: "bg-slate-100 text-slate-700 border-slate-200", icon: AlertCircle };
      }
   };

   const statusConfig = hasSolicitud && solicitud?.estado ? getEstadoConfig(solicitud.estado) : null;

   return (
      <Dialog open={isOpen} onOpenChange={onClose}>
         <DialogContent className="sm:max-w-4xl max-h-[90vh] p-0 gap-0 overflow-hidden bg-background">

            {/* ================= HEADER (Estilo Red/Primary) ================= */}
            <div className="px-6 py-5 bg-primary/5 border-b border-primary/10 flex flex-col sm:flex-row justify-between gap-4">
               <div className="flex items-start gap-4">
                  <div className="p-3 bg-background border border-primary/20 rounded-xl shadow-sm text-primary">
                     <FileText className="w-7 h-7" />
                  </div>
                  <div>
                     <div className="flex items-center gap-2 mb-1">
                        <DialogTitle className="text-2xl font-bold text-foreground tracking-tight">
                           {expediente.id_publico}
                        </DialogTitle>
                        <Badge variant="outline" className="text-[10px] font-bold text-foreground/60 bg-background border-border">
                           {expediente.tipo_documento.replace(/_/g, " ")}
                        </Badge>
                     </div>
                     <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Registrado {tiempoTranscurrido}</span>
                     </div>
                  </div>
               </div>

               <div className="flex flex-col items-end gap-2 justify-center">
                  <Badge className={`px-3 py-1 ${isJuridica ? 'bg-indigo-600' : 'bg-teal-600'} hover:opacity-90 transition-opacity`}>
                     {isJuridica ? <Building2 className="w-3 h-3 mr-1.5" /> : <User className="w-3 h-3 mr-1.5" />}
                     {isJuridica ? "PERSONA JURÍDICA" : "PERSONA NATURAL"}
                  </Badge>
                  {statusConfig && solicitud && (
                     <Badge variant="outline" className={`${statusConfig.color} border font-medium flex items-center gap-1.5 px-3`}>
                        {statusConfig.icon && <statusConfig.icon className="w-3 h-3" />}
                        {solicitud.estado.replace(/_/g, " ")}
                     </Badge>
                  )}
               </div>
            </div>

            <ScrollArea className="max-h-[calc(90vh-160px)]">
               <div className="p-6 space-y-8">

                  {/* ================= 1. INFORMACIÓN DEL SOLICITANTE ================= */}
                  <section>
                     <SectionTitle title="Datos del Solicitante" icon={User} />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Tarjeta Principal de Identidad */}
                        <div className="p-5 bg-card rounded-xl border border-border shadow-sm flex flex-col gap-4">
                           <div>
                              <span className="text-[10px] uppercase font-bold text-muted-foreground">Nombre / Razón Social</span>
                              <p className="text-lg font-bold text-foreground mt-1 leading-tight">
                                 {isJuridica ? expediente.razon_social : `${expediente.nombres} ${expediente.apellidos}`}
                              </p>
                           </div>

                           <div className="flex flex-wrap gap-3">
                              {expediente.ruc && (
                                 <div className="bg-muted/50 px-3 py-1.5 rounded-md border border-border">
                                    <span className="text-[10px] font-bold text-muted-foreground mr-2">RUC:</span>
                                    <span className="font-mono text-sm font-medium">{expediente.ruc}</span>
                                 </div>
                              )}
                              {expediente.dni && (
                                 <div className="bg-muted/50 px-3 py-1.5 rounded-md border border-border">
                                    <span className="text-[10px] font-bold text-muted-foreground mr-2">DNI:</span>
                                    <span className="font-mono text-sm font-medium">{expediente.dni}</span>
                                 </div>
                              )}
                           </div>

                           {isJuridica && (expediente.nombres || expediente.apellidos) && (
                              <div className="mt-1 pt-3 border-t border-border">
                                 <DetailRow label="Representante" value={`${expediente.nombres} ${expediente.apellidos}`} />
                              </div>
                           )}
                        </div>

                        {/* Datos de Contacto */}
                        <div className="flex flex-col gap-4 justify-center">
                           <div className="flex items-center gap-4 p-3 rounded-lg border border-dashed border-border">
                              <div className="p-2 bg-muted rounded-full text-muted-foreground"><Phone className="w-4 h-4" /></div>
                              <DetailRow label="Teléfono" value={expediente.telefono} />
                           </div>
                           <div className="flex items-center gap-4 p-3 rounded-lg border border-dashed border-border">
                              <div className="p-2 bg-muted rounded-full text-muted-foreground"><Mail className="w-4 h-4" /></div>
                              <DetailRow label="Correo Electrónico" value={expediente.correo} className="break-all" />
                           </div>
                        </div>
                     </div>
                  </section>

                  {/* ================= 2. DETALLES DEL EXPEDIENTE ================= */}
                  <section>
                     <SectionTitle title="Detalles del Documento" icon={FileBox} />
                     <div className="bg-muted/30 rounded-xl p-5 border border-border/60">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 mb-6">
                           <DetailRow label="N° Documento" value={expediente.numero_documento} />
                           <DetailRow label="N° Folios" value={expediente.numero_folios} />
                           <DetailRow label="Fecha Creación" value={fechaCreacion} />
                           <DetailRow label="Última Actualización" value={fechaActualizacion} />
                        </div>

                        <div className="bg-background p-4 rounded-lg border border-border">
                           <span className="text-[10px] uppercase font-bold text-primary/70 block mb-1.5 flex items-center gap-1.5">
                              <Hash className="w-3 h-3" /> Asunto del Expediente
                           </span>
                           <p className="text-sm text-foreground leading-relaxed font-medium">
                              {expediente.asunto}
                           </p>
                        </div>

                        {/* Usuarios del Sistema */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-border/60">
                           <UserInfo user={expediente.creado_por} label="Registrado Por" />
                           {expediente.modificado_por && (
                              <UserInfo user={expediente.modificado_por} label="Modificado Por" />
                           )}
                        </div>
                     </div>
                  </section>

                  {/* ================= 3. SOLICITUD / FLUJO (Estilo Primary/Red) ================= */}
                  {hasSolicitud && solicitud && (
                     <section>
                        <SectionTitle title="Estado del Flujo" icon={Briefcase} />
                        {/* Aquí cambiamos el azul por Primary (Rojo/Tu color) */}
                        <div className="border border-primary/20 bg-primary/5 rounded-xl overflow-hidden">

                           {/* Cabecera Solicitud */}
                           <div className="px-5 py-3 bg-primary/10 border-b border-primary/20 flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                 <span className="text-xs font-bold text-primary uppercase flex items-center gap-1.5">
                                    <Timer className="w-3.5 h-3.5" /> Solicitud Activa
                                 </span>
                                 <Badge variant="outline" className="bg-background border-primary/30 text-primary text-[10px] shadow-sm">
                                    {solicitud.id_publico}
                                 </Badge>
                              </div>
                              {solicitud.fecha_limite && (
                                 <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/70">
                                    <Clock className="w-3.5 h-3.5" />
                                    Límite: <span className="text-foreground">{format(new Date(solicitud.fecha_limite), "dd/MM/yyyy", { locale: es })}</span>
                                 </div>
                              )}
                           </div>

                           {/* Cuerpo Solicitud */}
                           <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
                              <UserInfo user={solicitud.usuario_asignado} label="Responsable Actual" />

                              <div>
                                 <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-3 pl-1">
                                    Colaboradores ({solicitud.usuarios_adjuntados.length})
                                 </span>
                                 {solicitud.usuarios_adjuntados.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                       {solicitud.usuarios_adjuntados.map((ua: any) => (
                                          <TooltipProvider key={ua.id}>
                                             <Tooltip>
                                                <TooltipTrigger>
                                                   <Avatar className="h-9 w-9 border-2 border-background shadow-sm cursor-help hover:scale-105 transition-transform">
                                                      <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
                                                         {ua.usuario.first_name?.[0]}{ua.usuario.last_name?.[0]}
                                                      </AvatarFallback>
                                                   </Avatar>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                   <p className="text-xs font-bold">{ua.usuario.first_name} {ua.usuario.last_name}</p>
                                                   <p className="text-[10px] opacity-80">{ua.usuario.area?.nombre}</p>
                                                </TooltipContent>
                                             </Tooltip>
                                          </TooltipProvider>
                                       ))}
                                    </div>
                                 ) : (
                                    <div className="p-3 border border-dashed border-border rounded-lg bg-background/50 text-center">
                                       <span className="text-xs text-muted-foreground italic">Sin colaboradores asignados</span>
                                    </div>
                                 )}
                              </div>
                           </div>
                        </div>
                     </section>
                  )}

                  {/* ================= 4. ARCHIVOS ADJUNTOS ================= */}
                  <section>
                     <SectionTitle title="Archivos Adjuntos" icon={Paperclip} />

                     <div className="space-y-3">
                        {/* Archivo Principal */}
                        {expediente.archivo_principal ? (
                           <div className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors group cursor-default">
                              <div className="flex items-center gap-4">
                                 <div className="p-2.5 bg-background rounded-lg text-primary shadow-sm border border-primary/10">
                                    <FileText className="w-5 h-5" />
                                 </div>
                                 <div>
                                    <p className="text-sm font-bold text-foreground">Archivo Principal</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">Documento original del expediente</p>
                                 </div>
                              </div>
                              <Button variant="default" size="sm" className="h-9 px-4 gap-2 shadow-sm" asChild>
                                 <a href={expediente.archivo_principal} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="w-3.5 h-3.5" /> Abrir
                                 </a>
                              </Button>
                           </div>
                        ) : (
                           <div className="p-6 rounded-xl border border-dashed border-border bg-muted/20 text-center">
                              <span className="text-xs text-muted-foreground italic">Sin archivo principal</span>
                           </div>
                        )}

                        {/* Anexos */}
                        {expediente.anexos && expediente.anexos.length > 0 && (
                           <div className="mt-4">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-3 pl-1">
                                 Anexos Adicionales ({expediente.anexos.length})
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 {expediente.anexos.map((anexo) => (
                                    <div key={anexo.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:border-primary/40 hover:shadow-sm transition-all group">
                                       <div className="flex items-center gap-3 min-w-0">
                                          <div className="p-1.5 bg-muted rounded text-muted-foreground group-hover:text-primary transition-colors">
                                             <Paperclip className="w-4 h-4" />
                                          </div>
                                          <div className="min-w-0">
                                             <p className="text-xs font-semibold text-foreground truncate" title={anexo.descripcion}>
                                                {anexo.descripcion}
                                             </p>
                                             <p className="text-[10px] text-muted-foreground">Documento Anexo</p>
                                          </div>
                                       </div>
                                       <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" asChild>
                                          <a href={anexo.archivo_anexo} target="_blank" rel="noopener noreferrer">
                                             <Download className="w-4 h-4" />
                                          </a>
                                       </Button>
                                    </div>
                                 ))}
                              </div>
                           </div>
                        )}
                     </div>
                  </section>

               </div>
            </ScrollArea>

            {/* ================= FOOTER ================= */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-border bg-muted/20">
               <Button variant="outline" onClick={onClose} className="h-9">
                  Cerrar
               </Button>
               <Button className="bg-foreground text-background hover:bg-foreground/90 h-9 gap-2">
                  <FileText className="w-4 h-4" />
                  <Link href={`/dashboard/expedientes/${expediente.id}`} rel="noopener noreferrer">
                     Ver Detalles Completos
                  </Link>
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}
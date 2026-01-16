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
  FileText,
  Hash,
  Layers,
  Mail,
  MoreHorizontal,
  Paperclip,
  Phone,
  Send,
  User,
  Users,
  FileQuestion,
  AlertTriangle,
  Download
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// --- IMPORTS DE TUS TIPOS ---
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente } from "@/validations/expedientes"; 

interface ExpedienteCardProps {
  user: LoginUserData; 
  expediente: Expediente; 
  onView: (expediente: Expediente) => void;
  onEditExpediente: (expediente: Expediente) => void;
  onEditSolicitud: (expediente: Expediente) => void;
  currentUserId?: number;
}

// =====================================================================
// HELPERS VISUALES (Ajustados a Primary)
// =====================================================================

const LabelValue = ({ 
  label, 
  value, 
  icon: Icon, 
  className = "",
  highlight = false 
}: { 
  label: string; 
  value: string | number | null | undefined; 
  icon?: any; 
  className?: string;
  highlight?: boolean;
}) => (
  <div className={`flex flex-col gap-0.5 ${className}`}>
    <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wider flex items-center gap-1.5 opacity-90">
      {Icon && <Icon className="w-3 h-3" />} {label}
    </span>
    <span className={`text-xs font-semibold truncate block ${highlight ? 'text-foreground' : 'text-slate-700'}`} title={String(value || "")}>
      {value || <span className="opacity-40 text-[10px] italic font-normal">--</span>}
    </span>
  </div>
);

// Helper para avatar
const UserBadge = ({ user }: { user: any }) => { 
  if (!user) return <span className="text-xs text-muted-foreground italic">Sin asignar</span>;
  
  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`;

  return (
    <div className="flex items-center gap-2 max-w-full bg-background border border-border rounded-full pr-3 py-0.5 pl-0.5 shadow-sm">
      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary border border-primary/20 shrink-0">
        {initials}
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        <p className="text-[10px] font-bold truncate leading-none text-foreground">
          {user.first_name} {user.last_name}
        </p>
        {user.area?.nombre && (
           <p className="text-[9px] text-muted-foreground truncate leading-none scale-95 origin-left mt-0.5">
             {user.area.nombre}
           </p>
        )}
      </div>
    </div>
  );
};

// =====================================================================
// COMPONENTE PRINCIPAL
// =====================================================================

export function ExpedienteCard({
  user,
  expediente,
  onView,
  onEditExpediente,
  onEditSolicitud,
}: ExpedienteCardProps) {
  
  // A. DATOS
  const solicitud = expediente.solicitud; 
  const isJuridica = expediente.tipo_persona === "JURIDICA";
  
  // Fechas
  const createdDate = format(new Date(expediente.fecha_creacion), "dd/MM/yyyy HH:mm", { locale: es });
  const updatedDate = format(new Date(expediente.fecha_actualizacion), "dd/MM/yyyy HH:mm", { locale: es });
  
  // Lógica de Solicitud
  const solStartDate = solicitud?.fecha_creacion ? format(new Date(solicitud.fecha_creacion), "dd/MM/yy", { locale: es }) : null;
  const limitDate = solicitud?.fecha_limite ? new Date(solicitud.fecha_limite) : null;
  const isOverdue = limitDate && limitDate < new Date() && !solicitud?.finalizado;

  // Colores de estado (Mantienen semántica universal)
  const getStatusColor = (status: string) => {
    if (!status) return "bg-slate-100 text-slate-700";
    switch (status) {
      case "COMPLETADA": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "EN_PROCESO": return "bg-primary/5 text-primary border-primary/20"; // Azul -> Primary
      case "EN_GESTION_MP": return "bg-orange-50 text-orange-700 border-orange-200";
      case "OBSERVADA": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // Lógica de Archivos
  const hasPrincipal = !!expediente.archivo_principal;
  const anexosCount = expediente.anexos?.length || 0;
  
  let filesLabel = "Documentos";
  if (hasPrincipal && anexosCount > 0) filesLabel = `Principal + Anexos (${anexosCount})`;
  else if (hasPrincipal) filesLabel = "Archivo Principal";
  else if (anexosCount > 0) filesLabel = `Anexos (${anexosCount})`;

  return (
    <Card className="group flex flex-col border border-border shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 overflow-hidden bg-card">
      
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 py-3 bg-muted/30 border-b border-border gap-2">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="font-mono text-xs font-extrabold tracking-wider bg-background text-foreground border-border h-6 px-2">
            {expediente.id_publico}
          </Badge>
          <div className="h-4 w-[1px] bg-border mx-1 hidden sm:block"></div>
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide bg-muted/50 px-2 py-0.5 rounded-sm">
            {expediente.tipo_documento?.replace(/_/g, " ")}
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
           <div className="flex items-center gap-1.5" title="Fecha de Creación">
              <Calendar className="w-3 h-3 opacity-70" /> 
              <span>C: <span className="font-medium text-foreground">{createdDate}</span></span>
           </div>
           <div className="flex items-center gap-1.5" title="Última Actualización">
              <Clock className="w-3 h-3 opacity-70" />
              <span>A: <span className="font-medium text-foreground">{updatedDate}</span></span>
           </div>
        </div>
      </div>

      {/* ================= BODY ================= */}
      <div className="p-4 flex flex-col gap-4 flex-1">
        
        {/* 1. SECCIÓN IDENTIDAD */}
        <div className="flex items-start gap-3">
          {/* Icono diferenciador */}
          <div className={`mt-0.5 p-2.5 rounded-lg shrink-0 border ${isJuridica ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-teal-50 border-teal-100 text-teal-600'}`}>
             {isJuridica ? <Building2 className="w-5 h-5" /> : <User className="w-5 h-5" />}
          </div>
          
          <div className="min-w-0 flex-1">
             <div className="flex justify-between items-start">
                <h3 className="font-bold text-base text-foreground leading-tight mb-1">
                   {isJuridica ? expediente.razon_social : `${expediente.nombres} ${expediente.apellidos}`}
                </h3>
                <Badge className={`ml-2 px-1.5 py-0 text-[9px] h-5 ${isJuridica ? 'bg-indigo-600' : 'bg-teal-600'} hover:opacity-90`}>
                   {isJuridica ? "JURÍDICA" : "NATURAL"}
                </Badge>
             </div>

             <div className="flex flex-wrap items-center gap-2 mt-1">
                {expediente.ruc && (
                  <span className="text-[10px] font-mono font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                    RUC: {expediente.ruc}
                  </span>
                )}
                {expediente.dni && (
                  <span className="text-[10px] font-mono font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                    DNI: {expediente.dni}
                  </span>
                )}
             </div>

             {isJuridica && (expediente.nombres || expediente.apellidos) && (
                <div className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5 p-1 bg-muted/30 rounded border border-border w-fit pr-2">
                   <User className="w-3 h-3 opacity-70" /> 
                   <span className="font-semibold">Representante:</span> {expediente.nombres} {expediente.apellidos}
                </div>
             )}
          </div>
        </div>

        <Separator className="bg-border" />

        {/* 2. GRID DATOS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
           <LabelValue label="Teléfono" value={expediente.telefono} icon={Phone} />
           <LabelValue label="N° Documento" value={expediente.numero_documento} icon={Hash} />
           <LabelValue label="N° Folios" value={expediente.numero_folios} icon={Layers} />
           <LabelValue label="Creado Por" value={expediente.creado_por?.username} icon={Send} />
           <div className="col-span-2">
              <LabelValue label="Correo Electrónico" value={expediente.correo} icon={Mail} highlight />
           </div>
        </div>

        {/* 3. ASUNTO */}
        <div className="bg-muted/30 border border-border rounded-md p-3">
           <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-wider mb-1 block">
             Asunto del Expediente
           </span>
           <p className="text-sm font-medium text-foreground leading-snug">
              {expediente.asunto || "Sin asunto registrado."}
           </p>
        </div>

        <div className="bg-muted/30 border border-border rounded-md p-3">
           <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-wider mb-1 block">
             Observaciones
           </span>
           <p className="text-sm font-medium text-foreground leading-snug">
              {expediente.observaciones || "Sin asunto registrado."}
           </p>
        </div>


        {/* 4. ARCHIVOS */}
        <div className="flex flex-col gap-2 pt-1 mt-1">
           <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5">
              <Paperclip className="w-3 h-3" /> Archivos Principal
           </span>
           
           <div className="flex flex-wrap gap-2">
              {expediente.archivo_principal ? (
                 <a href={expediente.archivo_principal} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-xs font-semibold hover:bg-primary/20 transition-colors">
                    <FileText className="w-3.5 h-3.5" /> Archivo Principal <ExternalLink className="w-3 h-3 opacity-50 ml-1" />
                 </a>
              ) : (
                <span className="text-[10px] italic text-muted-foreground px-2">Sin archivo principal</span>
              )}
           </div>
        </div>
        {/* 4. ARCHIVOS */}
        <div className="flex flex-col gap-2 pt-1 mt-1">
           <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5">
              <Paperclip className="w-3 h-3" /> Archivos Adjuntos
           </span>
           
           <div className="flex flex-wrap gap-2">
              {expediente.anexos && expediente.anexos.map(anexo => (
                 <a key={anexo.id} href={anexo.archivo_anexo} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground border border-border text-xs font-medium hover:bg-muted transition-colors max-w-full">
                    <Paperclip className="w-3.5 h-3.5 opacity-70" /> 
                    <span className="truncate max-w-[150px]" title={anexo.descripcion}>{anexo.descripcion || "Anexo"}</span>
                 </a>
              ))}
           </div>
        </div>
      </div>

      {/* ================= SECCIÓN SOLICITUD (Estilo Primary/Red) ================= */}
      <div className="border-t border-border">
      {solicitud ? (
        <div className="bg-primary/5 p-4 space-y-3">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="p-1 bg-primary/10 rounded text-primary">
                    <Briefcase className="w-3.5 h-3.5" />
                 </div>
                 <span className="text-xs font-bold uppercase text-primary">Solicitud Activa</span>
                 <Badge variant="outline" className={`${getStatusColor(solicitud.estado)} border px-2 shadow-sm`}>
                   {solicitud.estado?.replace(/_/g, " ")}
                 </Badge>
              </div>
              
              <div className="flex items-center gap-3 text-[10px]">
                 {solStartDate && (
                    <span className="text-muted-foreground" title="Fecha Inicio">Ini: <b>{solStartDate}</b></span>
                 )}
                 {limitDate && (
                    <span className={`font-bold flex items-center gap-1 px-2 py-0.5 rounded border ${isOverdue ? "bg-red-50 text-red-700 border-red-200" : "bg-background text-foreground border-border"}`}>
                       <Clock className="w-3 h-3" /> 
                       Lim: {format(limitDate, "dd/MM/yyyy")}
                       {isOverdue && <AlertTriangle className="w-3 h-3 ml-1 fill-current" />}
                    </span>
                 )}
              </div>
           </div>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-background p-2.5 rounded border border-primary/10 shadow-sm">
              <div className="space-y-1">
                 <span className="text-[9px] font-bold text-muted-foreground uppercase">Responsable</span>
                 <UserBadge user={solicitud.usuario_asignado} />
              </div>
              
              {solicitud.usuarios_adjuntados && solicitud.usuarios_adjuntados.length > 0 ? (
                 <div className="space-y-1">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Colaboradores ({solicitud.usuarios_adjuntados.length})</span>
                    <div className="flex flex-wrap gap-1">
                       {solicitud.usuarios_adjuntados.slice(0, 4).map((ua: any) => (
                          <TooltipProvider key={ua.id}>
                             <Tooltip>
                                <TooltipTrigger>
                                   <div className="h-6 w-6 rounded-full bg-muted border border-border flex items-center justify-center text-[9px] font-bold text-muted-foreground cursor-help hover:border-primary/50 transition-colors">
                                      {ua.usuario.first_name?.[0]}{ua.usuario.last_name?.[0]}
                                   </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                   <p className="text-xs">{ua.usuario.first_name} {ua.usuario.last_name}</p>
                                   <p className="text-[10px] opacity-70">{ua.usuario.area?.nombre}</p>
                                </TooltipContent>
                             </Tooltip>
                          </TooltipProvider>
                       ))}
                       {solicitud.usuarios_adjuntados.length > 4 && (
                          <span className="text-[10px] text-muted-foreground self-center pl-1">+{solicitud.usuarios_adjuntados.length - 4}</span>
                       )}
                    </div>
                 </div>
              ) : (
                <div className="space-y-1 opacity-50">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Colaboradores</span>
                    <p className="text-[10px] italic">Ninguno</p>
                </div>
              )}
           </div>
        </div>
      ) : (
        <div className="px-4 py-3 bg-muted/20 flex items-center justify-between">
           <div className="flex items-center gap-2 text-muted-foreground">
              <FileQuestion className="w-4 h-4" />
              <div className="flex flex-col">
                 <span className="text-xs font-bold">Sin solicitud activa</span>
                 <span className="text-[10px]">El flujo documental no ha iniciado.</span>
              </div>
           </div>
           
           {expediente.creado_por.id === user.user_id && (
              <Button size="sm" variant="outline" onClick={() => onEditSolicitud(expediente)} className="h-8 text-xs border-primary/30 text-primary hover:bg-primary/5 hover:text-primary gap-1.5">
                 <Send className="w-3 h-3" /> Iniciar Solicitud
              </Button>
           )}
        </div>
      )}
      </div>

      {/* ================= FOOTER ACCIONES ================= */}
      <div className="p-3 border-t border-border bg-background flex justify-end gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs font-medium text-foreground hover:bg-muted" onClick={() => onView(expediente)}>
             <Eye className="w-3.5 h-3.5 mr-1.5" /> Ver Detalle
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted hover:text-foreground">
                  <MoreHorizontal className="w-4 h-4" />
               </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
               {!solicitud && (
                  <DropdownMenuItem onClick={() => onEditExpediente(expediente)}>
                     <Edit className="w-4 h-4 mr-2" /> Editar Expediente
                  </DropdownMenuItem>
               )}
               <DropdownMenuItem onClick={() => onEditSolicitud(expediente)}>
                  <Briefcase className="w-4 h-4 mr-2" /> {solicitud ? "Administrar Solicitud" : "Crear Solicitud"}
               </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </div>
    </Card>
  );
}
export interface PerfilDetalles {
  id: number;
  cargo: string;
  area: string;
}

export interface UserDataLogin {
  id: number;
  username: string;
  fullname: string;
  email: string;
  rol: string;
  perfil: PerfilDetalles;
}

export interface Expediente {
  id: number;
  id_publico: string;
  tipo_persona: string;
  dni: string;
  apellidos: string;
  nombres: string;
  telefono: string;
  correo: string;
  departamento: string;
  provincia: string;
  distrito: string;
  tipo_documento: string;
  numero_documento: string;
  numero_folios: number;
  asunto: string;
  archivo_principal: File | null;
  archivo_anexos: File | null;
  creado_por: number;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export type ExpedienteFormData = Omit<
  Expediente,
  "id" | "id_publico" | "creado_por" | "fecha_creacion" | "fecha_actualizacion"
>;

export interface UsuarioNestedSolicitud {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

export interface ExpedienteRefNestedSolicitud {
  id: number;
  id_publico: string;
  nombre_expediente: string;
  tipo_documento: string;
}

export interface Solicitud {
  id: number;
  expediente: ExpedienteRefNestedSolicitud;
  usuario_asignado: UsuarioNestedSolicitud;
  descripcion: string;
  estado: "PENDIENTE" | "EN_PROCESO" | "COMPLETADA" | "RECHAZADA";
  finalizado: boolean;
  fecha_asignacion: string;
  fecha_actualizacion: string;
  fecha_cierre: string | null;
}

export type SolicitudFormData = {
  estado: "PENDIENTE" | "EN_PROCESO" | "COMPLETADA" | "RECHAZADA";
  finalizado: boolean;
  fecha_cierre: string | null;
  expediente: number;
  usuario_asignado: number;
};

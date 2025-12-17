export interface PerfilDetalles {
  id: number;
  cargo: string;
  area: string;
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

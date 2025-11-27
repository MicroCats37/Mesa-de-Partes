"use server";

import { authFetchJson, authFetchWithMethod } from "@/lib/api-helper/helper";
import { Solicitud, SolicitudFormData } from "@/types";

export async function fetchSolicitudes(): Promise<Solicitud[]> {
  const data = await authFetchJson("/api/solicitudes/");
  return data.results || [];
}

export async function createSolicitud(data: SolicitudFormData) {
  return await authFetchWithMethod("/api/solicitudes/", "POST", data);
}

export async function updateSolicitud(id: number, data: SolicitudFormData) {
  return await authFetchWithMethod(`/api/solicitudes/${id}/`, "PUT", data);
}

export async function deleteSolicitud(id: number) {
  await authFetchWithMethod(`/api/solicitudes/${id}/`, "DELETE");
}

import { authFetchJson, authFetchWithMethod } from "@/lib/api-helper/helper";
import { Expediente, ExpedienteFormData } from "@/types";

// Con el helper - aún más simple
export async function fetchExpedientes(): Promise<Expediente[]> {
  const data = await authFetchJson("/api/expedientes/creadas/");
  return data.results || [];
}

export async function createExpediente(data: ExpedienteFormData) {
  return await authFetchWithMethod("/api/expedientes/", "POST", data);
}

export async function updateExpediente(id: number, data: ExpedienteFormData) {
  return await authFetchWithMethod(`/api/expedientes/${id}/`, "PUT", data);
}

export async function deleteExpediente(id: number) {
  await authFetchWithMethod(`/api/expedientes/${id}/`, "DELETE");
}

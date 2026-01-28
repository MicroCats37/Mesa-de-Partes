import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatea una fecha al estándar del proyecto:
 * "dd de MMMM de yyyy, HH:mm" (ej: 04 de agosto de 2025, 15:30)
 * Uso: Detalles completos, Headers principales.
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "--";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "--"; // Fecha inválida

  return format(d, "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es });
}

/**
 * Formato corto para tablas o espacios reducidos:
 * "dd/MM/yyyy" (ej: 04/08/2025)
 */
export function formatDateShort(date: string | Date | null | undefined): string {
  if (!date) return "--";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "--";

  return format(d, "dd/MM/yyyy", { locale: es });
}

/**
 * Formato medio visualmente amigable:
 * "dd MMM yyyy" (ej: 04 ago 2025)
 * Uso: Tarjetas, Listados.
 */
export function formatDateMedium(date: string | Date | null | undefined): string {
  if (!date) return "--";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "--";

  return format(d, "dd MMM yyyy", { locale: es });
}

/**
 * Solo hora:
 * "HH:mm a.m." (ej: 03:30 p.m.)
 */
export function formatTime(date: string | Date | null | undefined): string {
  if (!date) return "--";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "--";

  return format(d, "hh:mm a", { locale: es });
}

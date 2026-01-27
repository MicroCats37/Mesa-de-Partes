import { format, formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";

/**
 * Formatea una fecha para mostrar en comentarios.
 * Muestra tiempo relativo + fecha completa.
 * Ej: "hace 2 días (5 Ene 2024 a las 14:30:00)"
 */
export function formatFechaComentario(dateString: string): string {
    const date = parseISO(dateString);
    const distance = formatDistanceToNow(date, { addSuffix: true, locale: es });
    const fullDate = format(date, "d MMM yyyy 'a las' HH:mm:ss", { locale: es });
    return `${distance} (${fullDate})`;
}

/**
 * Formatea fecha relativa corta.
 * Ej: "hace 2 días", "hace 5 minutos"
 */
export function formatRelativeTime(dateString: string): string {
    return formatDistanceToNow(parseISO(dateString), {
        addSuffix: true,
        locale: es,
    });
}

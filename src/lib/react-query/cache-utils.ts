
import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Interfaz estándar de respuesta paginada de DRF
 */
interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

/**
 * TIPO GENÉRICO PARA ACTUALIZAR LISTAS PAGINADAS (FUZZY MATCHING)
 * Prepend: Agrega al inicio de TODAS las listas que coincidan con la key.
 * Ej: ["expedientes"] actualizará ["expedientes", "todos"] y ["expedientes", "mis"]
 */
export function prependToPaginatedCache<T>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    newItem: T
) {
    queryClient.setQueriesData<PaginatedResponse<T>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            count: oldData.count + 1,
            results: [newItem, ...oldData.results],
        };
    });
}

/**
 * ACTUALIZAR UN ÍTEM EN LISTAS PAGINADAS (FUZZY MATCHING)
 */
export function updateInPaginatedCache<T extends { id: string | number }>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    updatedItem: T
) {
    queryClient.setQueriesData<PaginatedResponse<T>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((item) =>
                item.id === updatedItem.id ? updatedItem : item
            ),
        };
    });
}

/**
 * ELIMINAR UN ÍTEM DE LISTAS PAGINADAS (FUZZY MATCHING)
 */
export function removeFromPaginatedCache<T extends { id: string | number }>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    itemId: string | number
) {
    queryClient.setQueriesData<PaginatedResponse<T>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            count: Math.max(0, oldData.count - 1),
            results: oldData.results.filter((item) => item.id !== itemId),
        };
    });
}

/**
 * HELPER PARA ACTUALIZAR DETALLE INDIVIDUAL
 * Si tienes un query ["expedientes", "detail", 123]
 */
export function updateDetailCache<T>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    updatedItem: T
) {
    queryClient.setQueryData<T>(queryKey, updatedItem);
}

/**
 * MERGE UPDATE: Actualiza un ítem PRESERVANDO campos específicos del caché viejo.
 * Útil cuando el backend devuelve datos parciales (ej: Solicitud sin Expediente)
 * 
 * @param preserveFields - Campos que se mantienen del objeto viejo (ej: ["expediente"])
 */
export function mergeUpdateInPaginatedCache<T extends { id: string | number }>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    partialNewItem: T,
    preserveFields: (keyof T)[]
) {
    queryClient.setQueriesData<PaginatedResponse<T>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((oldItem) => {
                if (oldItem.id === partialNewItem.id) {
                    // Construimos el objeto preservando los campos especificados
                    const preserved: Partial<T> = {};
                    for (const field of preserveFields) {
                        preserved[field] = oldItem[field];
                    }
                    return { ...oldItem, ...partialNewItem, ...preserved };
                }
                return oldItem;
            }),
        };
    });
}

/**
 * AGREGAR ITEM A ARRAY ANIDADO EN LISTA PAGINADA
 * Útil para agregar comentarios a una solicitud sin recargar toda la lista
 * 
 * @param parentId - ID del item padre (ej: solicitud_id)
 * @param nestedField - Campo del array anidado (ej: "comentarios")
 * @param newNestedItem - El item a agregar al array
 */
export function appendNestedItemInCache<
    TParent extends { id: string | number },
    TChild
>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    parentId: string | number,
    nestedField: keyof TParent,
    newNestedItem: TChild
) {
    queryClient.setQueriesData<PaginatedResponse<TParent>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((item) => {
                if (item.id === parentId) {
                    const currentArray = (item[nestedField] as TChild[]) || [];
                    return {
                        ...item,
                        [nestedField]: [...currentArray, newNestedItem],
                    };
                }
                return item;
            }),
        };
    });
}

/**
 * ELIMINAR ITEM DE ARRAY ANIDADO EN LISTA PAGINADA
 * 
 * @param parentId - ID del item padre (ej: solicitud_id)
 * @param nestedField - Campo del array anidado (ej: "comentarios")
 * @param nestedItemId - ID del item a eliminar del array
 */
export function removeNestedItemFromCache<
    TParent extends { id: string | number },
    TChild extends { id: string | number }
>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    parentId: string | number,
    nestedField: keyof TParent,
    nestedItemId: string | number
) {
    queryClient.setQueriesData<PaginatedResponse<TParent>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((item) => {
                if (item.id === parentId) {
                    const currentArray = (item[nestedField] as TChild[]) || [];
                    return {
                        ...item,
                        [nestedField]: currentArray.filter((child) => child.id !== nestedItemId),
                    };
                }
                return item;
            }),
        };
    });
}

/**
 * ACTUALIZAR ITEM EN ARRAY ANIDADO EN LISTA PAGINADA
 * 
 * @param parentId - ID del item padre (ej: solicitud_id)
 * @param nestedField - Campo del array anidado (ej: "comentarios")
 * @param updatedNestedItem - Item actualizado (debe tener 'id' para matching)
 */
export function updateNestedItemInCache<
    TParent extends { id: string | number },
    TChild extends { id: string | number }
>(
    queryClient: QueryClient,
    queryKey: QueryKey,
    parentId: string | number,
    nestedField: keyof TParent,
    updatedNestedItem: TChild
) {
    queryClient.setQueriesData<PaginatedResponse<TParent>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((item) => {
                if (item.id === parentId) {
                    const currentArray = (item[nestedField] as TChild[]) || [];
                    return {
                        ...item,
                        [nestedField]: currentArray.map((child) =>
                            child.id === updatedNestedItem.id ? updatedNestedItem : child
                        ),
                    };
                }
                return item;
            }),
        };
    });
}



/**
 * ACTUALIZAR COMENTARIOS EN LISTA DE EXPEDIENTES (Nivel Profundo)
 * Estructura: Expediente -> solicitud -> comentarios[]
 * 
 * @param solicitudId - ID de la solicitud anidada
 * @param newComentario - Nuevo comentario a agregar
 */
export function appendCommentToExpedienteList(
    queryClient: QueryClient,
    queryKey: QueryKey,
    solicitudId: number | string,
    newComentario: any
) {
    // Usamos 'any' en generico para flexibilidad, pero sabemos la estructura
    queryClient.setQueriesData<PaginatedResponse<any>>({ queryKey }, (oldData) => {
        if (!oldData || !oldData.results) return oldData;

        return {
            ...oldData,
            results: oldData.results.map((expediente) => {
                // Verificar si el expediente tiene solicitud y si coincide el ID
                if (expediente.solicitud && String(expediente.solicitud.id) === String(solicitudId)) {
                    const currentComments = expediente.solicitud.comentarios || [];
                    return {
                        ...expediente,
                        solicitud: {
                            ...expediente.solicitud,
                            comentarios: [...currentComments, newComentario]
                        }
                    };
                }
                return expediente;
            }),
        };
    });
}

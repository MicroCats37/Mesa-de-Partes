"use client";

import {
  Files,
  FileWarning,
  Plus,
  UserCircle,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { getUserCookie } from "@/lib/auth/utils";
// Asegúrate de que esta ruta sea correcta según tu estructura
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente, ExpedienteFormData } from "@/validations/expedientes";

import ModalSolicitudForm from "../../solicitudes/_components/ModalCrearSolicitud";
import {
  useCreateSolicitud,
  useUpdateSolicitud,
} from "../../solicitudes/_hooks/useSolicitudes";
import {
  useCreateExpediente,
  useFetchExpedientes,
  useFetchExpedientesCreados,
  useFetchExpedientesSinSolicitud,
  useUpdateExpediente,
} from "./../_hooks/useExpedientes";
import ExpedientesList from "./ExpedientesList";
import ModalExpedienteForm from "./modal/ModalCrearExpediente";
import { SolicitudCreateFormData, SolicitudUpdateFormData } from "@/validations/solicitudes";
import { SearchInput } from "@/components/general/search/SearchInput";

// 1. IMPORTAMOS EL NUEVO COMPONENTE (Ajusta la ruta si lo pusiste en otro lado)


const EXPEDIENTE_VIEWS = [
  { value: "todos", label: "Todos", icon: Files },
  { value: "mis-expedientes", label: "Mis Expedientes", icon: UserCircle },
  { value: "sin-solicitud", label: "Sin Solicitud", icon: FileWarning },
] as const;

type ViewType = (typeof EXPEDIENTE_VIEWS)[number]["value"];
const ITEMS_PER_PAGE = 10;

export const formDataToObject = (formData: FormData) => {
  const obj: Record<string, any> = {};
  for (const [key, value] of formData.entries()) {
    obj[key] = value instanceof File ? value.name : value;
  }
  return obj;
};

export default function ShellExpedientes() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- ESTADO DEL MODAL (Centralizado) ---
  const [isModalExpedienteOpen, setIsModalExpedienteOpen] = useState(false);
  const [isModalSolicitudOpen, setIsModalSolicitudOpen] = useState(false);
  const [selectedExpediente, setSelectedExpediente] =
    useState<Expediente | null>(null);

  // --- PARÁMETROS DE URL ---
  const viewType = (searchParams.get("view") as ViewType) || "todos";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-fecha_creacion";

  // Obtener usuario
  useEffect(() => {
    getUserCookie()
      .then(setUser)
      .catch(() => {});
  }, []);

  // --- MANEJO DE URL ---
  const updateQueryParams = (
    newParams: Record<string, string | number | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all")
        params.delete(key);
      else params.set(key, String(value));
    });
    router.push(`${pathname}?${params.toString()}`);
  };

  // --- FETCH DE DATOS ---
  const hookParams = useMemo(
    () => ({
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
      search: search || undefined,
      ordering,
    }),
    [page, search, ordering],
  );

  const { data: todosData, isLoading: loadingTodos } = useFetchExpedientes(
    viewType === "todos" ? hookParams : undefined,
  );
  const { data: creadosData, isLoading: loadingCreados } =
    useFetchExpedientesCreados(
      viewType === "mis-expedientes" ? hookParams : undefined,
    );
  const { data: sinSolicitudData, isLoading: loadingSinSolicitud } =
    useFetchExpedientesSinSolicitud(
      viewType === "sin-solicitud" ? hookParams : undefined,
    );

  const activeData = {
    todos: todosData,
    "mis-expedientes": creadosData,
    "sin-solicitud": sinSolicitudData,
  }[viewType];

  const isLoading = loadingTodos || loadingCreados || loadingSinSolicitud;

  // --- MUTACIONES ---
  const ExpedientecreateMutation = useCreateExpediente();
  const ExpedienteupdateMutation = useUpdateExpediente();
  const SolicitudcreateMutation = useCreateSolicitud();
  const SolicitudupdateMutation = useUpdateSolicitud();

  // --- HANDLERS DEL MODAL ---
  const handleOpenCreate = () => {
    setSelectedExpediente(null);
    setIsModalExpedienteOpen(true);
  };

  const handleOpenEditExpediente = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setIsModalExpedienteOpen(true);
  };
  const handleOpenEditSolicitud = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setIsModalSolicitudOpen(true);
  };

  const handleSaveExpediente = async (data: FormData) => {
    if (selectedExpediente) {
      await ExpedienteupdateMutation.mutateAsync({
        id: selectedExpediente.id,
        data,
      });
    } else {
      await ExpedientecreateMutation.mutateAsync(data);
    }
  };

  const handleSaveSolicitud = async (data: FormData) => {

    if (
      selectedExpediente &&
      (selectedExpediente.solicitud === null ||
        selectedExpediente.solicitud === undefined)
    ) {
      await SolicitudcreateMutation.mutateAsync(data);
    } else if (selectedExpediente?.solicitud) {
      await SolicitudupdateMutation.mutateAsync({
        id: selectedExpediente.solicitud.id,
        data: data, 
      });
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* HEADER + BOTÓN CREAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Expedientes</h1>
          <p className="text-muted-foreground mt-1">
            Busca, filtra y gestiona la documentación.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="hidden md:flex gap-2 shadow-lg"
        >
          <Plus className="h-4 w-4" /> Nuevo Expediente
        </Button>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-2 border-b pb-4">
        {EXPEDIENTE_VIEWS.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant={viewType === value ? "default" : "outline"}
            onClick={() => updateQueryParams({ view: value, page: 1 })}
            className="flex items-center gap-2"
          >
            <Icon className="h-4 w-4" />
            {label}{" "}
            {viewType === value &&
              activeData?.count !== undefined &&
              `(${activeData.count})`}
          </Button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* SEARCH (REFACTORIZADO CON DEBOUNCE) */}
        <div className="relative flex-1">
          <SearchInput
            placeholder="Buscar por DNI, RCU , CIP, Nombres y Apellidos"
            initialValue={search} // Muestra lo que está en la URL
            onSearch={(val) => updateQueryParams({ search: val, page: 1 })} // Actualiza URL al terminar de escribir
            className="w-full"
          />
        </div>
      </div>

      {/* LISTADO */}
      {user && (
        <>
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Mostrando {activeData?.results.length || 0} de{" "}
              {activeData?.count || 0} registros
            </span>
          </div>

          <ExpedientesList
            user={user}
            expedientes={activeData?.results || []}
            isLoading={isLoading}
            // Callback para abrir el modal en modo edición
            onEditExpediente={handleOpenEditExpediente}
            onEditSolicitud={handleOpenEditSolicitud}
            currentPage={page}
            totalPages={Math.ceil((activeData?.count || 0) / ITEMS_PER_PAGE)}
            onPageChange={(p) => updateQueryParams({ page: p })}
          />
        </>
      )}

      {/* MODAL CENTRALIZADO (CREAR / EDITAR) */}
      <ModalSolicitudForm
        currentUser={user!}
        isOpen={isModalSolicitudOpen}
        onClose={() => setIsModalSolicitudOpen(false)}
        solicitud={selectedExpediente?.solicitud}
        expediente={selectedExpediente}
        onSave={handleSaveSolicitud}
        isLoading={
          SolicitudcreateMutation.isPending || SolicitudupdateMutation.isPending
        }
      />
      <ModalExpedienteForm
        isOpen={isModalExpedienteOpen}
        onClose={() => setIsModalExpedienteOpen(false)}
        expediente={selectedExpediente}
        onSave={handleSaveExpediente}
        isLoading={
          ExpedientecreateMutation.isPending ||
          ExpedienteupdateMutation.isPending
        }
      />
    </div>
  );
}
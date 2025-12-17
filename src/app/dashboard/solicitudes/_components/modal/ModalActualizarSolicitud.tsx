"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  CheckCircle,
  Clock, // Icono para el botón de apertura
  Edit3,
  FileText,
  Link,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import type * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose, // Importado para el botón Cancelar
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { NOMBRES_AREAS } from "@/lib/data/areas"; // Ajusta esta ruta
import {
  getEstadoLabel,
  getEstadosVisiblesPorRol,
} from "@/lib/data/solicitud/estados";
import {
  getFormPermissions,
  type SolicitudPermissions,
} from "@/lib/FormsPermissions";
import type { LoginUserData } from "@/schemas/auth";
// --- HOOKS Y DATOS REQUERIDOS ---
import { useFetchUsuarios } from "@/services/usuarios"; // Ajusta esta ruta
import { useFetchUsuariosPorArea } from "@/services/usuariosArea"; // Ajusta esta ruta
// --- IMPORTACIONES DE TUS SCHEMAS ---
import {
  EstadoSolicitudSchema,
  type EvidenciaAnexadaSchema,
  type Solicitud,
  SolicitudFormUpdateSchema,
  type SolicitudUpdate,
} from "@/validations/solicitudes"; // Ajusta esta ruta
import { useUpdateSolicitud } from "../../_hooks/useSolicitudes"; // Ajusta esta ruta

// Definición de tipos basada en tus schemas
type EvidenciaExistente = z.infer<typeof EvidenciaAnexadaSchema>;

// =========================================================================
// !!! CONFIGURACIÓN DINÁMICA DE PERMISOS POR ROL Y FORMULARIO !!!
// =========================================================================

// =========================================================================

interface ModalActualizarSolicitudProps {
  user: LoginUserData; // Usando la nueva interfaz con 'rol'
  solicitudActual: Solicitud;
  isLoading?: boolean;
  // La prop 'isOpen' y 'onClose' se elimina, el control es interno.
}

export default function ModalActualizarSolicitud({
  user,
  solicitudActual,
  isLoading = false,
}: ModalActualizarSolicitudProps) {
  // --- ESTADO INTERNO PARA CONTROLAR EL DIALOG ---
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // --- ESTADOS DE FILTRO ---
  const [selectedAreaAsignado, setSelectedAreaAsignado] =
    useState<string>("ALL");
  const [selectedAreaAdjuntados, setSelectedAreaAdjuntados] =
    useState<string>("");

  // --- HOOKS DE DATOS ---
  const { data: usuarios, isLoading: isLoadingUsuarios } = useFetchUsuarios();
  const areaAsignadoFilter =
    selectedAreaAsignado === "ALL" ? null : selectedAreaAsignado;
  const {
    data: usuariosPorAreaAsignado,
    isLoading: isLoadingUsuariosAreaAsignado,
  } = useFetchUsuariosPorArea(areaAsignadoFilter);
  const areaAdjuntadosFilter =
    selectedAreaAdjuntados === "" ? null : selectedAreaAdjuntados;
  const {
    data: usuariosPorAreaAdjuntados,
    isLoading: isLoadingUsuariosAreaAdjuntados,
  } = useFetchUsuariosPorArea(areaAdjuntadosFilter);

  const updateMutation = useUpdateSolicitud();
  const permissions: SolicitudPermissions = getFormPermissions(
    user.rol,
    "SolicitudActualizar",
  );

  const form = useForm<SolicitudUpdate>({
    resolver: zodResolver(SolicitudFormUpdateSchema),
    defaultValues: {
      estado: "EN_GESTION_MP",
      finalizado: false,
      usuarios_adjuntados: [],
      evidencia_anexada: [],
    },
  });

  const {
    fields: evidenciaFields,
    append: appendEvidencia,
    remove: removeEvidencia,
  } = useFieldArray({
    control: form.control,
    name: "evidencia_anexada",
  });

  const [existingEvidencias, setExistingEvidencias] = useState<
    EvidenciaExistente[]
  >([]);

  // --- RESET Y PRE-LLENADO DEL FORMULARIO AL ABRIR EL DIALOG ---
  useEffect(() => {
    if (isDialogOpen && solicitudActual) {
      // Lógica de pre-llenado
      setExistingEvidencias(solicitudActual.evidencia_anexada || []);

      setSelectedAreaAsignado("ALL");

      setSelectedAreaAdjuntados("");

      form.reset({
        usuario_asignado: solicitudActual.usuario_asignado?.id,
        estado: solicitudActual.estado as SolicitudUpdate["estado"],
        finalizado: solicitudActual.finalizado,
        usuarios_adjuntados: solicitudActual.usuarios_adjuntados.map(
          (ua) => ua.usuario.id,
        ),
        evidencia_anexada: [],
      });
    }
  }, [isDialogOpen, solicitudActual, form, permissions.canEditUsuarioAsignado]);

  const currentAdjuntados = form.watch("usuarios_adjuntados") || [];
  const assignedUserId = form.watch("usuario_asignado");

  const toggleUsuarioAdjuntado = useCallback(
    (usuarioId: number) => {
      if (!permissions.canEditUsuariosAdjuntados) return;

      const current = form.getValues("usuarios_adjuntados") || [];

      if (usuarioId === assignedUserId) {
        toast.error(
          "El usuario principal asignado no puede ser un usuario adjuntado.",
        );
        return;
      }

      if (current.includes(usuarioId)) {
        form.setValue(
          "usuarios_adjuntados",
          current.filter((id) => id !== usuarioId),
          { shouldValidate: true },
        );
      } else {
        form.setValue("usuarios_adjuntados", [...current, usuarioId], {
          shouldValidate: true,
        });
      }
    },
    [form, assignedUserId, permissions.canEditUsuariosAdjuntados],
  );

  const getUsuarioById = (id: number) =>
    usuarios ? usuarios.results.find((u) => u.id === id) : undefined;

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (!permissions.canEditEvidencia) return;

    const file = e.target.files?.[0];
    if (file) {
      form.setValue(`evidencia_anexada.${index}.archivo_anexo`, file, {
        shouldValidate: true,
      });
    }
  };

  const handleAreaAsignadoChange = (value: string) => {
    if (permissions.canEditUsuarioAsignado) {
      setSelectedAreaAsignado(value);
    }
  };

  const handleAreaAdjuntadosChange = (value: string) => {
    if (permissions.canEditUsuariosAdjuntados) {
      setSelectedAreaAdjuntados(value);
    }
  };

  // --- FUNCIÓN SUBMIT ---
  const onSubmit = async (values: SolicitudUpdate) => {
    if (permissions.canEditEvidencia) {
      const anexosIncompletos = values.evidencia_anexada?.some(
        (anexo) =>
          anexo &&
          anexo.archivo_anexo instanceof File &&
          anexo.descripcion === "",
      );

      if (anexosIncompletos) {
        toast.error(
          "Complete todos los campos de la descripción de las evidencias o elimínelas.",
        );
        return;
      }
    }

    try {
      const formData = new FormData();

      if (
        permissions.canEditUsuarioAsignado &&
        values.usuario_asignado !== undefined
      ) {
        formData.append("usuario_asignado", String(values.usuario_asignado));
      }
      if (permissions.canEditEstado && values.estado !== undefined) {
        formData.append("estado", values.estado);
      }
      if (permissions.canEditFinalizado && values.finalizado !== undefined) {
        formData.append("finalizado", String(values.finalizado));
      }

      if (permissions.canEditUsuariosAdjuntados) {
        values.usuarios_adjuntados?.forEach((id) => {
          formData.append("usuarios_adjuntados", String(id));
        });
      } else {
        // Si no tiene permiso para editar, re-enviamos la lista original para evitar borrarla.
        solicitudActual.usuarios_adjuntados
          .map((ua) => ua.usuario)
          .forEach((id) => {
            formData.append("usuarios_adjuntados", String(id));
          });
      }

      if (permissions.canEditEvidencia) {
        values.evidencia_anexada?.forEach((anexo) => {
          if (anexo.archivo_anexo instanceof File) {
            formData.append("archivos_anexados", anexo.archivo_anexo);
            formData.append(
              "archivos_anexados_descripciones",
              anexo.descripcion,
            );
          }
        });
      }

      await updateMutation.mutateAsync({
        id: solicitudActual.id,
        data: formData,
      });
      toast.success("Solicitud actualizada correctamente");

      // Cerrar el dialog al finalizar la mutación
      setIsDialogOpen(false);
    } catch (error: any) {
      console.error("Error al actualizar:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error al guardar la solicitud";
      toast.error(errorMessage);
    }
  };
  // ------------------------------------------------------------------

  // Check si el usuario tiene AL MENOS un permiso de edición
  const canSave =
    permissions.canEditEstado ||
    permissions.canEditFinalizado ||
    permissions.canEditUsuarioAsignado ||
    permissions.canEditUsuariosAdjuntados ||
    permissions.canEditEvidencia;

  // --- VALIDACIÓN DE CARGA (Usada solo si la data inicial no está lista) ---
  // Si la solicitud actual no está disponible, mostramos el modal de carga, controlamos el estado con 'isDialogOpen'
  if (isLoadingUsuarios || !solicitudActual) {
    // NOTA: En un componente no controlado, esta validación de carga inicial es más compleja.
    // Para simplificar, asumiremos que si se intenta abrir, la solicitud ya existe.
  }
  // ----------------------------------------------------------------------

  return (
    // Controlamos el Dialog internamente con isDialogOpen y onOpenChange
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      {/* BOTÓN DE APERTURA USANDO DialogTrigger asChild */}
      <DialogTrigger asChild>
        <Button
          variant="default"
          className={`${solicitudActual.finalizado ? "bg-green-500 hover:bg-green-600" : "bg-blue-500 hover:bg-blue-600"} text-white`}
          disabled={solicitudActual.finalizado!}
        >
          {solicitudActual.finalizado ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <Edit3 className="h-4 w-4" />
          )}
          {solicitudActual.finalizado
            ? "Solicitud Finalizada"
            : "Continuar Flujo"}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Actualizar Solicitud vinculada al Expediente N°{" "}
            {solicitudActual.expediente.id_publico}
          </DialogTitle>
          <DialogDescription>
            {solicitudActual.finalizado
              ? "La solicitud está finalizada. Solo puede ver los detalles."
              : canSave
                ? "Realice los cambios necesarios y guarde la solicitud."
                : "No tiene permisos para modificar esta solicitud. Solo puede ver los detalles."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          {/* El submit ahora llama a la función que cierra el modal al éxito */}
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* --- SECCIÓN 1: ESTADO Y FINALIZACIÓN --- */}
            {(permissions.canEditEstado || permissions.canEditFinalizado) && (
              <Card className="border-0 shadow-sm bg-card/50">
                <CardHeader className="pb-4 border-b bg-muted/30">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-green-500/10">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    Estado y Control de Solicitud
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {permissions.canEditEstado && (
                      <FormField
                        control={form.control}
                        name="estado"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Estado</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                              disabled={!permissions.canEditEstado}
                            >
                              <FormControl>
                                <SelectTrigger className="h-10">
                                  <SelectValue placeholder="Seleccione estado" />
                                  {getEstadosVisiblesPorRol(user.rol).length ===
                                    0 && (
                                    <div>
                                      {getEstadoLabel(solicitudActual.estado)}
                                    </div>
                                  )}
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {getEstadosVisiblesPorRol(user.rol).map(
                                  (estado) => (
                                    <SelectItem key={estado} value={estado}>
                                      {getEstadoLabel(estado)}
                                    </SelectItem>
                                  ),
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {permissions.canEditFinalizado && (
                      <FormField
                        control={form.control}
                        name="finalizado"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-white mt-auto">
                            <div className="space-y-0.5">
                              <FormLabel>Marcar como Finalizado</FormLabel>
                              <FormDescription>
                                Cierra la solicitud.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={!permissions.canEditFinalizado}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* --- SECCIÓN 2: ASIGNACIÓN DE PERSONAL --- */}
            {(permissions.canEditUsuarioAsignado ||
              permissions.canEditUsuariosAdjuntados) && (
              <Card className="border-0 shadow-sm bg-card/50">
                <CardHeader className="pb-4 border-b bg-muted/30">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-blue-500/10">
                      <Users className="h-4 w-4 text-blue-500" />
                    </div>
                    Asignación de Personal
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {permissions.canEditUsuarioAsignado && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-b pb-6">
                      <div className="md:col-span-3">
                        <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5 text-blue-600">
                          <UserCheck className="h-4 w-4" />
                          Usuario Asignado (Principal)
                        </h3>
                      </div>

                      {/* Select de Área para Asignación */}
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                          <Building2 className="h-3 w-3" />
                          Filtrar Área
                        </FormLabel>
                        <Select
                          onValueChange={handleAreaAsignadoChange}
                          value={selectedAreaAsignado}
                          disabled={!permissions.canEditUsuarioAsignado}
                        >
                          <FormControl>
                            <SelectTrigger className="h-10">
                              <SelectValue placeholder="Seleccione un área (opcional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem
                              value="ALL"
                              className="italic text-muted-foreground"
                            >
                              -- Mostrar todos --
                            </SelectItem>
                            {NOMBRES_AREAS.map((area) => (
                              <SelectItem key={area} value={area}>
                                {area}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Filtre si necesita reasignar a otra área.
                        </FormDescription>
                      </FormItem>

                      {/* Select de Usuario Asignado */}
                      <FormField
                        control={form.control}
                        name="usuario_asignado"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                              <UserCheck className="h-3 w-3" />
                              Seleccionar Usuario *
                            </FormLabel>
                            <Select
                              onValueChange={(val) =>
                                field.onChange(Number(val))
                              }
                              value={
                                field.value ? String(field.value) : undefined
                              }
                              disabled={
                                !permissions.canEditUsuarioAsignado ||
                                (selectedAreaAsignado !== "ALL" &&
                                  isLoadingUsuariosAreaAsignado)
                              }
                            >
                              <FormControl>
                                <SelectTrigger className="h-10">
                                  <SelectValue
                                    placeholder={
                                      selectedAreaAsignado === "ALL"
                                        ? solicitudActual.usuario_asignado
                                          ? `${solicitudActual.usuario_asignado.first_name || ""} ${solicitudActual.usuario_asignado.last_name || ""}`.trim()
                                          : "Seleccionar responsable..."
                                        : isLoadingUsuariosAreaAsignado
                                          ? "Cargando usuarios..."
                                          : usuariosPorAreaAsignado?.results
                                                .length === 0
                                            ? "No hay usuarios en esta área"
                                            : "Seleccionar responsable..."
                                    }
                                  />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {selectedAreaAsignado === "ALL" &&
                                  usuarios?.results.map((u) => (
                                    <SelectItem key={u.id} value={String(u.id)}>
                                      {u.user.first_name} {u.user.last_name} (
                                      {u.user.username})
                                    </SelectItem>
                                  ))}
                                {selectedAreaAsignado !== "ALL" &&
                                  usuariosPorAreaAsignado?.results.map((u) => (
                                    <SelectItem key={u.id} value={String(u.id)}>
                                      {u.user.first_name} {u.user.last_name} (
                                      {u.user.username})
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* 2.2 Usuarios Adjuntados (Colaboradores) */}
                  {(permissions.canEditUsuariosAdjuntados ||
                    solicitudActual.usuarios_adjuntados.length > 0) && (
                    <div className="space-y-3">
                      <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                        <Users className="h-3 w-3" />
                        Usuarios Adjuntados
                      </FormLabel>

                      {/* Tags de Usuarios Seleccionados */}
                      <div
                        className={`flex flex-wrap gap-2 min-h-10 items-center p-2 border rounded-md ${!permissions.canEditUsuariosAdjuntados ? "opacity-60 bg-muted/20" : ""}`}
                      >
                        {currentAdjuntados.map((userId) => {
                          const userAdj = getUsuarioById(userId);
                          return userAdj ? (
                            <div
                              key={userId}
                              className="bg-secondary text-secondary-foreground px-2 py-1 rounded-full text-xs flex items-center gap-1.5"
                            >
                              {userAdj.user.username}{" "}
                              {userAdj.user.last_name?.charAt(0) || ""}.
                              <button
                                type="button"
                                onClick={() => toggleUsuarioAdjuntado(userId)}
                                className="hover:text-red-500 p-0.5"
                                disabled={
                                  !permissions.canEditUsuariosAdjuntados
                                }
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : null;
                        })}
                        {currentAdjuntados.length === 0 && (
                          <span className="text-sm text-muted-foreground italic">
                            Seleccione colaboradores.
                          </span>
                        )}
                      </div>

                      {/* Selects para agregar colaboradores (FILTRO POR ÁREA) */}
                      {permissions.canEditUsuariosAdjuntados && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <FormItem>
                            <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                              <Building2 className="h-3 w-3" />
                              Filtrar por Área
                            </FormLabel>
                            <Select
                              onValueChange={handleAreaAdjuntadosChange}
                              value={selectedAreaAdjuntados}
                              disabled={!permissions.canEditUsuariosAdjuntados}
                            >
                              <FormControl>
                                <SelectTrigger className="h-10">
                                  <SelectValue placeholder="Seleccione un área" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {NOMBRES_AREAS.map((area) => (
                                  <SelectItem key={area} value={area}>
                                    {area}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>

                          <Select
                            onValueChange={(val) =>
                              toggleUsuarioAdjuntado(Number(val))
                            }
                            value=""
                            disabled={
                              !permissions.canEditUsuariosAdjuntados ||
                              !selectedAreaAdjuntados ||
                              isLoadingUsuariosAreaAdjuntados ||
                              !usuariosPorAreaAdjuntados ||
                              usuariosPorAreaAdjuntados.results.length === 0
                            }
                          >
                            <SelectTrigger className="h-10">
                              <SelectValue
                                placeholder={
                                  isLoadingUsuariosAreaAdjuntados
                                    ? "Cargando usuarios..."
                                    : selectedAreaAdjuntados
                                      ? usuariosPorAreaAdjuntados?.results
                                          .length === 0
                                        ? "No hay usuarios en esta área"
                                        : "Seleccionar colaborador..."
                                      : "Seleccione área primero"
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {usuariosPorAreaAdjuntados &&
                                usuariosPorAreaAdjuntados.results
                                  .filter(
                                    (u) => !currentAdjuntados.includes(u.id),
                                  )
                                  .filter((u) => u.id !== assignedUserId)
                                  .map((userAdj) => (
                                    <SelectItem
                                      key={userAdj.id}
                                      value={String(userAdj.id)}
                                    >
                                      {userAdj.user.first_name}{" "}
                                      {userAdj.user.last_name} (
                                      {userAdj.user.username})
                                    </SelectItem>
                                  ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* --- SECCIÓN 3: EVIDENCIA ANEXADA --- */}

            {permissions.canEditEvidencia === true && (
              <Card className="border-0 shadow-sm bg-card/50">
                <CardHeader className="pb-4 border-b bg-muted/30">
                  <CardTitle className="text-base font-semibold flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-amber-500/10">
                        <Paperclip className="h-4 w-4 text-amber-500" />
                      </div>
                      Evidencia Anexada
                    </div>
                    {/* Botón para añadir solo si tiene permiso */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        appendEvidencia({
                          archivo_anexo: new File([], ""),
                          descripcion: "",
                        } as any)
                      }
                      className="gap-1.5 h-8 bg-transparent"
                      disabled={!permissions.canEditEvidencia}
                    >
                      <Plus className="h-3.5 w-3.5" /> Agregar Nuevo Documento
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {/* 3a. Archivos Existentes */}
                  {existingEvidencias.length > 0 && (
                    <div className="space-y-2 pb-4 border-b">
                      <p className="text-xs font-medium text-muted-foreground uppercase">
                        Archivos ya cargados:
                      </p>
                      {existingEvidencias.map((anexo) => (
                        <div
                          key={anexo.id}
                          className="flex items-center justify-between p-2 border rounded-md bg-white"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-cyan-500/10 rounded-md">
                              <FileText className="h-4 w-4 text-cyan-500" />
                            </div>
                            <span className="text-sm font-medium">
                              {anexo.descripcion}
                            </span>
                          </div>
                          <a
                            href={anexo.archivo_anexo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
                          >
                            <Link className="h-3 w-3" /> Ver
                          </a>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 3b. Nuevos Archivos a Subir (FieldArray) */}
                  {evidenciaFields.length > 0 && (
                    <div className="space-y-4 pt-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase border-b pb-1">
                        Nuevos Archivos a Añadir:
                      </p>
                      {evidenciaFields.map((field, index) => (
                        <div
                          key={field.id}
                          className="flex gap-3 items-start p-4 border rounded-xl bg-muted/20"
                        >
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <FormField
                                control={form.control}
                                name={`evidencia_anexada.${index}.descripcion`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-xs font-medium">
                                      Descripción del Documento *
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        {...field}
                                        placeholder="Describa el anexo..."
                                        className="h-10 text-sm"
                                        disabled={!permissions.canEditEvidencia}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>

                            <FormField
                              control={form.control}
                              name={`evidencia_anexada.${index}.archivo_anexo`}
                              render={() => (
                                <FormItem>
                                  <FormLabel className="text-xs font-medium">
                                    Archivo*
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      type="file"
                                      className="h-10 text-sm file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-medium file:bg-primary file:text-primary-foreground"
                                      onChange={(e) =>
                                        handleFileChange(e, index)
                                      }
                                      disabled={!permissions.canEditEvidencia}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 mt-6 h-9 w-9"
                            onClick={() => removeEvidencia(index)}
                            disabled={!permissions.canEditEvidencia}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Mensaje si no hay archivos nuevos o existentes */}
                  {existingEvidencias.length === 0 &&
                    evidenciaFields.length === 0 && (
                      <div className="text-center py-8 border-2 border-dashed rounded-xl text-muted-foreground bg-muted/20">
                        <Paperclip className="h-10 w-10 mx-auto mb-3 opacity-40" />
                        <p className="text-sm font-medium">
                          No hay evidencias adjuntas.
                        </p>
                        <p className="text-xs mt-1">
                          {permissions.canEditEvidencia
                            ? "Añada archivos para documentar la actualización."
                            : "No tiene permisos para añadir o modificar evidencias."}
                        </p>
                      </div>
                    )}
                </CardContent>
              </Card>
            )}

            <DialogFooter>
              {/* Usamos DialogClose para que el botón Cancelar cierre el modal sin lógica extra */}
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isLoading}>
                  Cancelar
                </Button>
              </DialogClose>

              <Button type="submit" disabled={isLoading || !canSave}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar Cambios"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

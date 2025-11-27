"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

import { NOMBRES_AREAS } from "@/lib/data/areas";

import { getUserCookie } from "@/lib/auth/utils";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea";
import { getEstadosPorRol } from "@/lib/data/solicitud/estados";

import { useFetchExpedientesCreadosSinSolicitud } from "../../expedientes/_hooks/useExpedientes";
import {
  Solicitud,
  SolicitudFormCreateSchema,
  SolicitudFormUpdateSchema,
} from "@/validations/solicitudes";
import {
  useCreateSolicitud,
  usePatchUpdateSolicitud,
} from "../../solicitudes/_hooks/useSolicitudes";
import { Expediente } from "@/validations/expedientes";

interface SolicitudModalProps {
  expediente: Expediente;
  isOpen: boolean;
  onClose: () => void;
}

export function CreateSolicitudModal({
  expediente,
  isOpen,
  onClose,
}: SolicitudModalProps) {
  const [user, setUser] = useState<any>(undefined);
  const [selectedArea, setSelectedArea] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      getUserCookie()
        .then(setUser)
        .catch(() => {});
    }
  }, [isOpen]);

  const isAreaManager = user?.rol === "AREA_ENCARGADA";
  const isAreaManagerEditing = isAreaManager;

  const { data: usuariosData, isLoading: isLoadingUsuarios } =
    useFetchUsuariosPorArea(selectedArea || null);

  const createMutation = useCreateSolicitud();
  const updateMutation = usePatchUpdateSolicitud();

  const schema = SolicitudFormCreateSchema;

  const form = useForm({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      expediente: undefined,
      usuario_asignado: undefined,
      estado: "PENDIENTE",
    },
  });

  useEffect(() => {
    if (isOpen) {
      {
        form.reset({
          expediente: undefined,
          usuario_asignado: undefined,
          estado: "PENDIENTE",
        });
        setSelectedArea("");
      }
    }
  }, [isOpen, form]);

  const onSubmit = async (values: any) => {
    try {
      await createMutation.mutateAsync(values);
      onClose();
    } catch (error) {
      console.error("[v0] Error submitting solicitud:", error);
    }
  };

  const estadosPermitidos = user ? getEstadosPorRol(user.rol) : [];
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg w-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{"Nueva Solicitud"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!isAreaManagerEditing && (
              <>
                <FormField
                  control={form.control}
                  name="expediente"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expediente *</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={
                          field.value === undefined ? "" : String(field.value)
                        }
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione un expediente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={String(expediente.id)}>
                            {expediente.id_publico}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <FormLabel>Área *</FormLabel>
                  <Select onValueChange={setSelectedArea} value={selectedArea}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un área" />
                    </SelectTrigger>
                    <SelectContent>
                      {NOMBRES_AREAS.map((area) => (
                        <SelectItem key={area} value={area}>
                          {area}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <FormField
                  control={form.control}
                  name="usuario_asignado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Usuario Asignado *</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={
                          field.value === undefined ? "" : String(field.value)
                        }
                        disabled={!selectedArea || isLoadingUsuarios}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                !selectedArea
                                  ? "Primero seleccione un área"
                                  : "Cargando usuarios..."
                              }
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoadingUsuarios ? (
                            <div className="p-2 text-center text-sm text-muted-foreground">
                              Cargando usuarios...
                            </div>
                          ) : usuariosData?.results.length === 0 ? (
                            <div className="p-2 text-center text-sm text-muted-foreground">
                              No hay usuarios en esta área
                            </div>
                          ) : (
                            usuariosData?.results.map((perfil) => (
                              <SelectItem
                                key={perfil.user.id}
                                value={String(perfil.user.id)}
                              >
                                {perfil.user.username}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <FormField
              control={form.control}
              name="estado"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {estadosPermitidos.map((estado) => (
                        <SelectItem key={estado.value} value={estado.value}>
                          {estado.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {"Crear Solicitud"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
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
import { Textarea } from "@/components/ui/textarea";
import { TIPOS_DOCUMENTO, TIPOS_PERSONA } from "@/lib/data/documento";
import {
  getDepartamentos,
  getDistritos,
  getProvincias,
} from "@/lib/data/ubigeo";
import type { Expediente, ExpedienteFormData } from "@/validations/expedientes";
import { FileUploadSection } from "./FileUploadSection";

const formSchema = z
  .object({
    tipo_persona: z.string().min(1, "Seleccione un tipo de persona"),
    dni: z.string().optional(),
    ruc: z.string().optional(),
    razon_social: z.string().optional(),
    nombres: z.string().min(1, "Los nombres son requeridos"),
    apellidos: z.string().min(1, "Los apellidos son requeridos"),
    telefono: z.string().optional(),
    correo: z.string().email("Correo inválido"),
    departamento: z.string().min(1, "Seleccione un departamento"),
    provincia: z.string().min(1, "Seleccione una provincia"),
    distrito: z.string().min(1, "Seleccione un distrito"),
    tipo_documento: z.string().min(1, "Seleccione un tipo de documento"),
    numero_documento: z.string().min(1, "El número de documento es requerido"),
    numero_folios: z.coerce.number().min(1, "Mínimo 1 folio"),
    asunto: z.string().min(1, "El asunto es requerido"),
    archivo_principal: z.any().optional(),
    archivos_anexados: z.array(z.any()).optional(),
  })
  .refine(
    (data) => {
      if (
        data.tipo_persona === "NATURAL" &&
        data.dni &&
        data.dni.length !== 8
      ) {
        return false;
      }
      if (
        data.tipo_persona === "JURIDICA" &&
        data.ruc &&
        data.ruc.length !== 11
      ) {
        return false;
      }
      return true;
    },
    {
      message: "DNI debe tener 8 dígitos, RUC debe tener 11 dígitos",
      path: ["dni"],
    },
  );

type FormValues = z.infer<typeof formSchema>;

interface ExpedienteModalProps {
  expediente: Expediente | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ExpedienteFormData) => Promise<void>;
  isLoading?: boolean;
}

export default function ExpedienteModalImproved({
  expediente,
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}: ExpedienteModalProps) {
  const [provincias, setProvincias] = useState<string[]>([]);
  const [distritos, setDistritos] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: {
      tipo_persona: "NATURAL",
      dni: "",
      ruc: "",
      razon_social: "",
      nombres: "",
      apellidos: "",
      telefono: "",
      correo: "",
      departamento: "",
      provincia: "",
      distrito: "",
      tipo_documento: "ACTA_SESION_ORDINARIA",
      numero_documento: "",
      numero_folios: 1,
      asunto: "",
      archivo_principal: null,
      archivos_anexados: [],
    },
  });

  const tipoPersona = form.watch("tipo_persona");

  useEffect(() => {
    if (isOpen) {
      if (expediente) {
        form.reset({
          tipo_persona: expediente.tipo_persona,
          dni: expediente.dni || "",
          ruc: expediente.ruc || "",
          razon_social: expediente.razon_social || "",
          nombres: expediente.nombres,
          apellidos: expediente.apellidos,
          telefono: expediente.telefono || "",
          correo: expediente.correo || "",
          departamento: expediente.departamento,
          provincia: expediente.provincia,
          distrito: expediente.distrito,
          tipo_documento: expediente.tipo_documento,
          numero_documento: expediente.numero_documento,
          numero_folios: expediente.numero_folios,
          asunto: expediente.asunto,
          archivos_anexados: expediente.archivos_anexados || [],
        });

        if (expediente.departamento) {
          setProvincias(getProvincias(expediente.departamento));
        }
        if (expediente.provincia && expediente.departamento) {
          setDistritos(
            getDistritos(expediente.departamento, expediente.provincia),
          );
        }
      } else {
        form.reset({
          tipo_persona: "NATURAL",
          dni: "",
          ruc: "",
          razon_social: "",
          nombres: "",
          apellidos: "",
          telefono: "",
          correo: "",
          departamento: "",
          provincia: "",
          distrito: "",
          tipo_documento: "ACTA_SESION_ORDINARIA",
          numero_documento: "",
          numero_folios: 1,
          asunto: "",
          archivos_anexados: [],
        });
        setProvincias([]);
        setDistritos([]);
      }
    }
  }, [isOpen, expediente, form]);

  const handleDepartamentoChange = (value: string) => {
    form.setValue("departamento", value);
    form.setValue("provincia", "");
    form.setValue("distrito", "");
    setProvincias(getProvincias(value));
    setDistritos([]);
  };

  const handleProvinciaChange = (value: string) => {
    const dept = form.getValues("departamento");
    form.setValue("provincia", value);
    form.setValue("distrito", "");
    if (dept) setDistritos(getDistritos(dept, value));
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const dataToSend: ExpedienteFormData = {
        tipo_persona: values.tipo_persona,
        dni: values.dni || "",
        ruc: values.ruc || "",
        razon_social: values.razon_social || "",
        nombres: values.nombres,
        apellidos: values.apellidos,
        telefono: values.telefono || "",
        correo: values.correo,
        departamento: values.departamento,
        provincia: values.provincia,
        distrito: values.distrito,
        tipo_documento: values.tipo_documento,
        numero_documento: values.numero_documento,
        numero_folios: values.numero_folios,
        asunto: values.asunto,
        archivo_principal: values.archivo_principal,
        archivos_anexados: values.archivos_anexados || [],
      };

      await onSave(dataToSend);
      toast.success(
        expediente ? "Expediente actualizado" : "Expediente creado",
      );
      onClose();
    } catch (error: any) {
      toast.error(
        `${error.response?.data?.message?.response || error.message}` ||
          "Error al guardar el expediente",
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {expediente ? "Editar Expediente" : "Nuevo Expediente"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Sección: Información Personal */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">
                Información Personal
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="tipo_persona"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo Persona</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIPOS_PERSONA.map((tipo) => (
                            <SelectItem key={tipo.value} value={tipo.value}>
                              {tipo.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {tipoPersona === "NATURAL" && (
                  <FormField
                    control={form.control}
                    name="dni"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>DNI</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="12345678"
                            {...field}
                            maxLength={8}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {tipoPersona === "JURIDICA" && (
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RUC</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="12345678901"
                            {...field}
                            maxLength={11}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="telefono"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono</FormLabel>
                      <FormControl>
                        <Input placeholder="987654321" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {tipoPersona === "JURIDICA" && (
                <FormField
                  control={form.control}
                  name="razon_social"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Razón Social</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre de la empresa" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="nombres"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombres</FormLabel>
                      <FormControl>
                        <Input placeholder="Juan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apellidos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apellidos</FormLabel>
                      <FormControl>
                        <Input placeholder="Pérez García" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="correo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo Electrónico</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="correo@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Sección: Ubicación */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">Ubicación</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="departamento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departamento</FormLabel>
                      <Select
                        onValueChange={handleDepartamentoChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getDepartamentos().map((dept) => (
                            <SelectItem key={dept} value={dept}>
                              {dept}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="provincia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Provincia</FormLabel>
                      <Select
                        onValueChange={handleProvinciaChange}
                        value={field.value}
                        disabled={!form.watch("departamento")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {provincias.map((prov) => (
                            <SelectItem key={prov} value={prov}>
                              {prov}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="distrito"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distrito</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!form.watch("provincia")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {distritos.map((dist) => (
                            <SelectItem key={dist} value={dist}>
                              {dist}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Sección: Detalles del Expediente */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">
                Detalles del Expediente
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="tipo_documento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Documento</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIPOS_DOCUMENTO.map((tipo) => (
                            <SelectItem key={tipo.value} value={tipo.value}>
                              {tipo.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="numero_documento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número de Documento</FormLabel>
                      <FormControl>
                        <Input placeholder="123-2024" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="numero_folios"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número de Folios</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="asunto"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Asunto</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describa el asunto..."
                        className="resize-none h-24"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Sección: Archivos */}
            <FileUploadSection
              setValue={form.setValue}
              watch={form.watch}
              expediente={expediente}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : expediente ? (
                  "Actualizar"
                ) : (
                  "Crear"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

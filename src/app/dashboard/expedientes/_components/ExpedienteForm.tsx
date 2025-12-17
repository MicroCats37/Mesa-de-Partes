"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  File,
  FileText,
  Hash,
  Loader2,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  Plus,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  type Expediente,
  type ExpedienteFormData,
  ExpedienteFormDataSchema,
  type ExpedienteFormValues,
} from "@/validations/expedientes";

interface ExpedienteFormProps {
  expediente: Expediente | null;
  onSave: (data: ExpedienteFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ExpedienteForm({
  expediente,
  onSave,
  onCancel,
  isLoading = false,
}: ExpedienteFormProps) {
  const [provincias, setProvincias] = useState<string[]>([]);
  const [distritos, setDistritos] = useState<string[]>([]);

  const form = useForm<ExpedienteFormValues>({
    resolver: zodResolver(ExpedienteFormDataSchema),
    defaultValues: {
      tipo_persona: "NATURAL",
      dni: "",
      ruc: null,
      razon_social: null,
      nombres: "",
      apellidos: "",
      telefono: "",
      correo: "",
      departamento: "",
      provincia: "",
      distrito: "",
      tipo_documento: "SOLICITUD",
      numero_documento: "",
      numero_folios: 1,
      asunto: "",
      archivo_principal: undefined,
      archivos_anexados: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "archivos_anexados",
  });

  const tipoPersona = form.watch("tipo_persona");

  useEffect(() => {
    if (tipoPersona === "NATURAL") {
      form.setValue("ruc", null);
      form.setValue("razon_social", null);
    }
  }, [tipoPersona, form]);

  useEffect(() => {
    if (expediente) {
      // Primero cargar las opciones de ubigeo
      const provs = expediente.departamento
        ? getProvincias(expediente.departamento)
        : [];
      const dists =
        expediente.departamento && expediente.provincia
          ? getDistritos(expediente.departamento, expediente.provincia)
          : [];

      setProvincias(provs);
      setDistritos(dists);

      // Luego hacer el reset con los valores
      form.reset({
        tipo_persona: expediente.tipo_persona,
        dni: expediente.dni || "",
        ruc: expediente.ruc || null,
        razon_social: expediente.razon_social || null,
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
        archivo_principal: undefined,
        archivos_anexados: [],
      });
    } else {
      form.reset({
        tipo_persona: "NATURAL",
        dni: "",
        ruc: null,
        razon_social: null,
        nombres: "",
        apellidos: "",
        telefono: "",
        correo: "",
        departamento: "",
        provincia: "",
        distrito: "",
        tipo_documento: "SOLICITUD",
        numero_documento: "",
        numero_folios: 1,
        asunto: "",
        archivo_principal: undefined,
        archivos_anexados: [],
      });
      setProvincias([]);
      setDistritos([]);
    }
  }, [expediente, form]);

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

  const isFile = (f: any): f is File =>
    f &&
    typeof f === "object" &&
    typeof f.name === "string" &&
    typeof f.size === "number" &&
    typeof f.type === "string";

  const onSubmit = async (values: ExpedienteFormValues) => {
    const anexosIncompletos = values.archivos_anexados?.some(
      (anexo) => !anexo.archivo_anexo || !anexo.descripcion,
    );

    if (anexosIncompletos) {
      toast.error("Complete todos los campos de los anexos o elimínelos");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("tipo_persona", values.tipo_persona);
      formData.append("dni", values.dni);
      formData.append("ruc", values.ruc || "");
      formData.append("razon_social", values.razon_social || "");
      formData.append("apellidos", values.apellidos);
      formData.append("nombres", values.nombres);
      formData.append("telefono", values.telefono);
      formData.append("correo", values.correo);
      formData.append("departamento", values.departamento);
      formData.append("provincia", values.provincia);
      formData.append("distrito", values.distrito);
      formData.append("tipo_documento", values.tipo_documento);
      formData.append("numero_documento", values.numero_documento);
      formData.append("numero_folios", String(values.numero_folios));
      formData.append("asunto", values.asunto);
      formData.append("archivo_principal", values.archivo_principal);

      values.archivos_anexados.forEach((anexo) => {
        formData.append("archivos_anexados", anexo.archivo_anexo);
        formData.append("archivos_anexados_descripciones", anexo.descripcion);
      });

      await onSave(formData as unknown as ExpedienteFormValues);
    } catch (error) {
      console.error("Error in onSubmit:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error al guardar el expediente";
      toast.error(errorMessage);
    }
  };

  const handleAddAnexo = useCallback(() => {
    append({ archivo_anexo: undefined as unknown as File, descripcion: "" });
  }, [append]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Sección: Información Personal */}
        <Card className="border-0 shadow-sm bg-card/50">
          <CardHeader className="pb-4 border-b bg-muted/30">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              Información del Solicitante
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            {/* Fila 1: Tipo Persona y Documento de Identidad */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="tipo_persona"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Tipo Persona
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Seleccione tipo" />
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

              <FormField
                control={form.control}
                name="dni"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      DNI
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="12345678"
                        {...field}
                        maxLength={8}
                        className="h-10"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {tipoPersona === "JURIDICA" && (
                <>
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          RUC
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="20123456789"
                            value={field.value || ""}
                            onChange={field.onChange}
                            maxLength={11}
                            className="h-10"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="razon_social"
                    render={({ field }) => (
                      <FormItem className="lg:col-span-1">
                        <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Razón Social
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Empresa S.A.C."
                            value={field.value || ""}
                            onChange={field.onChange}
                            maxLength={200}
                            className="h-10"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>

            {/* Fila 2: Nombres y Apellidos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nombres"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Nombres
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Juan Carlos"
                        {...field}
                        className="h-10"
                      />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Apellidos
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Pérez García"
                        {...field}
                        className="h-10"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Fila 3: Contacto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Phone className="h-3 w-3" />
                      Teléfono
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="999 888 777"
                        {...field}
                        className="h-10"
                      />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Mail className="h-3 w-3" />
                      Correo Electrónico
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="correo@ejemplo.com"
                        {...field}
                        className="h-10"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Sección: Ubicación */}
        <Card className="border-0 shadow-sm bg-card/50">
          <CardHeader className="pb-4 border-b bg-muted/30">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-blue-500/10">
                <MapPin className="h-4 w-4 text-blue-500" />
              </div>
              Ubicación
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="departamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Departamento
                    </FormLabel>
                    <Select
                      onValueChange={handleDepartamentoChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Seleccione departamento" />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Provincia
                    </FormLabel>
                    <Select
                      onValueChange={handleProvinciaChange}
                      value={field.value}
                      disabled={provincias.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Seleccione provincia" />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Distrito
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={distritos.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Seleccione distrito" />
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
          </CardContent>
        </Card>

        {/* Sección: Detalles del Expediente */}
        <Card className="border-0 shadow-sm bg-card/50">
          <CardHeader className="pb-4 border-b bg-muted/30">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-amber-500/10">
                <File className="h-4 w-4 text-amber-500" />
              </div>
              Detalles del Documento
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="tipo_documento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Tipo de Documento
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Seleccione tipo" />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Hash className="h-3 w-3" />
                      N° de Documento
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="001-2024"
                        {...field}
                        className="h-10"
                      />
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
                    <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      N° de Folios
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={(e) =>
                          field.onChange(Number.parseInt(e.target.value) || 1)
                        }
                        className="h-10"
                      />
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
                  <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Asunto
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describa el asunto del expediente..."
                      className="resize-none min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Sección: Archivos */}
        <Card className="border-0 shadow-sm bg-card/50">
          <CardHeader className="pb-4 border-b bg-muted/30">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-green-500/10">
                <Paperclip className="h-4 w-4 text-green-500" />
              </div>
              Archivos Adjuntos
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Archivo Principal */}
            <FormField
              control={form.control}
              name="archivo_principal"
              render={({ field: { value, onChange, ...field } }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Archivo Principal{" "}
                    {!expediente && <span className="text-destructive">*</span>}
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <div className="relative">
                        <Input
                          {...field}
                          type="file"
                          className="h-11 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onChange(file);
                          }}
                        />
                      </div>
                      {expediente?.archivo_principal && (
                        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
                          <div className="p-2 bg-red-500/10 rounded-md">
                            <FileText className="h-4 w-4 text-red-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              Archivo actual
                            </p>
                            <a
                              href={expediente.archivo_principal}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline"
                            >
                              Ver archivo
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Archivos Anexos */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Archivos Anexos
                </h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddAnexo}
                  className="gap-1.5 h-8 bg-transparent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar Anexo
                </Button>
              </div>

              {fields.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-xl text-muted-foreground bg-muted/20">
                  <Upload className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">No hay anexos agregados</p>
                  <p className="text-xs mt-1">
                    Haz clic en "Agregar Anexo" para añadir archivos
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="flex gap-3 items-start p-4 border rounded-xl bg-muted/20"
                    >
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name={`archivos_anexados.${index}.archivo_anexo`}
                          render={({
                            field: { value, onChange, ...fieldProps },
                          }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium">
                                Archivo
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...fieldProps}
                                  type="file"
                                  // CORRECCIÓN AQUÍ: cambié 'bg-b' por 'bg-background' y agregué 'cursor-pointer'
                                  className="h-11 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    // Importante: No pasamos 'value' al input file por seguridad del navegador, solo el onChange
                                    onChange(file);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`archivos_anexados.${index}.descripcion`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium">
                                Descripción *
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Describa el anexo..."
                                  {...field}
                                  className="h-9 text-sm"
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
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Mostrar anexos existentes si es edición */}
              {expediente && expediente.archivos_anexados.length > 0 && (
                <div className="mt-4 space-y-3">
                  <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Anexos existentes
                  </h5>
                  <div className="space-y-2">
                    {expediente.archivos_anexados.map((anexo) => (
                      <div
                        key={anexo.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-blue-500/10 rounded-md">
                            <FileText className="h-4 w-4 text-blue-500" />
                          </div>
                          <span className="text-sm">{anexo.descripcion}</span>
                        </div>
                        <a
                          href={anexo.archivo_anexo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline font-medium"
                        >
                          Ver archivo
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Footer con botones */}
        <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-background py-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="min-w-[100px] bg-transparent"
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading} className="min-w-[140px]">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {expediente ? "Guardar Cambios" : "Crear Expediente"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

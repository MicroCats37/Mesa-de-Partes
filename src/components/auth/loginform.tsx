"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Lock, User as UserIcon, AlertCircle, Loader2 } from "lucide-react";
import { loginAction } from "@/actions/auth"; // 1. Importa la Server Action
import { useAppStore } from "@/store/authStorage"; // Mantener para la limpieza del store (si es necesario)
import { useTransition } from "react"; // 2. Hook para Server Actions

const loginSchema = z.object({
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  // 3. Usar useTransition para manejar el estado de envío de la Server Action
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  // 4. Mantenemos el store para limpiar la sesión en caso de logout o error (opcional)
  //const auth_setSession = useAppStore(state => state.auth_setSession);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    setError("");

    // 5. Envuelve la llamada a la Server Action en startTransition
    startTransition(async () => {
      // La Server Action devuelve un objeto { error: string } si falla, o redirige si tiene éxito.
      const result = await loginAction(values);

      if (result?.error) {
        // Manejar el error devuelto por la Server Action
        setError(result.error);
        // Opcional: Limpiar el store en caso de error de sesión
        //auth_setSession({ user: null, access: '', refresh: '' });
      }
      // Si tiene éxito, la Server Action llama a redirect('/dashboard') y esto recarga la página.
    });
  };

  const loading = isPending; // Usar el estado de la transición

  return (
    <Card className="border-0 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-2xl">
      <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-6">
        {/* ... (Renderizado de error sin cambios) ... */}
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <Form {...form}>
          <div className="space-y-5">
            {/* FormFields para username y password (sin cambios) */}

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground font-semibold">
                    Usuario
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        placeholder="Ingresa tu usuario"
                        className="pl-10 h-11 border-gray-300 focus:border-red-500 focus:ring-red-500"
                        disabled={loading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground font-semibold">
                    Contraseña
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="password"
                        placeholder="Ingresa tu contraseña"
                        className="pl-10 h-11 border-gray-300 focus:border-red-500 focus:ring-red-500"
                        disabled={loading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-red-yellow hover:opacity-90 text-white font-semibold transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar Sesión"
              )}
            </Button>
          </div>
        </Form>

        {/* ... (Pie de página sin cambios) ... */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">
              CIP - Mesa de Partes v1.0
            </span>
          </div>
        </div>
      </form>
    </Card>
  );
}

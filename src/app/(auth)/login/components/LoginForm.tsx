"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, Lock, User as UserIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
// Asegúrate de que esta ruta apunte a donde guardaste tu hook final

import { LoginFormDataSchema, type LoginFormDataType } from "@/schemas/auth";
import { useLogin } from "../_hooks/useAuth";

export function LoginForm() {
  // 1. Usamos tu hook personalizado refactorizado
  // "mutate" es la función que dispara el login
  const { mutate: login, isPending, error } = useLogin();

  const form = useForm<LoginFormDataType>({
    resolver: zodResolver(LoginFormDataSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormDataType) => {
    // 2. Ejecutamos la mutación (tu hook se encarga de la API y las cookies)
    login(values);
  };

  return (
    <Card className="border-0 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-2xl">
      <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-6">
        
        {/* Muestra el error si falla la API o el Server Action */}
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm text-red-700">
              {/* Manejo seguro del mensaje de error */}
              {(error as any)?.message || "Ocurrió un error al iniciar sesión"}
            </p>
          </div>
        )}

        <Form {...form}>
          <div className="space-y-5">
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
                        disabled={isPending}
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
                        disabled={isPending}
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
              disabled={isPending}
              className="w-full h-11 bg-gradient-red-yellow hover:opacity-90 text-white font-semibold transition-all"
            >
              {isPending ? (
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
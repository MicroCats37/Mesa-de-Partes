"use server";

import { redirect } from "next/navigation";

import {
  LoginFormDataType,
  LoginResponseSchema,
  LoginFormDataSchema,
  LoginUserData,
} from "@/schemas/auth";
import { ZodError } from "zod"; // Importante para manejar errores de tipado
import { deleteAllAuthCookies, setAuthCookie } from "@/lib/auth/utils";
import { UserDataLogin } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// -----------------------------------------------------------
// UTILIDAD: Llamada a la API de Login
// -----------------------------------------------------------
async function callLoginAPI(data: LoginFormDataType) {
  const response = await fetch(`${API_BASE_URL}/api/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    // Manejo de errores de red/HTTP
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Usuario o contraseña incorrectos.");
  }

  // VALIDACIÓN DE LA RESPUESTA CON ZOD
  const dataJson = await response.json();
  const result = LoginResponseSchema.safeParse(dataJson);

  if (!result.success) {
    const zodError = result.error as ZodError;
    console.error("API Response Validation Error:", zodError.issues);
    throw new Error("La respuesta del servidor tiene un formato inesperado.");
  }

  return result.data;
}

// -----------------------------------------------------------
// SERVER ACTION: Login
// -----------------------------------------------------------
export async function loginAction(formData: LoginFormDataType) {
  // 1. VALIDACIÓN DE ENTRADA CON ZOD
  const validatedFields = LoginFormDataSchema.safeParse(formData);

  if (!validatedFields.success) {
    const zodError = validatedFields.error as ZodError;

    const formattedErrors = zodError.issues
      .map((err) => {
        const field = err.path.join(".");
        return field ? `${field}: ${err.message}` : err.message;
      })
      .join("; ");

    return { error: `Datos inválidos: ${formattedErrors}` };
  }

  let accessToken: string;
  let refreshToken: string;
  let userLogin: LoginUserData;
  // 2. Llamada a la API (manejar errores reales)
  try {
    const { access, refresh, user } = await callLoginAPI(validatedFields.data);
    accessToken = access;
    refreshToken = refresh;
    userLogin = user;
  } catch (error) {
    console.error("Login fallido:", error);
    return {
      error:
        error instanceof Error ? error.message : "Ocurrió un error inesperado.",
    };
  }

  // 3. Guardar token (esto no debe fallar en circunstancias normales)
  await setAuthCookie(accessToken, refreshToken, userLogin);

  redirect("/dashboard");
}

// -----------------------------------------------------------
// SERVER ACTION: Logout
// -----------------------------------------------------------
export async function logoutAction() {
  // 1. Limpia la cookie del token de acceso
  await deleteAllAuthCookies();

  // 2. Redirige a la página de login
  redirect("/login");
}

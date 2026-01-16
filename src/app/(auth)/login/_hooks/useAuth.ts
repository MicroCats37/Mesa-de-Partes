// src/hooks/useAuth.ts
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useApiCreate } from "@/hooks/useApiCreate"; 
import { 
  LoginFormDataSchema, 
  LoginResponseSchema, // <--- 1. Importamos el esquema de respuesta
  type LoginFormDataType,
  type LoginResponseType // <--- 2. Importamos el tipo de respuesta
} from "@/schemas/auth";

// IMPORTAMOS TUS UTILIDADES EXISTENTES ("use server")
import { setAuthCookie, deleteAllAuthCookies } from "@/lib/auth/utils";

// URL directa a tu Backend Django
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const useLogin = () => {
  const router = useRouter();

  // 3. Quitamos el 'any'. Ahora es <Respuesta, Entrada>
  return useApiCreate<LoginResponseType, LoginFormDataType>({
    url: `${API_URL}/api/login/`, 
    
    // 4. Usamos el Schema de RESPUESTA para validar lo que llega del servidor
    // Esto evita el error de "expected string, received undefined" en username/password
    schema: LoginResponseSchema, 

    options: {
      onSuccess: async (data) => { 
        // 'data' ahora está tipado fuertemente como LoginResponseType
        const { access, refresh, user } = data;
        console.log("Login exitoso para el usuario:", data);
        // Next.js pone la cookie HttpOnly
        await setAuthCookie(access, refresh, user);

        toast.success(`Bienvenido, ${user.fullname}`);
        
        router.push("/dashboard");
        router.refresh(); 
      },
      onError: (error: Error) => {
        console.error("Login falló:", error);
      },
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useApiCreate<any, any>({
    url: `${API_URL}/api/logout/`,
    schema: undefined,
    options: {
      onSuccess: async () => {
        await deleteAllAuthCookies();
        queryClient.clear();
        toast.success("Sesión cerrada");
        router.push("/login");
        router.refresh();
      },
      onError: async () => {
        await deleteAllAuthCookies();
        queryClient.clear();
        router.push("/login");
      }
    }
  });
};
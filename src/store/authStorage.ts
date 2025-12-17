// store/useAppStore.ts (Mínimos Cambios en Nombres)

import { create, type StateCreator } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// =================================================================
// 1. INTERFACES DE DATOS (Se mantienen tus nombres originales)
// =================================================================

// Define la estructura de los datos del perfil (compartida)
export interface PerfilDetalles {
  id: number;
  cargo: string;
  area: string;
}

// Datos de Usuario para el LOGIN (LoginUserData)
export interface LoginUserData {
  id: number;
  username: string;
  fullname: string;
  email: string;
  rol: string;
  perfil: PerfilDetalles;
}

// Datos de Usuario para el ENDPOINT /me (UserDataMe)
export interface UserDataMe extends LoginUserData {
  permisos: string[];
}

// =================================================================
// 2. 🔑 SLICE DE AUTENTICACIÓN (AuthSlice)
// =================================================================

// ESTADO de Autenticación
export interface AuthSliceState {
  auth_user: LoginUserData | null; // Anteriormente: user
  auth_accessToken: string | null; // Anteriormente: accessToken
  auth_refreshToken: string | null; // Anteriormente: refreshToken
}

// ACCIONES de Autenticación
export interface AuthSliceActions {
  auth_setSession: (session: {
    // Anteriormente: setSession
    user: LoginUserData;
    access: string;
    refresh: string;
  }) => void;
  auth_clearSession: () => void; // Anteriormente: clearSession
}

export type AuthSlice = AuthSliceState & AuthSliceActions;

// FUNCIÓN CREADORA DEL SLICE DE AUTH
const createAuthSlice: StateCreator<
  AppStore, // El Store Global
  [],
  [],
  AuthSlice // El output de este slice
> = (set) => ({
  auth_user: null,
  auth_accessToken: null,
  auth_refreshToken: null,

  auth_setSession: ({ user, access, refresh }) =>
    set({
      auth_user: user,
      auth_accessToken: access,
      auth_refreshToken: refresh,
    }),

  auth_clearSession: () =>
    set({ auth_user: null, auth_accessToken: null, auth_refreshToken: null }),
});

// =================================================================
// 3. 👤 SLICE DE PERFIL DETALLADO (MeSlice)
// =================================================================

// ESTADO de Perfil Detallado
export interface MeSliceState {
  me_details: UserDataMe | null; // Anteriormente: userDetails             // Anteriormente: isMeLoading
}

// ACCIONES de Perfil Detallado
export interface MeSliceActions {
  me_setUserDetails: (data: UserDataMe) => void; // Anteriormente: setUserDetails
  me_clearDetails: () => void; // Anteriormente: clearUserDetails
  // Anteriormente: setIsMeLoading
}

export type MeSlice = MeSliceState & MeSliceActions;

// FUNCIÓN CREADORA DEL SLICE ME
const createMeSlice: StateCreator<
  AppStore, // El Store Global
  [],
  [],
  MeSlice // El output de este slice
> = (set) => ({
  me_details: null,
  me_isLoading: false,

  me_setUserDetails: (data) => set({ me_details: data }),

  me_clearDetails: () => set({ me_details: null }),
});

// =================================================================
// 4. CREACIÓN DEL STORE GLOBAL PERSISTENTE
// =================================================================

// TIPO GLOBAL: Ahora es la unión de ambos slices
export type AppStore = AuthSlice & MeSlice;

export const useAppStore = create<AppStore>()(
  persist(
    // Función que combina los slices
    (set, get, store) => ({
      // Incluye el estado y acciones de AuthSlice
      ...createAuthSlice(set, get, store),

      // Incluye el estado y acciones de MeSlice
      ...createMeSlice(set, get, store),
    }),
    {
      name: "app-auth-storage",
      storage: createJSONStorage(() => sessionStorage),
      // Partialize: Solo persiste las credenciales de Autenticación
      partialize: (state) => ({
        auth_user: state.auth_user,
        auth_accessToken: state.auth_accessToken,
        auth_refreshToken: state.auth_refreshToken,
      }),
    },
  ),
);

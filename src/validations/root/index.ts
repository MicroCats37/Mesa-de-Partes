export type TokenizedPayload<T> = {
  [K in keyof T]: T[K] extends File 
    ? string              // Si era File, ahora es string (el token)
    : T[K] extends File[] 
    ? string[]            // Si era array de Files, ahora es array de strings
    : T[K] extends object 
    ? TokenizedPayload<T[K]> // Si es objeto anidado, entra recursivamente
    : T[K];               // Lo demás queda igual
};
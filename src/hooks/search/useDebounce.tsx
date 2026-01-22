import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay: number = 700): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // 1. Configurar un temporizador
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // 2. Limpiar el temporizador si el valor cambia antes de que termine el tiempo
    // (Esto es lo que evita que se dispare la búsqueda en cada tecla)
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
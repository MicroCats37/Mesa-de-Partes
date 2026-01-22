"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState, useRef } from "react"; // <--- Importamos useRef
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/search/useDebounce";


interface SearchInputProps {
  placeholder?: string;
  onSearch: (value: string) => void;
  initialValue?: string;
  className?: string;
}

export function SearchInput({
  placeholder = "Buscar...",
  onSearch,
  initialValue = "",
  className,
}: SearchInputProps) {
  const [value, setValue] = useState(initialValue);
  const debouncedValue = useDebounce(value, 700);
  
  // REF para evitar la ejecución en el primer render (montaje)
  const isMounted = useRef(false);

  useEffect(() => {
    // Si es el primer render, marcamos como montado y NO ejecutamos onSearch
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }

    // Solo ejecutamos si ya pasó el primer render
    onSearch(debouncedValue);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]); // Quitamos onSearch de las dependencias para evitar loops si el padre no usa useCallback

  // Sincronizar si la URL cambia externamente
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      
      <Input
        type="text"
        placeholder={placeholder}
        className="pl-9 pr-8 h-10 bg-white shadow-sm" 
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />

      {value && (
        <button
          onClick={() => setValue("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
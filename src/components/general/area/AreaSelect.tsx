"use client";

import { Check, ChevronsUpDown, Building2, Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useFetchAreas } from "@/hooks/areas/useFetchAreas";


interface AreaSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function AreaSelect({
  value,
  onValueChange,
  disabled,
  placeholder = "Seleccione área...",
  label = "Filtrar Área",
  className,
}: AreaSelectProps) {
  const [open, setOpen] = React.useState(false);
  
  // Usamos el hook con caché infinita que creamos antes
  const { data: areasData, isLoading } = useFetchAreas();

  // Buscamos el nombre del área seleccionada para mostrarlo en el botón
  const selectedLabel = React.useMemo(() => {
    if (!areasData) return "";
    return areasData.find((area) => area.slug === value)?.nombre || "";
  }, [areasData, value]);

  return (
    <div className={cn("space-y-1.5 w-full", className)}>
      <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
        <Building2 className="w-3 h-3 shrink-0" /> {label}
      </label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || isLoading}
            className="w-full justify-between bg-white h-9 font-normal text-sm"
          >
            {isLoading ? (
              <span className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Cargando...
              </span>
            ) : value ? (
              <span className="truncate">{selectedLabel}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar área..." />
            <CommandList>
              <CommandEmpty>No se encontraron áreas.</CommandEmpty>
              <CommandGroup>
                {areasData?.map((area) => (
                  <CommandItem
                    key={area.slug}
                    value={area.nombre} // Usamos el nombre para que el buscador filtre por texto
                    onSelect={() => {
                      // Al seleccionar, enviamos el SLUG (que es el ID real para tu lógica)
                      // Si ya estaba seleccionado, permitimos deseleccionar (opcional)
                      onValueChange(area.slug === value ? "" : area.slug);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === area.slug ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {area.nombre}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
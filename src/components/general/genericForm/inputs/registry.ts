// genericForm/inputs/registry.ts
// Registro central de todos los inputs disponibles

import type { InputComponent } from "./types";

// Imports de inputs básicos
import { InputText } from "./InputText";
import { InputNumber } from "./InputNumber";
import { InputTextarea } from "./InputTextarea";
import { InputSelect } from "./InputSelect";
import { InputRadio } from "./InputRadio";
import { InputCheckbox } from "./InputCheckbox";
import { InputHidden } from "./InputHidden";
// NOTE: DatePicker requires shadcn Calendar component to be installed
// Run: npx shadcn@latest add calendar
// Then uncomment this import:
// import { InputDatePicker } from "./InputDatePicker";

/**
 * Registry de inputs disponibles.
 * Para agregar un nuevo tipo de input:
 * 1. Crear el componente en esta carpeta (InputXxx.tsx)
 * 2. Importarlo aquí
 * 3. Agregarlo al objeto inputRegistry
 * 
 * El tipo (key) debe coincidir con field.type en la configuración del formulario.
 */
export const inputRegistry: Record<string, InputComponent> = {
    // Básicos
    text: InputText,
    number: InputNumber,
    textarea: InputTextarea,

    // Selección
    select: InputSelect,
    radio: InputRadio,
    checkbox: InputCheckbox,

    // Oculto
    hidden: InputHidden,

    // Avanzados (requieren dependencias adicionales)
    // date: InputDatePicker, // Uncomment after: npx shadcn@latest add calendar
};

/**
 * Obtiene el componente de input del registry.
 * Si no existe, retorna InputText como fallback.
 */
export const getInputComponent = (type: string): InputComponent => {
    const component = inputRegistry[type];

    if (!component) {
        console.warn(`Input type "${type}" not found in registry. Using InputText as fallback.`);
        return InputText;
    }

    return component;
};

/**
 * Registra un nuevo tipo de input en runtime.
 * Útil para plugins o inputs personalizados a nivel de app.
 */
export const registerInput = (type: string, component: InputComponent): void => {
    if (inputRegistry[type]) {
        console.warn(`Input type "${type}" already exists and will be overwritten.`);
    }
    inputRegistry[type] = component;
};

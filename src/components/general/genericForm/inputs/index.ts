// genericForm/inputs/index.ts
// Barrel exports para la carpeta inputs

// Tipos
export * from "./types";

// Registry
export { inputRegistry, getInputComponent, registerInput } from "./registry";

// Inputs individuales (para uso directo si es necesario)
export { InputText } from "./InputText";
export { InputNumber } from "./InputNumber";
export { InputTextarea } from "./InputTextarea";
export { InputSelect } from "./InputSelect";
export { InputRadio } from "./InputRadio";
export { InputCheckbox } from "./InputCheckbox";
export { InputHidden } from "./InputHidden";
// export { InputDatePicker } from "./InputDatePicker"; // Requires: npx shadcn@latest add calendar

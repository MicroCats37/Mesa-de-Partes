// genericForm/inputs/InputRadio.tsx
"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { InputComponentProps } from "./types";

/**
 * Grupo de radio buttons.
 */
export const InputRadio: React.FC<InputComponentProps> = ({
    field,
    register,
    id,
}) => {
    if (!field.options) {
        console.warn(`InputRadio: No options provided for field "${field.name}"`);
        return null;
    }

    return (
        <RadioGroup
            disabled={field.disabled}
            {...register(field.name)}
            className={field.className}
        >
            {field.options.map((option) => (
                <div key={option.value.toString()} className="flex items-center space-x-2">
                    <RadioGroupItem
                        value={option.value.toString()}
                        id={`${id}-${option.value}`}
                    />
                    <Label
                        htmlFor={`${id}-${option.value}`}
                        className="font-normal cursor-pointer"
                    >
                        {option.label}
                    </Label>
                </div>
            ))}
        </RadioGroup>
    );
};

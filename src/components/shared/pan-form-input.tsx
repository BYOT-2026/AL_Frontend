"use client";

import type {
  FieldValues,
  Path,
  UseFormRegisterReturn,
  UseFormTrigger,
} from "react-hook-form";

import { Input } from "@/components/ui/input";
import { PAN_CHARACTER_LENGTH } from "@/lib/forms/pan-form-validation";
import { sanitizePanInput } from "@/lib/forms/validation";

type PanFormInputProps<T extends FieldValues> = {
  id: string;
  field: UseFormRegisterReturn;
  trigger: UseFormTrigger<T>;
};

export function PanFormInput<T extends FieldValues>({
  id,
  field,
  trigger,
}: PanFormInputProps<T>) {
  return (
    <Input
      id={id}
      maxLength={PAN_CHARACTER_LENGTH}
      autoCapitalize="characters"
      autoComplete="off"
      spellCheck={false}
      className="uppercase"
      {...field}
      onChange={(event) => {
        event.target.value = sanitizePanInput(event.target.value);
        field.onChange(event);
        void trigger("pan" as Path<T>);
      }}
    />
  );
}
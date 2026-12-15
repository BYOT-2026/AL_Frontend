"use client";

import type {
  FieldValues,
  Path,
  UseFormRegisterReturn,
  UseFormTrigger,
} from "react-hook-form";

import { Input } from "@/components/ui/input";
import { sanitizeGstinInput } from "@/lib/forms/validation";
import { GSTIN_CHARACTER_LENGTH } from "@/lib/forms/gst-party-form-validation";

type GstinFormInputProps<T extends FieldValues> = {
  id: string;
  field: UseFormRegisterReturn;
  trigger: UseFormTrigger<T>;
};

export function GstinFormInput<T extends FieldValues>({
  id,
  field,
  trigger,
}: GstinFormInputProps<T>) {
  return (
    <Input
      id={id}
      maxLength={GSTIN_CHARACTER_LENGTH}
      autoCapitalize="characters"
      autoComplete="off"
      spellCheck={false}
      className="uppercase"
      {...field}
      onChange={(event) => {
        event.target.value = sanitizeGstinInput(event.target.value);
        field.onChange(event);
        void trigger("gstin" as Path<T>);
      }}
    />
  );
}
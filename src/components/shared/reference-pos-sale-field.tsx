import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Label } from "@/components/ui/label";
import { OPENAPI_REFERENCE_POS_SALE_ENABLED } from "@/lib/reference/reference-input-wire";

export type ReferencePosSaleFieldProps = {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/** POS sale flag on reference — hidden until OpenAPI ships `is_pos_sale`. */
export function ReferencePosSaleField({
  id,
  checked,
  disabled = false,
  onCheckedChange,
}: ReferencePosSaleFieldProps) {
  if (!OPENAPI_REFERENCE_POS_SALE_ENABLED) {
    return null;
  }

  return (
    <FormField label="POS sale" htmlFor={id}>
      <div className="flex h-8 items-center gap-2">
        <Checkbox
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={(value) => onCheckedChange(value === true)}
        />
        <Label htmlFor={id} className="text-sm font-normal">
          Point-of-sale order (reference)
        </Label>
      </div>
    </FormField>
  );
}
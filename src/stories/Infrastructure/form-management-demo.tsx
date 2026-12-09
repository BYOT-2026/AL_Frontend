"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { focusFirstError } from "@/lib/forms/focus";
import { applyServerFieldErrors } from "@/lib/forms/server-errors";
import {
  demoProfileSchema,
  type DemoProfileValues,
} from "@/lib/forms/validation";

const PRODUCTS = ["LED Panel 18W", "COB Spotlight 12W", "Track Light 20W"];

const SEARCHABLE_OPTIONS = [
  { value: "panel", label: "LED Panel 18W" },
  { value: "cob", label: "COB Spotlight 12W" },
  { value: "track", label: "Track Light 20W" },
];

export type DemoFormProps = {
  /** Simulated network latency for pending-state demos. */
  submitDelayMs?: number;
  /** Inject server field errors after submit. */
  serverFieldErrors?: Record<string, string>;
  /** Inject a form-level error after submit. */
  serverFormError?: string;
  /** Fail client submit before success. */
  forceReject?: boolean;
  onSubmitted?: (values: DemoProfileValues) => void;
  defaultValues?: Partial<DemoProfileValues>;
};

const EMPTY_DEFAULTS: DemoProfileValues = {
  fullName: "",
  email: "",
  role: "",
  department: "",
  notes: "",
  newsletter: false,
  notifications: true,
  startDate: undefined,
  password: "",
  confirmPassword: "",
  product: "",
  searchableItem: "",
};

export function FormManagementDemo({
  submitDelayMs = 400,
  serverFieldErrors,
  serverFormError,
  forceReject = false,
  onSubmitted,
  defaultValues,
}: DemoFormProps) {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submittedLabel, setSubmittedLabel] = React.useState<string | null>(
    null
  );

  const form = useForm<DemoProfileValues>({
    resolver: zodResolver(demoProfileSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
    mode: "onSubmit",
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty, isValid, touchedFields },
  } = form;

  const onValid = async (values: DemoProfileValues) => {
    setFormError(null);
    setSubmittedLabel(null);
    await new Promise((resolve) => setTimeout(resolve, submitDelayMs));

    if (serverFieldErrors) {
      applyServerFieldErrors(setError, serverFieldErrors);
      focusFirstError(form.formState.errors, formRef.current ?? document);
      return;
    }

    if (serverFormError) {
      setFormError(serverFormError);
      return;
    }

    if (forceReject) {
      setFormError("Unable to save. Please try again.");
      return;
    }

    onSubmitted?.(values);
    setSubmittedLabel(`Saved profile for ${values.fullName}`);
  };

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        void handleSubmit(onValid, (submitErrors) => {
          focusFirstError(submitErrors, formRef.current ?? document);
        })(event);
      }}
      className="flex max-w-xl flex-col gap-4"
      noValidate
    >
      <div className="space-y-1">
        <h2 className="text-foreground text-lg font-semibold tracking-tight">
          Profile demo form
        </h2>
        <p className="text-muted-foreground text-sm">
          Generic React Hook Form + Zod integration with registry controls.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm"
        >
          {formError}
        </div>
      ) : null}

      {submittedLabel ? (
        <div
          role="status"
          className="border-border bg-muted/40 text-foreground rounded-lg border px-3 py-2 text-sm"
        >
          {submittedLabel}
        </div>
      ) : null}

      <FormField
        label="Full name"
        htmlFor="fullName"
        required
        error={errors.fullName?.message}
      >
        <Input
          id="fullName"
          aria-invalid={Boolean(errors.fullName) || undefined}
          disabled={isSubmitting}
          {...register("fullName")}
        />
      </FormField>

      <FormField
        label="Email"
        htmlFor="email"
        required
        error={errors.email?.message}
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email) || undefined}
          disabled={isSubmitting}
          {...register("email")}
        />
      </FormField>

      <FormField label="Role" required error={errors.role?.message}>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select
              value={field.value || null}
              onValueChange={(value) => field.onChange(value ?? "")}
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="role"
                className="w-full"
                aria-invalid={Boolean(errors.role) || undefined}
                aria-label="Role"
              >
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">Viewer</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </FormField>

      <FormField
        label="Department"
        description="Optional free-text department"
        error={errors.department?.message}
      >
        <Controller
          control={control}
          name="department"
          render={({ field }) => (
            <RadioGroup
              value={field.value ?? ""}
              onValueChange={field.onChange}
              disabled={isSubmitting}
              className="gap-2"
              aria-label="Department"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="sales" id="dept-sales" />
                <Label htmlFor="dept-sales">Sales</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="ops" id="dept-ops" />
                <Label htmlFor="dept-ops">Operations</Label>
              </div>
            </RadioGroup>
          )}
        />
      </FormField>

      <FormField label="Notes" htmlFor="notes" error={errors.notes?.message}>
        <Textarea
          id="notes"
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.notes) || undefined}
          {...register("notes")}
        />
      </FormField>

      <FormField label="Product" error={errors.product?.message}>
        <Controller
          control={control}
          name="product"
          render={({ field }) => (
            <Combobox
              items={PRODUCTS}
              value={field.value ?? null}
              onValueChange={(value) => field.onChange(value ?? undefined)}
              disabled={isSubmitting}
            >
              <ComboboxInput
                placeholder="Search products…"
                className="w-full"
                aria-invalid={Boolean(errors.product) || undefined}
              />
              <ComboboxContent>
                <ComboboxEmpty>No products found.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          )}
        />
      </FormField>

      <FormField label="Catalog item" error={errors.searchableItem?.message}>
        <Controller
          control={control}
          name="searchableItem"
          render={({ field }) => (
            <SearchableSelect
              id="searchableItem"
              value={field.value ?? ""}
              onValueChange={field.onChange}
              options={SEARCHABLE_OPTIONS}
              placeholder="Select item…"
              aria-invalid={Boolean(errors.searchableItem) || undefined}
            />
          )}
        />
      </FormField>

      <FormField label="Start date" error={errors.startDate?.message}>
        <Controller
          control={control}
          name="startDate"
          render={({ field }) => (
            <DatePicker
              id="startDate"
              date={field.value}
              onChange={field.onChange}
              disabled={isSubmitting}
              aria-label="Start date"
            />
          )}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="password"
        required
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password) || undefined}
          disabled={isSubmitting}
          {...register("password")}
        />
      </FormField>

      <FormField
        label="Confirm password"
        htmlFor="confirmPassword"
        required
        error={errors.confirmPassword?.message}
      >
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword) || undefined}
          disabled={isSubmitting}
          {...register("confirmPassword")}
        />
      </FormField>

      <div className="flex items-center gap-2">
        <Controller
          control={control}
          name="newsletter"
          render={({ field }) => (
            <Checkbox
              id="newsletter"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              disabled={isSubmitting}
            />
          )}
        />
        <Label htmlFor="newsletter">Subscribe to newsletter</Label>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="notifications">Email notifications</Label>
        <Controller
          control={control}
          name="notifications"
          render={({ field }) => (
            <Switch
              id="notifications"
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={isSubmitting}
            />
          )}
        />
      </div>

      <div className="text-muted-foreground flex flex-wrap gap-3 text-xs">
        <span>dirty: {String(isDirty)}</span>
        <span>valid: {String(isValid)}</span>
        <span>touched: {Object.keys(touchedFields).length}</span>
        <span>submitting: {String(isSubmitting)}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => {
            reset({ ...EMPTY_DEFAULTS, ...defaultValues });
            setFormError(null);
            setSubmittedLabel(null);
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}

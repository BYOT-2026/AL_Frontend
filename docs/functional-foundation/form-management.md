# Form Management Architecture

## Stack

- `react-hook-form`
- `zod`
- `@hookform/resolvers` (`zodResolver`)
- Approved registry controls + `FormField`

## Integration pattern

```tsx
const form = useForm({
  resolver: zodResolver(schema),
  defaultValues,
  mode: "onSubmit",
});

<FormField label="Email" htmlFor="email" required error={errors.email?.message}>
  <Input id="email" aria-invalid={!!errors.email || undefined} {...register("email")} />
</FormField>

<Controller
  control={form.control}
  name="role"
  render={({ field }) => (
    <Select value={field.value || null} onValueChange={(v) => field.onChange(v ?? "")}>
      ...
    </Select>
  )}
/>
```

### Control strategy

| Component                     | Integration                                                 |
| ----------------------------- | ----------------------------------------------------------- |
| Input / Textarea              | Uncontrolled via `register`                                 |
| Checkbox / Switch             | Controlled via `Controller` (`checked` / `onCheckedChange`) |
| Radio Group                   | Controlled via `Controller` (`value` / `onValueChange`)     |
| Select / Combobox             | Controlled via `Controller`                                 |
| SearchableSelect / DatePicker | Controlled via `Controller` (explicit value APIs)           |

Do not duplicate FormField or replace registry primitives.

## Conventions

- Default values always provided (including booleans).
- Required fields use Zod + visual `required` on `FormField`.
- Optional fields use shared helpers (`optionalString`) or `.optional()`.
- Cross-field rules use Zod `.refine` / `.superRefine`.
- Form-level errors render in a single `role="alert"` region.
- `isSubmitting` disables controls and submit to prevent duplicates.
- Dirty / touched come from RHF `formState`.
- Reset via `reset(defaultValues)`.
- Server field errors via `applyServerFieldErrors(setError, fieldErrors)`.
- Focus first invalid field with `focusFirstError`.
- Client validation improves UX; server validation remains authoritative.

## Validation organization

- Shared primitives: `src/lib/forms/validation.ts`
- Feature schemas: live beside the feature module (IAM later)
- Prefer `z.infer` / `z.input` / `z.output` for types
- Demo schema `demoProfileSchema` is for Storybook/tests only

## Storybook

See **Infrastructure / Form Management** for offline demos of validation, pending submit, server errors, reset, and accessible feedback.

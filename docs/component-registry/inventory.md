# Component Registry Inventory

Legend: **Reuse** migrate as-is · **Refactor** token/import cleanup · **Consolidate** merge duplicate patterns · **Extract** pull from feature code · **New** approved addition · **Deferred** out of clean extract scope

Canonical entries for **54 approved** production components. Paths are relative to `src/`. Deferred modules are listed separately at the end.

---

## Primitives (15)

### Button

- **Category:** Primitives
- **Purpose:** Primary action control with Arkah density and ERP `saveSubmit` variant.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/button.tsx`
- **Production source path:** `src/components/ui/button.tsx`
- **Import:** `import { Button, buttonVariants } from "@/components/ui/button";`
- **Dependencies:** `@base-ui/react/button`, `class-variance-authority`, `@/lib/utils`
- **Supported variants:** `default`, `saveSubmit`, `outline`, `secondary`, `ghost`, `destructive`, `link` (`buttonVariants`)
- **Supported sizes:** `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`
- **Supported states:** `disabled`, `aria-invalid`, `aria-expanded` (outline/secondary/ghost), focus-visible ring
- **Storybook title / ID prefix:** `Primitives/Button` · `Primitives/Button--*`
- **Automated test coverage:** `src/components/ui/button.test.tsx`
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Loading state is compositional (wrap with `Spinner`); no built-in `loading` prop.

### Badge

- **Category:** Primitives
- **Purpose:** Compact status or count chip with optional `render` polymorphism.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/badge.tsx`
- **Production source path:** `src/components/ui/badge.tsx`
- **Import:** `import { Badge, badgeVariants } from "@/components/ui/badge";`
- **Dependencies:** `@base-ui/react/merge-props`, `@base-ui/react/use-render`, `class-variance-authority`, `@/lib/utils`
- **Supported variants:** `default`, `secondary`, `destructive`, `outline`, `ghost`, `link`
- **Supported sizes:** none (fixed `h-5` / `text-xs`)
- **Supported states:** `aria-invalid`, focus-visible ring
- **Storybook title / ID prefix:** `Primitives/Badge` · `Primitives/Badge--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Avatar

- **Category:** Primitives
- **Purpose:** User or entity image with fallback initials and optional group stack.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/avatar.tsx`
- **Production source path:** `src/components/ui/avatar.tsx`
- **Import:** `import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";`
- **Dependencies:** `@base-ui/react/avatar`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `default`, `sm`, `lg` (on `Avatar` root)
- **Supported states:** image load / fallback swap (Base UI)
- **Storybook title / ID prefix:** `Primitives/Avatar` · `Primitives/Avatar--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Input

- **Category:** Primitives
- **Purpose:** Single-line text field at ERP `h-8` density.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/input.tsx`
- **Production source path:** `src/components/ui/input.tsx`
- **Import:** `import { Input } from "@/components/ui/input";`
- **Dependencies:** `@base-ui/react/input`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (fixed `h-8`)
- **Supported states:** `disabled`, `aria-invalid`, focus-visible, file input styling
- **Storybook title / ID prefix:** `Primitives/Input` · `Primitives/Input--*`
- **Automated test coverage:** `src/components/ui/input.test.tsx`; Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Textarea

- **Category:** Primitives
- **Purpose:** Multi-line text field with `field-sizing-content` auto height.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/textarea.tsx`
- **Production source path:** `src/components/ui/textarea.tsx`
- **Import:** `import { Textarea } from "@/components/ui/textarea";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (`min-h-16` default)
- **Supported states:** `disabled`, `aria-invalid`, focus-visible
- **Storybook title / ID prefix:** `Primitives/Textarea` · `Primitives/Textarea--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Label

- **Category:** Primitives
- **Purpose:** Form label with disabled peer styling.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/label.tsx`
- **Production source path:** `src/components/ui/label.tsx`
- **Import:** `import { Label } from "@/components/ui/label";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (`text-sm`)
- **Supported states:** disabled via `group-data-[disabled=true]` / `peer-disabled`
- **Storybook title / ID prefix:** `Primitives/Label` · `Primitives/Label--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Checkbox

- **Category:** Primitives
- **Purpose:** Boolean toggle with check indicator.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/checkbox.tsx`
- **Production source path:** `src/components/ui/checkbox.tsx`
- **Import:** `import { Checkbox } from "@/components/ui/checkbox";`
- **Dependencies:** `@base-ui/react/checkbox`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (`size-4`)
- **Supported states:** `checked` / `unchecked`, `disabled`, `aria-invalid`, focus-visible
- **Storybook title / ID prefix:** `Primitives/Checkbox` · `Primitives/Checkbox--*`
- **Automated test coverage:** `src/components/ui/checkbox.test.tsx`; Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Select

- **Category:** Primitives
- **Purpose:** Base UI single-select with anchored popup list.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/select.tsx`
- **Production source path:** `src/components/ui/select.tsx`
- **Import:** `import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton } from "@/components/ui/select";`
- **Dependencies:** `@base-ui/react/select`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none on root; item `variant` via Base UI item API
- **Supported sizes:** `SelectTrigger` `sm` | `default`
- **Supported states:** `disabled`, `aria-invalid`, open/closed, placeholder, selected item
- **Storybook title / ID prefix:** `Primitives/Select` · `Primitives/Select--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Passed vitest-axe open state (baseline)
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** `SelectContent` still uses inline `bg-white` / `dark:bg-zinc-950` (see portal surface discrepancy).

### Combobox

- **Category:** Primitives
- **Purpose:** Filterable listbox primitive with optional chips multi-select pattern.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/combobox.tsx`
- **Production source path:** `src/components/ui/combobox.tsx`
- **Import:** `import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxCollection, ComboboxSeparator, ComboboxChips, ComboboxChip, ComboboxChipsInput, ComboboxTrigger, ComboboxValue, useComboboxAnchor } from "@/components/ui/combobox";`
- **Dependencies:** `@base-ui/react`, `@/components/ui/button`, `@/components/ui/input-group`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none; `ComboboxInput` flags `showTrigger`, `showClear`
- **Supported sizes:** inherits `InputGroup` / icon button sizes
- **Supported states:** open/closed, `disabled`, `data-highlighted`, `data-disabled`, empty list (`ComboboxEmpty`)
- **Storybook title / ID prefix:** `Primitives/Combobox` · `Primitives/Combobox--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Default `ComboboxContent` uses inline `bg-white` / `dark:bg-zinc-950`; consumers may override (e.g. `surface-portal`).

### Command

- **Category:** Primitives
- **Purpose:** cmdk command palette list for search/filter UIs.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/command.tsx`
- **Production source path:** `src/components/ui/command.tsx`
- **Import:** `import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator } from "@/components/ui/command";`
- **Dependencies:** `cmdk`, `@/components/ui/dialog`, `@/components/ui/input-group`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** selected item (`data-selected`), empty (`CommandEmpty`)
- **Storybook title / ID prefix:** `Primitives/Command` · `Primitives/Command--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** `CommandDialog` wraps `Dialog` with visually hidden header for a11y name.

### Separator

- **Category:** Primitives
- **Purpose:** Horizontal or vertical divider line.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/separator.tsx`
- **Production source path:** `src/components/ui/separator.tsx`
- **Import:** `import { Separator } from "@/components/ui/separator";`
- **Dependencies:** `@base-ui/react/separator`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** `orientation` `horizontal` | `vertical` (default `horizontal`)
- **Storybook title / ID prefix:** `Primitives/Separator` · `Primitives/Separator--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Tabs

- **Category:** Primitives
- **Purpose:** Tabbed sections with pill or line list variants.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/tabs.tsx`
- **Production source path:** `src/components/ui/tabs.tsx`
- **Import:** `import { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "@/components/ui/tabs";`
- **Dependencies:** `@base-ui/react/tabs`, `class-variance-authority`, `@/lib/utils`
- **Supported variants:** `TabsList` `default` | `line`; root `orientation` `horizontal` | `vertical`
- **Supported sizes:** none
- **Supported states:** active tab (`data-active`), `disabled` / `aria-disabled` on triggers
- **Storybook title / ID prefix:** `Primitives/Tabs` · `Primitives/Tabs--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Passed vitest-axe default (baseline)
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Switch

- **Category:** Primitives
- **Purpose:** On/off toggle control.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/switch.tsx`
- **Import:** `import { Switch } from "@/components/ui/switch";`
- **Dependencies:** `@base-ui/react/switch`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `sm` | `default`
- **Supported states:** `checked` / `unchecked`, `disabled`, `aria-invalid`, focus-visible
- **Storybook title / ID prefix:** `Primitives/Switch` · `Primitives/Switch--*`
- **Automated test coverage:** `src/components/ui/switch.test.tsx`; Storybook play
- **Accessibility verification status:** Passed vitest-axe default (baseline)
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Radio Group

- **Category:** Primitives
- **Purpose:** Single selection from a set of radio items.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/radio-group.tsx`
- **Import:** `import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";`
- **Dependencies:** `@base-ui/react/radio`, `@base-ui/react/radio-group`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (`RadioGroupItem` `size-4`)
- **Supported states:** `checked`, `disabled`, `aria-invalid`, focus-visible
- **Storybook title / ID prefix:** `Primitives/Radio Group` · `Primitives/Radio Group--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Spinner

- **Category:** Primitives
- **Purpose:** Inline loading indicator (`Loader2` spin).
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/spinner.tsx`
- **Import:** `import { Spinner } from "@/components/ui/spinner";`
- **Dependencies:** `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** default `size-4` (overridable via `className`)
- **Supported states:** exposes `role="status"` and `aria-label="Loading"`
- **Storybook title / ID prefix:** `Primitives/Spinner` · `Primitives/Spinner--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

---

## Composites (14)

### ListSearchInput

- **Category:** Composites
- **Purpose:** Frosted list filter field using `.surface-search` wrapper.
- **Migration classification:** Consolidate
- **Original V8 source path:** `ui/list-search-input.tsx`
- **Production source path:** `src/components/ui/list-search-input.tsx`
- **Import:** `import { ListSearchInput } from "@/components/ui/list-search-input";`
- **Dependencies:** `@/components/ui/input`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (inherits `Input` `h-8`; wrapper `max-w-xs` default)
- **Supported states:** `disabled`, standard input states; props extend `React.ComponentProps<"input">` plus optional `inputClassName`
- **Storybook title / ID prefix:** `Composites/ListSearchInput` · `Composites/ListSearchInput--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Frost applied on wrapper because inputs ignore backdrop-filter.

### SearchableSelect

- **Category:** Composites
- **Purpose:** Button trigger + Command list for grouped searchable single-select.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/searchable-select.tsx`
- **Production source path:** `src/components/ui/searchable-select.tsx`
- **Import:** `import { SearchableSelect, type SearchableOption, type SearchableGroup } from "@/components/ui/searchable-select";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/command`, `@/components/ui/popover`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** trigger uses `Button` default sizing
- **Supported states:** open/closed, empty / no options copy, `aria-invalid`, selected value
- **Storybook title / ID prefix:** `Composites/SearchableSelect` · `Composites/SearchableSelect--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Passed vitest-axe open state; trigger aria-label; dialog PopoverTitle
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Popover panel uses inline `bg-white` / `dark:bg-zinc-950`; optional `footerAction` is not a registered primitive.

### InputGroup

- **Category:** Composites
- **Purpose:** Border shell grouping inputs, addons, and inline buttons.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/input-group.tsx`
- **Production source path:** `src/components/ui/input-group.tsx`
- **Import:** `import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group";`
- **Dependencies:** `class-variance-authority`, `@/components/ui/button`, `@/components/ui/input`, `@/components/ui/textarea`, `@/lib/utils`
- **Supported variants:** `InputGroupAddon` align `inline-start` | `inline-end` | `block-start` | `block-end`; `InputGroupButton` size `xs` | `sm` | `icon-xs` | `icon-sm` + Button variants
- **Supported sizes:** default group `h-8`; block layouts auto height
- **Supported states:** `disabled`, `aria-invalid`, focus-within ring
- **Storybook title / ID prefix:** `Composites/InputGroup` · `Composites/InputGroup--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Calendar

- **Category:** Composites
- **Purpose:** `react-day-picker` calendar with Arkah cell sizing and nav buttons.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/calendar.tsx`
- **Production source path:** `src/components/ui/calendar.tsx`
- **Import:** `import { Calendar } from "@/components/ui/calendar";`
- **Dependencies:** `react-day-picker`, `@/components/ui/button`, `lucide-react`, `@/lib/utils`
- **Supported variants:** `buttonVariant` passes through to nav `Button` (default `ghost`); `captionLayout` etc. from DayPicker
- **Supported sizes:** CSS vars `--cell-size`, `--cell-radius`
- **Supported states:** selected / range / outside days via DayPicker `mode` and props
- **Storybook title / ID prefix:** `Composites/Calendar` · `Composites/Calendar--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Full DayPicker API surface exposed; consumers must set `mode` / selection props.

### DatePicker

- **Category:** Composites
- **Purpose:** Popover trigger + single-date `Calendar` (extracted from V8 `DateCellPicker`).
- **Migration classification:** Extract
- **Original V8 source path:** sales `DateCellPicker`
- **Production source path:** `src/components/ui/date-picker.tsx`
- **Import:** `import { DatePicker } from "@/components/ui/date-picker";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/calendar`, `@/components/ui/popover`, `lucide-react`, `@/lib/utils`
- **Supported variants:** trigger `Button` `outline` + `sm`
- **Supported sizes:** trigger `h-8`, `text-xs`
- **Supported states:** `disabled`, open/closed (`aria-expanded`), optional `date` undefined (placeholder)
- **Storybook title / ID prefix:** `Composites/DatePicker` · `Composites/DatePicker--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Passed vitest-axe open state; dialog named via PopoverTitle; Storybook a11y test=error
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Single-date only (`mode="single"`).

### DropdownMenu

- **Category:** Composites
- **Purpose:** Context / action menu anchored to a trigger.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/dropdown-menu.tsx`
- **Production source path:** `src/components/ui/dropdown-menu.tsx`
- **Import:** `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@/components/ui/dropdown-menu";`
- **Dependencies:** `@base-ui/react/menu`, `lucide-react`, `@/lib/utils`
- **Supported variants:** item `variant` destructive (Base UI)
- **Supported sizes:** none
- **Supported states:** open/closed, disabled items, checkbox/radio items
- **Storybook title / ID prefix:** `Composites/DropdownMenu` · `Composites/DropdownMenu--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Menu surfaces use inline `bg-white` / `dark:bg-zinc-950`.

### Popover

- **Category:** Composites
- **Purpose:** Non-modal floating panel anchored to a trigger.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/popover.tsx`
- **Production source path:** `src/components/ui/popover.tsx`
- **Import:** `import { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription } from "@/components/ui/popover";`
- **Dependencies:** `@base-ui/react/popover`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** default content `w-72`
- **Supported states:** open/closed; position `side` / `align` on content
- **Storybook title / ID prefix:** `Composites/Popover` · `Composites/Popover--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Default content uses inline `bg-white` / `dark:bg-zinc-950`; role dialog when used as date/calendar host.

### Tooltip

- **Category:** Composites
- **Purpose:** Hover/focus supplementary label for controls.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/tooltip.tsx`
- **Production source path:** `src/components/ui/tooltip.tsx`
- **Import:** `import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";`
- **Dependencies:** `@base-ui/react/tooltip`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** open/closed; `TooltipProvider` `delay` (default `0`)
- **Storybook title / ID prefix:** `Composites/Tooltip` · `Composites/Tooltip--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Requires `TooltipProvider` ancestor (provided in Storybook preview).

### Dialog

- **Category:** Composites
- **Purpose:** Modal dialog with overlay, header, and optional close control.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/dialog.tsx`
- **Production source path:** `src/components/ui/dialog.tsx`
- **Import:** `import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose, DialogPortal, DialogOverlay } from "@/components/ui/dialog";`
- **Dependencies:** `@base-ui/react/dialog`, `@/components/ui/button`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** content max width via `className` (default centered card)
- **Supported states:** open/closed; `DialogContent` `showCloseButton` (default `true`)
- **Storybook title / ID prefix:** `Composites/Dialog` · `Composites/Dialog--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Passed vitest-axe open state (baseline)
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Sheet

- **Category:** Composites
- **Purpose:** Edge-mounted panel dialog (drawer) built on Base UI Dialog.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/sheet.tsx`
- **Production source path:** `src/components/ui/sheet.tsx`
- **Import:** `import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, SheetClose, SheetPortal, SheetOverlay } from "@/components/ui/sheet";`
- **Dependencies:** `@base-ui/react/dialog`, `@/components/ui/button`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `SheetContent` `side` `top` | `right` | `bottom` | `left` (default `right`)
- **Supported states:** open/closed; `showCloseButton` (default `true`)
- **Storybook title / ID prefix:** `Composites/Sheet` · `Composites/Sheet--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Toast (Sonner)

- **Category:** Composites
- **Purpose:** Global toast host themed via design tokens (`sonner`).
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/sonner.tsx`
- **Production source path:** `src/components/ui/sonner.tsx`
- **Import:** `import { Toaster } from "@/components/ui/sonner";` · runtime `import { toast } from "sonner";`
- **Dependencies:** `sonner`, `next-themes`, `lucide-react`
- **Supported variants:** toast types via `sonner` API (`success`, `info`, `warning`, `error`, `loading`)
- **Supported sizes:** none
- **Supported states:** loading toasts use custom `Loader2` icon
- **Storybook title / ID prefix:** `Composites/Toast` · `Composites/Toast--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Storybook uses class-based theme toolbar; app uses `next-themes` for persistence.

### Accordion

- **Category:** Composites
- **Purpose:** Expand/collapse sections with single or multiple open panels.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/accordion.tsx`
- **Import:** `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";`
- **Dependencies:** `@base-ui/react/accordion`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** expanded/collapsed, `aria-disabled` on trigger
- **Storybook title / ID prefix:** `Composites/Accordion` · `Composites/Accordion--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### ConfirmationDialog

- **Category:** Composites
- **Purpose:** Opinionated confirm/cancel dialog with optional destructive tone.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/ui/confirmation-dialog.tsx`
- **Import:** `import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/dialog`
- **Supported variants:** `tone` `default` | `destructive`
- **Supported sizes:** none (`sm:max-w-md` content)
- **Supported states:** `open`, `busy` (disables actions)
- **Storybook title / ID prefix:** `Composites/ConfirmationDialog` · `Composites/ConfirmationDialog--*`
- **Automated test coverage:** `src/components/ui/confirmation-dialog.test.tsx`; Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Does not await async `onConfirm`; caller must drive `busy` / close.

### FormField

- **Category:** Composites
- **Purpose:** Label + control + description/error wrapper over Field primitives.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/form-field.tsx`
- **Import:** `import { FormField } from "@/components/ui/form-field";`
- **Dependencies:** `@/components/ui/field`, `@/lib/utils`
- **Supported variants:** none (`orientation` fixed `vertical`)
- **Supported sizes:** none
- **Supported states:** `error` string toggles `data-invalid`; `required` shows asterisk
- **Storybook title / ID prefix:** `Composites/FormField` · `Composites/FormField--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Does not wire `htmlFor` automatically; consumer must match control `id`.

---

## Data Display (9)

### Table

- **Category:** Data Display
- **Purpose:** ERP-dense data table shell and row/cell parts.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/table.tsx`
- **Production source path:** `src/components/ui/table.tsx`
- **Import:** `import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption } from "@/components/ui/table";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `TableHead` `h-10`; cells `p-2`; `text-sm`
- **Supported states:** row `data-[state=selected]`, hover, `aria-expanded` highlight
- **Storybook title / ID prefix:** `Data Display/Table` · `Data Display/Table--*`
- **Automated test coverage:** `src/components/ui/table.test.tsx`
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** No built-in sorting/pagination; presentation only.

### Card

- **Category:** Data Display
- **Purpose:** Bordered content surface with header/footer slots.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/card.tsx`
- **Production source path:** `src/components/ui/card.tsx`
- **Import:** `import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `default` | `sm` on `Card` root (`--card-spacing`)
- **Supported states:** none specific beyond composition
- **Storybook title / ID prefix:** `Data Display/Card` · `Data Display/Card--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Frost/surface treatments applied by consumer `className`, not default.

### StatusBadge

- **Category:** Data Display
- **Purpose:** Status label with tokenized tones from `@/lib/status-styles`.
- **Migration classification:** Reuse
- **Original V8 source path:** `ui/status-badge.tsx`
- **Production source path:** `src/components/ui/status-badge.tsx`
- **Import:** `import { StatusBadge } from "@/components/ui/status-badge";`
- **Dependencies:** `@/components/ui/badge`, `@/lib/status-styles`, `@/lib/utils`
- **Supported variants:** automatic tone from `status` via `statusToneFor`; optional explicit `tone` (`danger`, `info`, `purple`, `success`, `successAlt`, `warning`, `muted`, `indigo`, `partial`)
- **Supported sizes:** `compact` boolean tightens padding
- **Supported states:** none beyond text content
- **Storybook title / ID prefix:** `Data Display/StatusBadge` · `Data Display/StatusBadge--*`
- **Automated test coverage:** `src/components/ui/status-badge.test.tsx`
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Presentation only; no workflow engine.

### EmptyState

- **Category:** Data Display
- **Purpose:** Default empty list/message block with inbox icon.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/empty-state.tsx`
- **Import:** `import { EmptyState } from "@/components/ui/empty-state";`
- **Dependencies:** `@/components/ui/empty`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** empty content (`title`, `description` props)
- **Storybook title / ID prefix:** `Data Display/EmptyState` · `Data Display/EmptyState--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Fixed icon treatment; customize via `children` or use `Empty` primitives directly.

### ErrorState

- **Category:** Data Display
- **Purpose:** Error feedback block with warning icon and destructive border.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/error-state.tsx`
- **Import:** `import { ErrorState } from "@/components/ui/error-state";`
- **Dependencies:** `@/components/ui/empty`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none
- **Supported states:** error presentation (`title`, `description`)
- **Storybook title / ID prefix:** `Data Display/ErrorState` · `Data Display/ErrorState--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** No retry action built-in; pass `children` for buttons.

### LoadingState

- **Category:** Data Display
- **Purpose:** Centered spinner + label for async views.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/loading-state.tsx`
- **Import:** `import { LoadingState } from "@/components/ui/loading-state";`
- **Dependencies:** `@/components/ui/spinner`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `min-h-24` default
- **Supported states:** loading (`role="status"`, `aria-live="polite"`)
- **Storybook title / ID prefix:** `Data Display/LoadingState` · `Data Display/LoadingState--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Skeleton

- **Category:** Data Display
- **Purpose:** Pulse placeholder block for loading layouts.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/skeleton.tsx`
- **Import:** `import { Skeleton } from "@/components/ui/skeleton";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** none (consumer `className` defines dimensions)
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Data Display/Skeleton` · `Data Display/Skeleton--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Not announced to AT; pair with `aria-busy` on parent regions.

### Progress

- **Category:** Data Display
- **Purpose:** Labeled value + horizontal progress track.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/progress.tsx`
- **Import:** `import { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue } from "@/components/ui/progress";`
- **Dependencies:** `@base-ui/react/progress`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** track `h-1` default
- **Supported states:** `value` 0–100 (Base UI root)
- **Storybook title / ID prefix:** `Data Display/Progress` · `Data Display/Progress--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Composes label/value as child slots; not a single-prop widget.

### Pagination

- **Category:** Data Display
- **Purpose:** Minimal prev/next page control with fractional indicator.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/pagination.tsx`
- **Import:** `import { Pagination } from "@/components/ui/pagination";`
- **Dependencies:** `@/components/ui/button`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** icon-sm nav buttons
- **Supported states:** disabled prev at page 1, disabled next at last page; ellipsis when `pageCount > 3`
- **Storybook title / ID prefix:** `Data Display/Pagination` · `Data Display/Pagination--*`
- **Automated test coverage:** `src/components/ui/pagination.test.tsx`; Storybook play
- **Accessibility verification status:** Passed vitest-axe default (baseline)
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** No page number picker or page-size control.

---

## ERP (4)

### ItemCombobox

- **Category:** ERP
- **Purpose:** Grouped item picker with multi-line option rows (no store/router).
- **Migration classification:** Extract
- **Original V8 source path:** `stock/item-combobox.tsx`
- **Production source path:** `src/components/erp/item-combobox.tsx`
- **Import:** `import { ItemCombobox, type ItemComboboxOption, type ItemComboboxGroup } from "@/components/erp/item-combobox";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/combobox`, `lucide-react`
- **Supported variants:** none
- **Supported sizes:** inherits combobox input density
- **Supported states:** open/closed, filter query, optional create footer (`onCreateOptional`)
- **Storybook title / ID prefix:** `ERP Components/ItemCombobox` · `ERP Components/ItemCombobox--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Client-side filter only; consumers supply `groups` data. Uses `surface-portal` on content.

### QueueQtyBreakdownCell

- **Category:** ERP
- **Purpose:** Pending qty cell opening quantity breakdown popover.
- **Migration classification:** Extract
- **Original V8 source path:** `buying/queue-qty-breakdown-cell.tsx`
- **Production source path:** `src/components/erp/queue-qty-breakdown-cell.tsx`
- **Import:** `import { QueueQtyBreakdownCell } from "@/components/erp/queue-qty-breakdown-cell";`
- **Dependencies:** `@/components/ui/popover`, `lucide-react`
- **Supported variants:** none
- **Supported sizes:** none (`text-xs` trigger)
- **Supported states:** open/closed popover
- **Storybook title / ID prefix:** `ERP Components/QueueQtyBreakdownCell` · `ERP Components/QueueQtyBreakdownCell--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Dialog named via PopoverTitle; pending qty aria-label
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Presentation-only numeric props; no live stock coupling.

### ActivityTimeline

- **Category:** ERP
- **Purpose:** Props-driven activity feed with optional add-note callback.
- **Migration classification:** Extract
- **Original V8 source path:** `sales/activity-timeline.tsx`
- **Production source path:** `src/components/erp/activity-timeline.tsx`
- **Import:** `import { ActivityTimeline, type ActivityItem, type ActivityInteractionType } from "@/components/erp/activity-timeline";`
- **Dependencies:** `@/components/ui/avatar`, `@/components/ui/badge`, `@/components/ui/button`, `@/components/ui/textarea`, `lucide-react`, `@/lib/utils`
- **Supported variants:** interaction types `Call`, `Chat`, `Meet`, `Visit`, `Mail`; outcome `Success` | `Failure` badges
- **Supported sizes:** none
- **Supported states:** empty list copy; draft note textarea
- **Storybook title / ID prefix:** `ERP Components/ActivityTimeline` · `ERP Components/ActivityTimeline--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Full V8 CRM follow-up engine deferred; shell only.

### PriceListDrawer

- **Category:** ERP
- **Purpose:** Sheet drawer with searchable glass table of price rows.
- **Migration classification:** Extract
- **Original V8 source path:** `stock/price-list-drawer.tsx`
- **Production source path:** `src/components/erp/price-list-drawer.tsx`
- **Import:** `import { PriceListDrawer, type PriceListRow } from "@/components/erp/price-list-drawer";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/input`, `@/components/ui/sheet`, `@/components/ui/table`, `@/components/ui/status-badge`, `@/lib/status-styles`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `sm:max-w-xl` sheet
- **Supported states:** `open`, local search filter, optional `footer` slot
- **Storybook title / ID prefix:** `ERP Components/PriceListDrawer` · `ERP Components/PriceListDrawer--*`
- **Automated test coverage:** Storybook play
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** V8 OCR/bulk review/store persistence deferred; `onSearchChange` fires on input change.

---

## Layouts (12)

### AppShell

- **Category:** Layouts
- **Purpose:** Full-height dashboard frame with header, sidebar, and main slots.
- **Migration classification:** Extract
- **Original V8 source path:** `dashboard/layout.tsx`
- **Production source path:** `src/components/layouts/app-shell.tsx`
- **Import:** `import { AppShell } from "@/components/layouts/app-shell";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `h-dvh` shell
- **Supported states:** optional `background` decorative layer (`aria-hidden`)
- **Storybook title / ID prefix:** `Layouts/AppShell` · `Layouts/AppShell--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** No routes/stores; slots only.

### AppHeader

- **Category:** Layouts
- **Purpose:** Top chrome with brand cluster, optional title, and actions.
- **Migration classification:** Extract
- **Original V8 source path:** dashboard header
- **Production source path:** `src/components/layouts/app-header.tsx`
- **Import:** `import { AppHeader, AppWordmark } from "@/components/layouts/app-header";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `px-6 sm:px-8`, brand `min-h-11` / `sm:min-h-[52px]`
- **Supported states:** n/a (presentational slots)
- **Storybook title / ID prefix:** `Layouts/AppShell` (composed) · `Layouts/AppShell--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Divider uses `bg-white/30`; not tokenized. `AppWordmark` helper exported from same module.

### AppSidebar

- **Category:** Layouts
- **Purpose:** Fixed-width vertical rail for nav clusters.
- **Migration classification:** Extract
- **Original V8 source path:** dashboard aside
- **Production source path:** `src/components/layouts/app-sidebar.tsx`
- **Import:** `import { AppSidebar, SidebarCluster } from "@/components/layouts/app-sidebar";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `w-16` rail, `h-full`, `pt-6`, safe-area bottom padding
- **Supported states:** n/a
- **Props:** optional `footer` slot pinned to the bottom of the rail (e.g. Avatar)
- **Storybook title / ID prefix:** `Layouts/AppSidebar` · `Layouts/AppShell` (composed)
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** `SidebarCluster` optional helper not separately registered.

### NavigationMenu

- **Category:** Layouts
- **Purpose:** Configurable icon rail with tooltips and active state.
- **Migration classification:** Extract
- **Original V8 source path:** nav rail
- **Production source path:** `src/components/layouts/navigation-menu.tsx`
- **Import:** `import { NavigationMenu, type NavItem } from "@/components/layouts/navigation-menu";`
- **Dependencies:** `@/components/ui/button`, `@/components/ui/tooltip`, `@/components/layouts/app-sidebar`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** icon buttons `size="icon"`
- **Supported states:** `activeId` highlights selection; `aria-current="page"` when active
- **Storybook title / ID prefix:** `Layouts/AppShell` (composed) · `Layouts/AppShell--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** No built-in routing; `onSelect` callback only.

### Breadcrumb

- **Category:** Layouts
- **Purpose:** Hierarchical location trail with ellipsis support.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/breadcrumb.tsx`
- **Import:** `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "@/components/ui/breadcrumb";`
- **Dependencies:** `@base-ui/react/merge-props`, `@base-ui/react/use-render`, `lucide-react`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `text-sm`
- **Supported states:** current page (`BreadcrumbPage` `aria-current="page"`)
- **Storybook title / ID prefix:** `Layouts/Breadcrumb` · `Layouts/Breadcrumb--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### PageContainer

- **Category:** Layouts
- **Purpose:** Scrollable main page padding and vertical rhythm wrapper.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { PageContainer } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `px-6 py-4 sm:px-8`, `gap-6`
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Co-exported with other page primitives in one module.

### PageHeader

- **Category:** Layouts
- **Purpose:** Page title, description, and actions row.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { PageHeader } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** title `text-lg`
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Uses `h2` for title; page-level `h1` left to app shell.

### SectionHeader

- **Category:** Layouts
- **Purpose:** Subsection title and optional description.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { SectionHeader } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** title `text-sm`
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### ContentArea

- **Category:** Layouts
- **Purpose:** Flex column region for primary page body content.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { ContentArea } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `gap-4`, `min-h-0 flex-1`
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

### Stack

- **Category:** Layouts
- **Purpose:** Vertical flex stack with configurable Tailwind `gap` class.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { Stack } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `gap` prop (default `"gap-4"`)
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** `gap` accepts raw class string, not a typed enum.

### Grid

- **Category:** Layouts
- **Purpose:** Responsive CSS grid with default 1/2/3 column breakpoints.
- **Migration classification:** New
- **Original V8 source path:** layout patterns
- **Production source path:** `src/components/layouts/page.tsx`
- **Import:** `import { Grid } from "@/components/layouts/page";`
- **Dependencies:** `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** default `sm:grid-cols-2 lg:grid-cols-3`, `gap-4`
- **Supported states:** n/a
- **Storybook title / ID prefix:** `Layouts/Page Patterns` · `Layouts/Page Patterns--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** Override columns via `className` only.

### ScrollArea

- **Category:** Layouts
- **Purpose:** Custom scrollbar viewport wrapper.
- **Migration classification:** New
- **Original V8 source path:** N/A
- **Production source path:** `src/components/ui/scroll-area.tsx`
- **Import:** `import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";`
- **Dependencies:** `@base-ui/react/scroll-area`, `@/lib/utils`
- **Supported variants:** none
- **Supported sizes:** `ScrollBar` `orientation` `vertical` | `horizontal`
- **Supported states:** focus-visible on viewport
- **Storybook title / ID prefix:** `Layouts/ScrollArea` · `Layouts/ScrollArea--*`
- **Automated test coverage:** Storybook play / none
- **Accessibility verification status:** Pending corrective sweep
- **Visual parity status:** Token/source parity — not pixel-certified
- **Known limitations:** none documented in source.

---

## Deferred (not in the 54)

| Component      | V8 / feature source | Notes       |
| -------------- | ------------------- | ----------- |
| ReflectiveCard | feature modules     | Business UI |
| Folder         | feature modules     | Business UI |
| carts          | feature modules     | Business UI |
| workflow       | feature modules     | Business UI |
| master-create  | feature modules     | Business UI |
| login          | feature modules     | Business UI |

Engines tied to **ActivityTimeline** and **PriceListDrawer** remain deferred while presentation shells are registered above.

---

## Search component distinction

| Component            | Role                                                             |
| -------------------- | ---------------------------------------------------------------- |
| **ListSearchInput**  | Canonical frosted list filter field (`.surface-search`)          |
| **Combobox**         | Base UI filterable single-select primitive                       |
| **SearchableSelect** | Button trigger + Command list (grouped options, footer action)   |
| **ItemCombobox**     | ERP item picker composed on Combobox with multi-line option rows |

## Storybook coverage

Registry stories live under `src/stories/{Primitives,Composites,Data Display,ERP Components,Layouts}/`. Each registered component has a Default story plus scenario stories for applicable variants, sizes, interactive/disabled/loading/empty/error/selected states, long content, overflow, and responsive edges. Controls are used for configurable props; redundant prop-matrix stories are avoided. **AppHeader**, **AppSidebar**, and **NavigationMenu** are demonstrated through **Layouts/AppShell** compositions. Stories that set `component` in meta expose **Autodocs** pages via `@storybook/addon-docs`.

## Test coverage (automated)

Vitest: `button`, `input`, `checkbox`, `switch`, `status-badge`, `pagination`, `confirmation-dialog`, `table` (`src/components/ui/*.test.tsx`). Additional behavioural coverage via Storybook `play` functions on interactive primitives, composites, ERP, and pagination stories.

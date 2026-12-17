"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CREATE_ROLE_DEFAULT_VALUES,
  createRoleSchema,
  type CreateRoleFormValues,
} from "@/features/roles/lib/create-role-schema";
import {
  getCategoryByPath,
  getModuleById,
  ROLE_PERMISSION_MODULES,
} from "@/features/roles/lib/role-permission-catalog";
import type { RoleListItem } from "@/features/roles/types/role-list-item";
import { focusFirstError } from "@/lib/forms/focus";
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { cn } from "@/lib/utils";

function mintRoleId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `role-${Date.now()}`;
}

function toggleValue(values: string[], id: string, checked: boolean) {
  if (checked) {
    return values.includes(id) ? values : [...values, id];
  }
  return values.filter((value) => value !== id);
}

function pathDomId(prefix: string, path: string) {
  return `${prefix}-${path.replaceAll("/", "-")}`;
}

export type CreateRoleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with a presentation RoleListItem (id assumed client-minted until IAM). */
  onCreateRole: (role: RoleListItem) => void;
};

/**
 * Create Role modal — module chips → path categories → subcategories (right pane).
 */
export function CreateRoleDialog({
  open,
  onOpenChange,
  onCreateRole,
}: CreateRoleDialogProps) {
  const [expandedModuleId, setExpandedModuleId] = React.useState<string | null>(
    null
  );
  const [expandedCategoryPath, setExpandedCategoryPath] = React.useState<
    string | null
  >(null);

  const form = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: CREATE_ROLE_DEFAULT_VALUES,
    mode: "onSubmit",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const moduleIds = watch("moduleIds");
  const categoryPaths = watch("categoryPaths");
  const subcategoryIds = watch("subcategoryIds");
  const expandedModule = expandedModuleId
    ? getModuleById(expandedModuleId)
    : undefined;
  const expandedCategory = expandedCategoryPath
    ? getCategoryByPath(expandedCategoryPath)
    : undefined;

  React.useEffect(() => {
    if (!open) {
      reset(CREATE_ROLE_DEFAULT_VALUES);
      setExpandedModuleId(null);
      setExpandedCategoryPath(null);
    }
  }, [open, reset]);

  const selectModule = React.useCallback(
    (moduleId: string) => {
      const module = getModuleById(moduleId);
      if (!module) return;

      const alreadySelected = moduleIds.includes(moduleId);
      const alreadyExpanded = expandedModuleId === moduleId;

      if (alreadyExpanded) {
        setExpandedModuleId(null);
        setExpandedCategoryPath(null);
        setValue("moduleIds", toggleValue(moduleIds, moduleId, false), {
          shouldDirty: true,
        });
        if (module.categories.length > 0) {
          const paths = module.categories.map((category) => category.id);
          const nextCategories = categoryPaths.filter(
            (path) => !paths.includes(path)
          );
          setValue("categoryPaths", nextCategories, { shouldDirty: true });
          const removedSubIds = module.categories.flatMap((category) =>
            category.subcategories.map((sub) => sub.id)
          );
          if (removedSubIds.length > 0) {
            setValue(
              "subcategoryIds",
              subcategoryIds.filter((id) => !removedSubIds.includes(id)),
              { shouldDirty: true }
            );
          }
        }
        return;
      }

      if (!alreadySelected) {
        setValue("moduleIds", toggleValue(moduleIds, moduleId, true), {
          shouldDirty: true,
        });
      }
      setExpandedModuleId(moduleId);
      setExpandedCategoryPath(null);
    },
    [categoryPaths, expandedModuleId, moduleIds, setValue, subcategoryIds]
  );

  const onSubmit = handleSubmit(
    (values) => {
      onCreateRole({
        id: mintRoleId(),
        name: values.name.trim(),
        moduleIds: values.moduleIds,
        categoryPaths: values.categoryPaths,
        subcategoryIds: values.subcategoryIds,
      });
      onOpenChange(false);
    },
    (formErrors) => {
      focusFirstError(formErrors);
    }
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={glassIamDialogContentClassName()} showCloseButton>
        <DialogHeader className="shrink-0">
          <DialogTitle>New role</DialogTitle>
        </DialogHeader>

        <form className="flex min-h-0 flex-col" onSubmit={onSubmit} noValidate>
          <GlassIamDialogScrollArea className="flex flex-col gap-4">
          <FormField
            label="Role name"
            htmlFor="create-role-name"
            required
            error={errors.name?.message}
          >
            <Input
              id="create-role-name"
              autoComplete="off"
              aria-invalid={Boolean(errors.name) || undefined}
              disabled={isSubmitting}
              {...register("name")}
            />
          </FormField>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Modules</p>
            <TooltipProvider>
              <div
                role="group"
                aria-label="Permission modules"
                className="flex flex-wrap items-center gap-2 p-0.5"
              >
                {ROLE_PERMISSION_MODULES.map((module) => {
                  const Icon = module.icon;
                  const selected = moduleIds.includes(module.id);
                  const expanded = expandedModuleId === module.id;

                  return (
                    <Tooltip key={module.id}>
                      <TooltipTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isSubmitting}
                            aria-pressed={selected}
                            aria-expanded={expanded}
                            onClick={() => selectModule(module.id)}
                            className={cn(
                              "border-border/60 h-9 gap-2 rounded-md border px-2.5",
                              selected
                                ? "border-border bg-background/55 text-foreground"
                                : "text-muted-foreground hover:text-foreground",
                              expanded &&
                                "border-ring bg-background/70 ring-ring ring-1 ring-inset"
                            )}
                          >
                            <Icon className="size-4 shrink-0" aria-hidden />
                            <span>{module.label}</span>
                          </Button>
                        }
                      />
                      <TooltipContent side="top">{module.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </TooltipProvider>
          </div>

          <div className="border-border/60 grid h-56 grid-cols-2 overflow-hidden rounded-md border">
            <div
              className="border-border/60 flex min-h-0 flex-col gap-2 overflow-y-auto border-r p-3"
              aria-label={
                expandedModule
                  ? `${expandedModule.label} categories`
                  : "Categories"
              }
            >
              <p className="text-sm font-medium">Categories</p>
              {!expandedModule ? (
                <p className="text-muted-foreground text-xs">
                  Select a module to view categories.
                </p>
              ) : expandedModule.categories.length === 0 ? (
                <p className="text-muted-foreground text-xs">
                  Categories pending for {expandedModule.label}.
                </p>
              ) : (
                <Controller
                  control={control}
                  name="categoryPaths"
                  render={({ field }) => (
                    <ul className="flex flex-col gap-1">
                      {expandedModule.categories.map((category) => {
                        const checked = field.value.includes(category.id);
                        const inputId = pathDomId(
                          "create-role-category",
                          category.id
                        );
                        const categoryExpanded =
                          expandedCategoryPath === category.id;

                        return (
                          <li key={category.id}>
                            <div
                              className={cn(
                                "flex items-center gap-2 rounded-md px-1.5 py-1",
                                categoryExpanded && "bg-background/50"
                              )}
                            >
                              <Checkbox
                                id={inputId}
                                checked={checked}
                                disabled={isSubmitting}
                                aria-label={category.label}
                                onCheckedChange={(next) => {
                                  const selected = next === true;
                                  field.onChange(
                                    toggleValue(
                                      field.value,
                                      category.id,
                                      selected
                                    )
                                  );
                                  if (!selected) {
                                    const subIds = category.subcategories.map(
                                      (sub) => sub.id
                                    );
                                    if (subIds.length > 0) {
                                      setValue(
                                        "subcategoryIds",
                                        subcategoryIds.filter(
                                          (id) => !subIds.includes(id)
                                        ),
                                        { shouldDirty: true }
                                      );
                                    }
                                    if (categoryExpanded) {
                                      setExpandedCategoryPath(null);
                                    }
                                  } else {
                                    setExpandedCategoryPath(category.id);
                                  }
                                }}
                              />
                              <button
                                type="button"
                                className="hover:text-foreground text-muted-foreground flex min-w-0 flex-1 items-center gap-1 text-left text-sm"
                                aria-expanded={categoryExpanded}
                                disabled={isSubmitting}
                                onClick={() => {
                                  setExpandedCategoryPath((current) =>
                                    current === category.id
                                      ? null
                                      : category.id
                                  );
                                  if (!checked) {
                                    field.onChange(
                                      toggleValue(
                                        field.value,
                                        category.id,
                                        true
                                      )
                                    );
                                  }
                                }}
                              >
                                <span className="truncate">
                                  {category.label}
                                </span>
                                <ChevronRightIcon
                                  className="size-3.5 shrink-0"
                                  aria-hidden
                                />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                />
              )}
            </div>

            <div
              className="flex min-h-0 flex-col gap-2 overflow-y-auto p-3"
              aria-label={
                expandedCategory
                  ? `${expandedCategory.label} subcategories`
                  : "Subcategories"
              }
            >
              <p className="truncate text-sm font-medium">
                {expandedCategory ? (
                  <>
                    <span className="text-muted-foreground font-normal">
                      Subcategories ·{" "}
                    </span>
                    {expandedCategory.label}
                  </>
                ) : (
                  "Subcategories"
                )}
              </p>
              {!expandedCategory ? (
                <p className="text-muted-foreground text-xs">
                  Select a category to view subcategories.
                </p>
              ) : expandedCategory.subcategories.length === 0 ? (
                <p className="text-muted-foreground text-xs">
                  Subcategories pending for {expandedCategory.label}.
                </p>
              ) : (
                <Controller
                  control={control}
                  name="subcategoryIds"
                  render={({ field: subField }) => (
                    <ul className="flex flex-col gap-2">
                      {expandedCategory.subcategories.map((sub) => {
                        const subChecked = subField.value.includes(sub.id);
                        const subId = pathDomId("create-role-sub", sub.id);
                        return (
                          <li
                            key={sub.id}
                            className="flex items-center gap-2"
                          >
                            <Checkbox
                              id={subId}
                              checked={subChecked}
                              disabled={isSubmitting}
                              onCheckedChange={(next) => {
                                subField.onChange(
                                  toggleValue(
                                    subField.value,
                                    sub.id,
                                    next === true
                                  )
                                );
                              }}
                            />
                            <Label htmlFor={subId} className="font-normal">
                              {sub.label}
                            </Label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                />
              )}
            </div>
          </div>
          </GlassIamDialogScrollArea>

          <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Back
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

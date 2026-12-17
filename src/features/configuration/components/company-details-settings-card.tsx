"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { SectionHeader } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveCompanyDetailsSettings } from "@/features/settings/api/save-company-details-settings";
import {
  companyDetailsSettingsQueryKey,
  useCompanyDetailsSettings,
} from "@/features/settings/hooks/use-company-details-settings";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import {
  COMPANY_DETAILS_FORM_DEFAULTS,
  companyDetailsFormSchema,
  type CompanyDetailsFormValues,
} from "@/lib/settings/company-details-setting";
import { createQueryKey } from "@/lib/query/query-keys";
import { cn } from "@/lib/utils";

type CompanyDetailsSettingsCardProps = {
  className?: string;
};

export function CompanyDetailsSettingsCard({
  className,
}: CompanyDetailsSettingsCardProps) {
  const queryClient = useQueryClient();
  const detailsQuery = useCompanyDetailsSettings();
  const form = useForm<CompanyDetailsFormValues>({
    resolver: zodResolver(companyDetailsFormSchema),
    defaultValues: COMPANY_DETAILS_FORM_DEFAULTS,
    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (detailsQuery.data) {
      reset({
        ...detailsQuery.data,
        companyMobile: sanitizeMobileDigitsInput(
          detailsQuery.data.companyMobile ?? ""
        ),
      });
    }
  }, [detailsQuery.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveCompanyDetailsSettings(values);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: companyDetailsSettingsQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: createQueryKey("settings"),
        }),
      ]);
      toast.success("Company details saved");
    } catch (error) {
      toast.error("Could not save company details", {
        description: userFacingApiMessage(error),
      });
    }
  });

  return (
    <section
      className={cn(
        "border-border/60 rounded-lg border bg-background/35 p-4 backdrop-blur-md",
        className
      )}
      aria-label="Company details"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionHeader title="Company details" />
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            disabled={isSubmitting || detailsQuery.isLoading}
            onClick={() => void onSubmit()}
          >
            Save
          </Button>
        </div>

        {detailsQuery.isError ? (
          <p className="text-destructive text-sm">
            {userFacingApiMessage(detailsQuery.error)}
          </p>
        ) : (
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={onSubmit}
            noValidate
          >
            <FormField
              label="Company name"
              htmlFor="company-details-name"
              required
              error={errors.companyName?.message}
              className="min-w-0 sm:col-span-2"
            >
              <Input
                id="company-details-name"
                disabled={detailsQuery.isLoading || isSubmitting}
                aria-invalid={Boolean(errors.companyName)}
                {...register("companyName")}
              />
            </FormField>
            <FormField
              label="Company mobile"
              htmlFor="company-details-mobile"
              error={errors.companyMobile?.message}
              className="min-w-0"
            >
              <Input
                id="company-details-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                placeholder="10-digit number"
                disabled={detailsQuery.isLoading || isSubmitting}
                aria-invalid={Boolean(errors.companyMobile)}
                {...register("companyMobile", {
                  onChange: (event) => {
                    event.target.value = sanitizeMobileDigitsInput(
                      event.target.value
                    );
                  },
                })}
              />
            </FormField>
            <FormField
              label="Company email"
              htmlFor="company-details-email"
              error={errors.companyEmail?.message}
              className="min-w-0"
            >
              <Input
                id="company-details-email"
                type="email"
                autoComplete="email"
                disabled={detailsQuery.isLoading || isSubmitting}
                aria-invalid={Boolean(errors.companyEmail)}
                {...register("companyEmail")}
              />
            </FormField>
            <FormField
              label="Company address"
              htmlFor="company-details-address"
              error={errors.companyAddress?.message}
              className="min-w-0 sm:col-span-2"
            >
              <Textarea
                id="company-details-address"
                rows={3}
                maxLength={500}
                disabled={detailsQuery.isLoading || isSubmitting}
                className="resize-y"
                aria-invalid={Boolean(errors.companyAddress)}
                {...register("companyAddress")}
              />
            </FormField>
          </form>
        )}
      </div>
    </section>
  );
}
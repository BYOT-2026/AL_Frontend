"use client";

import * as React from "react";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { cn } from "@/lib/utils";

export type MasterListPlaceholderScreenProps = {
  className?: string;
  /** Shown in the app header chrome (e.g. Items). */
  title: string;
  /** Primary header action label (e.g. "+ New Item"). */
  createButtonLabel: string;
  /** Called when the create button is pressed — wire the form dialog later. */
  onCreate?: () => void;
};

/**
 * Shell for master list screens — no assumed fields or API until product defines them.
 */
export function MasterListPlaceholderScreen({
  className,
  title,
  createButtonLabel,
  onCreate,
}: MasterListPlaceholderScreenProps) {
  const canView = useRequirePermission("master.view");
  const { hasPermission, isBootstrapping } = useAuth();
  const canEdit = !isBootstrapping && hasPermission("master.edit");

  const headerActions = React.useMemo(() => {
    if (!canEdit) return null;
    const shortLabel = createButtonLabel.replace(/^\+\s*/, "");
    return (
      <Button
        type="button"
        size="sm"
        variant="saveSubmit"
        className="max-md:px-2.5"
        onClick={() => onCreate?.()}
      >
        <span className="md:hidden">{shortLabel}</span>
        <span className="hidden md:inline">{createButtonLabel}</span>
      </Button>
    );
  }, [canEdit, createButtonLabel, onCreate]);

  if (!canView) {
    return null;
  }

  return (
    <>
      <DashboardChrome title={title} actions={headerActions} />
      <PageContainer className={cn(className)}>
        <ContentArea className="gap-6">
          <EmptyState
            title="Master screen placeholder"
            description="This route is wired into the app shell. Share the field list when you are ready to build the table and forms."
          />
        </ContentArea>
      </PageContainer>
    </>
  );
}
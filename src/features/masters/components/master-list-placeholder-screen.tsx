"use client";

import * as React from "react";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import type { MasterScreenApiBinding } from "@/lib/masters/master-api-routes";
import { cn } from "@/lib/utils";

export type MasterListPlaceholderScreenProps = {
  className?: string;
  /** Shown in the app header chrome (e.g. Items). */
  title: string;
  /** Primary header action label (e.g. "+ New Item"). */
  createButtonLabel: string;
  /** OpenAPI list binding for this screen (from `masterScreenApiForRoute`). */
  apiBinding?: MasterScreenApiBinding;
  /** Header create action when true (no permission gate on placeholder routes). */
  showCreateAction?: boolean;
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
  showCreateAction = false,
  onCreate,
}: MasterListPlaceholderScreenProps) {
  const shortLabel = React.useMemo(() => {
    const trimmed = createButtonLabel.trim();
    const rest = trimmed.replace(/^\+\s*/, "").trim();
    return rest.length > 0 ? `+ ${rest.split(/\s+/)[0]}` : "+";
  }, [createButtonLabel]);

  const headerActions = React.useMemo(() => {
    if (!showCreateAction) return null;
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
  }, [createButtonLabel, onCreate, shortLabel, showCreateAction]);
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
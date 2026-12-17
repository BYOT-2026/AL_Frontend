"use client";

import * as React from "react";

import {
  GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
  GLASS_IAM_DIALOG_FORM_SCROLL_CLASS,
  GLASS_IAM_DIALOG_SHELL_CLASS,
  MODAL_DIALOG_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function glassIamDialogContentClassName(className?: string) {
  return cn(GLASS_IAM_DIALOG_SHELL_CLASS, "min-h-0", className);
}

export function modalDialogContentClassName(className?: string) {
  return cn(MODAL_DIALOG_SHELL_CLASS, "min-h-0", className);
}

export function GlassIamDialogScrollArea({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(GLASS_IAM_DIALOG_FORM_SCROLL_CLASS, className)}>
      {children}
    </div>
  );
}

export function glassIamDialogFooterClassName(className?: string) {
  return cn(GLASS_IAM_DIALOG_FORM_FOOTER_CLASS, className);
}
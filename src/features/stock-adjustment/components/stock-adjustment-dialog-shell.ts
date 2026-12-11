import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

/** Shared near-full-screen shell for create and view adjustment modals. */
export const STOCK_ADJUSTMENT_DIALOG_SHELL_CLASS = cn(
  GLASS_IAM_DIALOG_SHELL_CLASS,
  "flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[calc(100vw-2rem)]"
);
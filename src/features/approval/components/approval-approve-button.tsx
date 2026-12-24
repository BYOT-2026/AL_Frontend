"use client";

import { ChevronDown } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const APPROVE_CONTROL_WIDTH = "w-28";

export type ApprovalApproveButtonProps = {
  disabled?: boolean;
  onApprove: (editPolicy: "once" | "always") => void;
};

export function ApprovalApproveButton({
  disabled = false,
  onApprove,
}: ApprovalApproveButtonProps) {
  return (
    <div className={`flex ${APPROVE_CONTROL_WIDTH}`}>
      <Button
        type="button"
        size="sm"
        disabled={disabled}
        className="flex-1 rounded-r-none"
        onClick={() => onApprove("once")}
      >
        Approve
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              size="sm"
              disabled={disabled}
              className="rounded-l-none px-2"
              aria-label="More approve options"
            />
          }
        >
          <ChevronDown className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className={`${APPROVE_CONTROL_WIDTH} bg-primary! min-w-0 overflow-hidden rounded-[min(var(--radius-md),12px)] p-0 ring-0`}
        >
          <DropdownMenuGroup>
            <DropdownMenuItem
              className={buttonVariants({
                size: "sm",
                className:
                  "focus:bg-primary focus:text-primary-foreground focus-visible:bg-primary/80 w-full cursor-pointer rounded-none border-0",
              })}
              onClick={() => onApprove("always")}
            >
              Approve always
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

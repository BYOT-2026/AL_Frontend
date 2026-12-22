"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type ApprovalApproveButtonProps = {
  disabled?: boolean;
  onApprove: (editPolicy: "once" | "always") => void;
};

export function ApprovalApproveButton({
  disabled = false,
  onApprove,
}: ApprovalApproveButtonProps) {
  return (
    <div className="flex">
      <Button
        type="button"
        size="sm"
        disabled={disabled}
        className="rounded-r-none"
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
        <DropdownMenuContent align="end" className="min-w-max">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => onApprove("always")}>
              Approve all
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

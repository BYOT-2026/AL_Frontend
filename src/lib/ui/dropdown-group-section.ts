import { cn } from "@/lib/utils";

/** Matches footer actions such as "+ New Mock" / "+ New Lead" (`text-primary`). */
const STICKY_GROUP_HEADER_LABEL =
  "surface-portal bg-popover text-primary border-border sticky top-0 z-20 border-b px-3 py-2 text-sm font-bold tracking-tight shadow-sm";

/** Align cmdk group headings with {@link ComboboxLabel} sticky chrome. */
const COMMAND_GROUP_HEADING_BASE = cn(
  "**:[[cmdk-group-heading]]:surface-portal **:[[cmdk-group-heading]]:bg-popover",
  "**:[[cmdk-group-heading]]:text-primary",
  "**:[[cmdk-group-heading]]:border-border **:[[cmdk-group-heading]]:-mx-1",
  "**:[[cmdk-group-heading]]:border-b **:[[cmdk-group-heading]]:px-3",
  "**:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-sm",
  "**:[[cmdk-group-heading]]:font-bold **:[[cmdk-group-heading]]:tracking-tight",
  "**:[[cmdk-group-heading]]:min-h-9",
  "**:[[cmdk-group-heading]]:flex **:[[cmdk-group-heading]]:items-center",
  "[&_[data-slot=command-item]]:relative [&_[data-slot=command-item]]:z-0"
);

const COMMAND_GROUP_HEADING_STICKY_Z = [
  "**:[[cmdk-group-heading]]:z-20",
  "**:[[cmdk-group-heading]]:z-21",
  "**:[[cmdk-group-heading]]:z-22",
] as const;

const COMMAND_GROUP_HEADING_STATIC =
  "**:[[cmdk-group-heading]]:relative **:[[cmdk-group-heading]]:z-0 **:[[cmdk-group-heading]]:shadow-none";

export type DropdownGroupSectionStyleOptions = {
  stickyHeading?: boolean;
};

export function dropdownGroupSectionStyles(
  _label: string,
  index: number,
  options: DropdownGroupSectionStyleOptions = {}
) {
  const stickyHeading = options.stickyHeading !== false;
  const stackIndex = Math.min(
    Math.max(index, 0),
    COMMAND_GROUP_HEADING_STICKY_Z.length - 1
  );

  return {
    labelClassName: STICKY_GROUP_HEADER_LABEL,
    commandGroupClassName: cn(
      COMMAND_GROUP_HEADING_BASE,
      stickyHeading
        ? cn(
            "**:[[cmdk-group-heading]]:sticky **:[[cmdk-group-heading]]:top-0",
            "**:[[cmdk-group-heading]]:shadow-sm",
            COMMAND_GROUP_HEADING_STICKY_Z[stackIndex]
          )
        : COMMAND_GROUP_HEADING_STATIC
    ),
  };
}
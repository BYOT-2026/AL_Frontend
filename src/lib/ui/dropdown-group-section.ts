/** Matches footer actions such as "+ New Mock" / "+ New Lead" (`text-primary`). */
const STICKY_GROUP_HEADER_LABEL =
  "surface-portal text-primary border-border sticky top-0 z-20 -mx-1 border-b px-3 py-2 text-sm font-bold tracking-tight shadow-sm";

const STICKY_COMMAND_GROUP_HEADING =
  "**:[[cmdk-group-heading]]:sticky **:[[cmdk-group-heading]]:top-0 **:[[cmdk-group-heading]]:surface-portal **:[[cmdk-group-heading]]:text-primary **:[[cmdk-group-heading]]:border-border **:[[cmdk-group-heading]]:-mx-1 **:[[cmdk-group-heading]]:border-b **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-sm **:[[cmdk-group-heading]]:font-bold **:[[cmdk-group-heading]]:tracking-tight **:[[cmdk-group-heading]]:shadow-sm **:[[cmdk-group-heading]]:z-20";

export function dropdownGroupSectionStyles(_label: string, _index: number) {
  return {
    labelClassName: STICKY_GROUP_HEADER_LABEL,
    commandGroupClassName: STICKY_COMMAND_GROUP_HEADING,
  };
}
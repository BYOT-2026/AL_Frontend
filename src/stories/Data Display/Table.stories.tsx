import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EMPTY_TABLE_CELL_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const meta = { title: "Data Display/Table", component: Table } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-2xl")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Qty</TableHead>
            <TableHead>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>LED Panel 18W</TableCell>
            <TableCell className="tabular-nums">12</TableCell>
            <TableCell className="tabular-nums">1,250.00</TableCell>
          </TableRow>
          <TableRow data-state="selected">
            <TableCell>COB Spotlight 12W</TableCell>
            <TableCell className="tabular-nums">4</TableCell>
            <TableCell className="tabular-nums">890.00</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-2xl")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Qty</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={2} className={EMPTY_TABLE_CELL_CLASS}>
              No rows to display
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

export const SelectedRow: Story = {
  name: "Selected",
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-2xl")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>LED Panel 18W</TableCell>
            <TableCell>Selected</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Track Light 20W</TableCell>
            <TableCell>Idle</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

export const LongContent: Story = {
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-md")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>
              Commercial track light package with extended warranty and
              installation kit
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

export const Overflow: Story = {
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-sm")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Brand</TableHead>
            <TableHead>Group</TableHead>
            <TableHead>Units</TableHead>
            <TableHead>DLP</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-mono text-xs">
              ARK-TRACK-20W-WW
            </TableCell>
            <TableCell>Commercial Track Light 20W</TableCell>
            <TableCell>Arkah</TableCell>
            <TableCell>Track</TableCell>
            <TableCell>Nos</TableCell>
            <TableCell className="tabular-nums">890.00</TableCell>
          </TableRow>
        </TableBody>
        <TableCaption>
          Horizontal overflow uses the shared table container.
        </TableCaption>
      </Table>
    </div>
  ),
};

export const WithFooter: Story = {
  render: () => (
    <div className={cn(GLASS_TABLE_SHELL_CLASS, "max-w-2xl")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>LED Panel 18W</TableCell>
            <TableCell className="tabular-nums">1,250.00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell className="tabular-nums">1,250.00</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  ),
};

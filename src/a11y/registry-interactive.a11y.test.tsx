/**
 * Accessibility baseline for critical interactive registry components.
 * Open / interactive states are exercised — not only closed defaults.
 * Automated axe passes do not claim full accessibility compliance.
 */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pagination } from "@/components/ui/pagination";
import { SearchableSelect } from "@/components/ui/searchable-select";

afterEach(() => {
  cleanup();
});

describe("Registry interactive a11y baseline", () => {
  it("DatePicker open state", async () => {
    const user = userEvent.setup();
    const { container } = render(<DatePicker date={new Date(2026, 2, 15)} />);
    await user.click(screen.getByRole("button"));
    await screen.findByRole("dialog", { name: "Choose date" });
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Dialog open state", async () => {
    const { container } = render(
      <Dialog defaultOpen>
        <DialogTrigger render={<Button>Open</Button>} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm</DialogTitle>
            <DialogDescription>Accessible dialog sample.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Select open state", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Select defaultValue="crm">
        <SelectTrigger aria-label="Module">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="crm">CRM</SelectItem>
          <SelectItem value="sales">Sales</SelectItem>
        </SelectContent>
      </Select>
    );
    await user.click(screen.getByRole("combobox", { name: "Module" }));
    await screen.findByRole("option", { name: "Sales" });
    expect(await axe(container)).toHaveNoViolations();
  });

  it("SearchableSelect open state", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SearchableSelect
        value=""
        onValueChange={() => {}}
        options={[{ value: "a", label: "Alpha" }]}
        placeholder="Select…"
      />
    );
    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Tabs, Switch, Pagination defaults", async () => {
    const { container } = render(
      <div className="flex flex-col gap-4">
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
        </Tabs>
        <Switch aria-label="Notifications" />
        <Pagination page={2} pageCount={5} onPageChange={() => {}} />
      </div>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

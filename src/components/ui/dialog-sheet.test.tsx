import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "./button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

afterEach(() => {
  cleanup();
});

describe("Dialog", () => {
  it("opens, dismisses with Escape, and restores focus", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger render={<Button>Open dialog</Button>} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm action</DialogTitle>
            <DialogDescription>Sample body</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);
    expect(
      await screen.findByRole("heading", { name: "Confirm action" })
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("heading", { name: "Confirm action" })
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe("Sheet", () => {
  it("opens when controlled with open prop (no trigger)", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open price list</Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Price List</SheetTitle>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Open price list" }));
    expect(
      await screen.findByRole("heading", { name: "Price List" })
    ).toBeInTheDocument();
  });

  it("opens and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger render={<Button>Open sheet</Button>} />
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Sample sheet</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );

    const trigger = screen.getByRole("button", { name: "Open sheet" });
    await user.click(trigger);
    expect(
      await screen.findByRole("heading", { name: "Filters" })
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("heading", { name: "Filters" })
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

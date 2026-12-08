import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

describe("Table", () => {
  it("renders header and cell content", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Panel 18W</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByText("Item")).toBeInTheDocument();
    expect(screen.getByText("Panel 18W")).toBeInTheDocument();
  });
});

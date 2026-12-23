import { describe, expect, it } from "vitest";

import { reflectiveCanvasNeedsRenderer } from "@/components/react-bits/ReflectiveCard";

describe("reflectiveCanvasNeedsRenderer", () => {
  it("skips WebGL when the canvas is hidden", () => {
    const canvas = document.createElement("canvas");
    canvas.style.display = "none";
    document.body.appendChild(canvas);

    expect(reflectiveCanvasNeedsRenderer(canvas)).toBe(false);

    canvas.remove();
  });

  it("starts WebGL when the canvas is displayed", () => {
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    document.body.appendChild(canvas);

    expect(reflectiveCanvasNeedsRenderer(canvas)).toBe(true);

    canvas.remove();
  });
});

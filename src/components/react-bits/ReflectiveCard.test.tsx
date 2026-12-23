import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ReflectiveCard from "@/components/react-bits/ReflectiveCard";

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("ReflectiveCard", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("does not create a WebGL context when the canvas is hidden", () => {
    vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");

    render(
      <div>
        <style>{`.reflective-card__canvas { display: none; }`}</style>
        <ReflectiveCard
          name="Acme Lights"
          role=""
          badge="ENQ-1"
          status="23 Dec 2026"
          idLabel=""
          idValue=""
          videoSrc={undefined}
          onWebcamError={undefined}
          width={288}
          height={120}
          style={{}}
        >
          {null}
        </ReflectiveCard>
      </div>
    );

    expect(getContext).not.toHaveBeenCalled();
  });
});

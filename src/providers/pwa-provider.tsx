"use client";

import { SerwistProvider } from "@serwist/turbopack/react";

const disableSerwist = process.env.NODE_ENV === "development";

export function PwaProvider({ children }: { children: React.ReactNode }) {
  return (
    <SerwistProvider swUrl="/serwist/sw.js" disable={disableSerwist}>
      {children}
    </SerwistProvider>
  );
}
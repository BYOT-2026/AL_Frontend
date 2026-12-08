import * as React from "react";

import { cn } from "@/lib/utils";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        {description ? (
          <p className="text-muted-foreground max-w-3xl text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function TokenRow({
  name,
  value,
  usage,
  source,
  preview,
}: {
  name: string;
  value: string;
  usage: string;
  source: string;
  preview: React.ReactNode;
}) {
  return (
    <div className="border-border/60 grid gap-3 border-b py-3 sm:grid-cols-[7rem_1fr_1.2fr] sm:items-center">
      <div className="flex items-center gap-3">{preview}</div>
      <div className="min-w-0">
        <p className="font-mono text-xs font-medium">{name}</p>
        <p className="text-muted-foreground mt-0.5 font-mono text-[11px] break-all">
          {value}
        </p>
      </div>
      <div className="text-muted-foreground text-xs">
        <p>{usage}</p>
        <p className="mt-1 font-mono text-[10px] opacity-80">V8: {source}</p>
      </div>
    </div>
  );
}

export function Swatch({
  className,
  style,
  label,
}: {
  className?: string;
  style?: React.CSSProperties;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "border-border/60 size-12 shrink-0 rounded-md border shadow-sm",
        className
      )}
      style={style}
      title={label}
      aria-label={label}
    />
  );
}

export function Guideline({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-border/60 bg-muted/40 rounded-lg border px-3 py-2 text-xs">
      {children}
    </div>
  );
}

export function ThemePanel({
  mode,
  children,
}: {
  mode: "light" | "dark";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "border-border/60 overflow-hidden rounded-xl border",
        mode === "dark" ? "dark" : ""
      )}
    >
      <div className="bg-background text-foreground p-4">
        <p className="text-muted-foreground mb-3 font-mono text-[10px] tracking-wide uppercase">
          {mode} preview
        </p>
        {children}
      </div>
    </div>
  );
}

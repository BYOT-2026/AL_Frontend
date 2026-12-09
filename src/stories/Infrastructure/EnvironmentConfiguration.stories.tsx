import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { parsePublicEnv } from "@/config/env";

function EnvironmentDocs() {
  const development = parsePublicEnv({
    NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
    NEXT_PUBLIC_APP_ENV: "development",
    NEXT_PUBLIC_API_BASE_URL: "http://localhost:3001/api",
  });

  let productionError = "valid";
  try {
    parsePublicEnv({
      NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
      NEXT_PUBLIC_APP_ENV: "production",
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:3001/api",
    });
  } catch (error) {
    productionError = error instanceof Error ? error.message : "invalid";
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4 text-sm">
      <div className="space-y-1">
        <h2 className="text-foreground text-lg font-semibold tracking-tight">
          Environment configuration
        </h2>
        <p className="text-muted-foreground">
          Typed public env validation. Production rejects localhost API bases.
          Secrets never use the <code>NEXT_PUBLIC_*</code> prefix.
        </p>
      </div>

      <section className="border-border space-y-2 rounded-lg border p-3">
        <h3 className="font-medium">Development sample</h3>
        <pre className="bg-muted overflow-x-auto rounded px-2 py-1 font-mono text-xs">
          {JSON.stringify(development, null, 2)}
        </pre>
      </section>

      <section className="border-border space-y-2 rounded-lg border p-3">
        <h3 className="font-medium">Production localhost rejection</h3>
        <pre className="bg-muted overflow-x-auto rounded px-2 py-1 font-mono text-xs whitespace-pre-wrap">
          {productionError}
        </pre>
      </section>
    </div>
  );
}

const meta = {
  title: "Infrastructure/Environment Configuration",
  component: EnvironmentDocs,
} satisfies Meta<typeof EnvironmentDocs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/environment configuration/i)
    ).toBeInTheDocument();
    await expect(
      canvas.getByText(/must not point to localhost/i)
    ).toBeInTheDocument();
  },
};

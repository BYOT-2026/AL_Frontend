import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { serializeQueryParams } from "@/lib/api/client";
import {
  categoryFromStatus,
  createApiError,
  normalizeHttpError,
} from "@/lib/api/errors";

/**
 * API integration documentation canvas.
 * Live Fetch behaviour is covered by Vitest with mocked network calls.
 * Stories stay offline — no fetch / MSW — per Storybook project rules.
 */
function ApiIntegrationDocs() {
  const queryExample = serializeQueryParams({
    q: "panel",
    page: 1,
    tags: ["led", "stock"],
    unused: null,
  });

  const validationError = normalizeHttpError({
    status: 422,
    body: {
      message: "Validation failed",
      fieldErrors: { email: ["Already registered"] },
    },
  });

  const authError = createApiError({
    category: categoryFromStatus(401),
    status: 401,
    message: "You need to sign in to continue.",
    retryable: false,
  });

  return (
    <div className="flex max-w-2xl flex-col gap-4 text-sm">
      <div className="space-y-1">
        <h2 className="text-foreground text-lg font-semibold tracking-tight">
          API integration
        </h2>
        <p className="text-muted-foreground">
          Shared Fetch client with typed helpers, AbortSignal timeouts, FormData
          support, and auth hook seams for future JWT transport.
        </p>
      </div>

      <section className="border-border space-y-2 rounded-lg border p-3">
        <h3 className="font-medium">Query serialization</h3>
        <code className="bg-muted block rounded px-2 py-1 font-mono text-xs">
          {queryExample || "(empty)"}
        </code>
      </section>

      <section className="border-border space-y-2 rounded-lg border p-3">
        <h3 className="font-medium">Normalized validation error</h3>
        <pre className="bg-muted overflow-x-auto rounded px-2 py-1 font-mono text-xs">
          {JSON.stringify(validationError.toJSON(), null, 2)}
        </pre>
      </section>

      <section className="border-border space-y-2 rounded-lg border p-3">
        <h3 className="font-medium">Authentication error seam</h3>
        <p className="text-muted-foreground">
          HTTP 401 maps to <code>authentication</code>. The client can invoke
          <code> auth.onUnauthorized</code> without redirecting automatically.
        </p>
        <pre className="bg-muted overflow-x-auto rounded px-2 py-1 font-mono text-xs">
          {JSON.stringify(authError.toJSON(), null, 2)}
        </pre>
      </section>
    </div>
  );
}

const meta = {
  title: "Infrastructure/API Integration",
  component: ApiIntegrationDocs,
} satisfies Meta<typeof ApiIntegrationDocs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/api integration/i)).toBeInTheDocument();
    await expect(canvas.getByText(/q=panel/i)).toBeInTheDocument();
  },
};

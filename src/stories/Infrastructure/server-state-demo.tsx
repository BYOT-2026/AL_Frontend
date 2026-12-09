"use client";

import * as React from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { createApiError } from "@/lib/api/errors";
import { createQueryKey } from "@/lib/query/query-keys";

export type DemoRecord = {
  id: string;
  name: string;
};

type DemoMode = "success" | "empty" | "error" | "slow";

async function wait(ms: number, signal?: AbortSignal) {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => resolve(), ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(
        createApiError({
          category: "cancelled",
          message: "The request was cancelled.",
          retryable: false,
        })
      );
    };
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function fetchDemoRecords(
  mode: DemoMode,
  signal?: AbortSignal
): Promise<DemoRecord[]> {
  await wait(mode === "slow" ? 1200 : 250, signal);

  if (mode === "error") {
    throw createApiError({
      category: "server",
      status: 500,
      message: "Demo query failed",
      retryable: true,
    });
  }

  if (mode === "empty") return [];

  return [
    { id: "1", name: "Sample record A" },
    { id: "2", name: "Sample record B" },
  ];
}

export function ServerStateDemo({ mode = "success" }: { mode?: DemoMode }) {
  const queryKey = createQueryKey("demo", "records", { mode }) as QueryKey;
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchDemoRecords(mode, signal),
  });

  const mutation = useMutation({
    mutationFn: async () => {
      await wait(600);
      return { id: "3", name: "Sample record C" } satisfies DemoRecord;
    },
    onSuccess: (record) => {
      queryClient.setQueryData<DemoRecord[]>(queryKey, (current) => [
        ...(current ?? []),
        record,
      ]);
    },
  });

  if (query.isPending) {
    return <LoadingState label="Loading demo records…" />;
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Query failed"
        description={
          query.error instanceof Error
            ? query.error.message
            : "Unexpected query error"
        }
      >
        <Button type="button" variant="outline" onClick={() => query.refetch()}>
          Retry
        </Button>
      </ErrorState>
    );
  }

  const records = query.data ?? [];

  if (records.length === 0) {
    return (
      <EmptyState
        title="No demo records"
        description="The mocked query returned an empty collection."
      />
    );
  }

  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-foreground text-sm font-semibold">Demo records</h2>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            {query.isFetching ? "Refreshing…" : "Refetch"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Saving…" : "Add record"}
          </Button>
        </div>
      </div>
      <ul className="border-border divide-y rounded-lg border text-sm">
        {records.map((record) => (
          <li key={record.id} className="px-3 py-2">
            {record.name}
          </li>
        ))}
      </ul>
      {mutation.isError ? (
        <p role="alert" className="text-destructive text-sm">
          Mutation failed
        </p>
      ) : null}
    </div>
  );
}

export function CancellationDemo() {
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "cancelled" | "done"
  >("idle");
  const controllerRef = React.useRef<AbortController | null>(null);

  const start = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus("loading");
    try {
      await fetchDemoRecords("slow", controller.signal);
      if (!controller.signal.aborted) setStatus("done");
    } catch {
      if (controller.signal.aborted) setStatus("cancelled");
    }
  };

  return (
    <div className="flex max-w-md flex-col gap-3">
      <p className="text-muted-foreground text-sm">
        Demonstrates AbortSignal cancellation without treating it as a normal
        failure toast.
      </p>
      <div className="flex gap-2">
        <Button type="button" onClick={start}>
          Start slow request
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => controllerRef.current?.abort()}
        >
          Cancel
        </Button>
      </div>
      <p role="status" className="text-sm">
        Status: {status}
      </p>
    </div>
  );
}

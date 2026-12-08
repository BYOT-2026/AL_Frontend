import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-foreground text-2xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="text-muted-foreground text-sm">
        The page you requested does not exist in this foundation build.
      </p>
      <Link
        href="/"
        className="border-border bg-background text-foreground inline-flex h-8 w-fit items-center justify-center rounded-lg border px-2.5 text-sm font-medium"
      >
        Back to foundation home
      </Link>
    </main>
  );
}

/**
 * Apply light/dark on `<html>` with a smooth View Transition when supported.
 * Falls back to an instant class toggle when reduced-motion is preferred.
 */
export function applyDocumentTheme(
  next: "light" | "dark",
  setTheme: (theme: string) => void
): void {
  const root = document.documentElement;

  const apply = () => {
    setTheme(next);
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
  };

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    !reduceMotion &&
    typeof document.startViewTransition === "function"
  ) {
    document.startViewTransition(apply);
    return;
  }

  apply();
}

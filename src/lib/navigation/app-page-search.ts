import {
  formatAppPagePath,
  type AppPageRegistryEntry,
} from "@/lib/navigation/app-page-registry";

export type ScoredAppPage = {
  page: AppPageRegistryEntry;
  score: number;
};

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Text blob used for matching — label, module, path segments, aliases. */
export function appPageSearchHaystack(page: AppPageRegistryEntry): string {
  const pathWords = page.href
    .replace(/^\//, "")
    .split(/[/-]+/)
    .filter(Boolean)
    .join(" ");
  const idWords = page.id.replace(/-/g, " ");
  return [
    formatAppPagePath(page),
    page.label,
    page.group,
    idWords,
    pathWords,
    ...(page.keywords ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isSubsequence(needle: string, haystack: string): boolean {
  if (needle.length === 0) return true;
  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) {
      index += 1;
      if (index === needle.length) return true;
    }
  }
  return false;
}

function acronymForWords(words: string[]): string {
  return words.map((word) => word[0] ?? "").join("");
}

function scoreToken(haystack: string, labelLower: string, token: string): number {
  if (!token) return 0;

  if (labelLower === token) return 100;
  if (labelLower.startsWith(token)) return 80;

  const wordBoundary = new RegExp(`\\b${escapeRegExp(token)}`);
  if (wordBoundary.test(haystack)) return 50;
  if (haystack.includes(token)) return 35;

  const words = haystack.split(/\s+/).filter(Boolean);
  const acronym = acronymForWords(words);
  if (acronym.startsWith(token)) return 45;
  if (isSubsequence(token, acronym)) return 30;

  const compact = haystack.replace(/\s+/g, "");
  if (isSubsequence(token, compact)) return 20;

  return 0;
}

/**
 * Rank pages for the command palette. Empty query returns all pages (score 0).
 * Multi-word queries require every token to match somewhere (AND).
 */
export function searchAppPages(
  pages: readonly AppPageRegistryEntry[],
  query: string
): ScoredAppPage[] {
  const normalized = normalizeQuery(query);
  if (!normalized) {
    return pages.map((page) => ({ page, score: 0 }));
  }

  const tokens = normalized.split(" ").filter(Boolean);
  const scored: ScoredAppPage[] = [];

  for (const page of pages) {
    const haystack = appPageSearchHaystack(page);
    const labelLower = page.label.toLowerCase();

    let total = 0;
    let allMatch = true;
    for (const token of tokens) {
      const tokenScore = scoreToken(haystack, labelLower, token);
      if (tokenScore === 0) {
        allMatch = false;
        break;
      }
      total += tokenScore;
    }

    if (allMatch) {
      scored.push({ page, score: total });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.page.label.localeCompare(b.page.label);
  });

  return scored;
}

export const APP_SEARCH_RECENT_STORAGE_KEY = "lumitrack.app-search.recent-v1";
export const APP_SEARCH_RECENT_LIMIT = 5;

export function readRecentPageHrefs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(APP_SEARCH_RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is string => typeof entry === "string");
  } catch {
    return [];
  }
}

export function rememberRecentPageHref(href: string): void {
  if (typeof window === "undefined" || !href.trim()) return;
  const trimmed = href.trim();
  const next = [
    trimmed,
    ...readRecentPageHrefs().filter((entry) => entry !== trimmed),
  ].slice(0, APP_SEARCH_RECENT_LIMIT);
  try {
    window.localStorage.setItem(APP_SEARCH_RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Quota or private mode — skip persistence.
  }
}

export function resolveRecentPages(
  pages: readonly AppPageRegistryEntry[],
  recentHrefs: readonly string[]
): AppPageRegistryEntry[] {
  const byHref = new Map(pages.map((page) => [page.href, page]));
  const resolved: AppPageRegistryEntry[] = [];
  for (const href of recentHrefs) {
    const page = byHref.get(href);
    if (page) resolved.push(page);
  }
  return resolved;
}
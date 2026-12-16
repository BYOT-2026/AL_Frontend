const ACTIVITY_TIMELINE_ITEM_ID_PREFIX = "activity-timeline-item-";

export const PAGE_SCROLL_ROOT_SELECTOR = "[data-page-scroll]";

export function activityTimelineItemElementId(activityId: string): string {
  return `${ACTIVITY_TIMELINE_ITEM_ID_PREFIX}${activityId.trim()}`;
}

export function activityTimelineBubbleElementId(activityId: string): string {
  return `${activityTimelineItemElementId(activityId)}-bubble`;
}

function findOverflowScrollParent(element: HTMLElement): HTMLElement {
  let node: HTMLElement | null = element.parentElement;
  while (node) {
    const { overflowY } = window.getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
      return node;
    }
    node = node.parentElement;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

export function scrollActivityTimelineBubbleToViewportCenter(
  activityId: string,
  options?: { behavior?: ScrollBehavior }
): boolean {
  const element = document.getElementById(
    activityTimelineBubbleElementId(activityId)
  );
  if (!element) {
    return false;
  }

  const behavior = options?.behavior ?? "smooth";
  const scrollRoot =
    element.closest<HTMLElement>(PAGE_SCROLL_ROOT_SELECTOR) ??
    findOverflowScrollParent(element);

  const elementRect = element.getBoundingClientRect();

  if (
    scrollRoot === document.documentElement ||
    scrollRoot === document.body
  ) {
    const top =
      window.scrollY +
      elementRect.top +
      elementRect.height / 2 -
      window.innerHeight / 2;
    window.scrollTo({ top: Math.max(0, top), behavior });
    return true;
  }

  const rootRect = scrollRoot.getBoundingClientRect();
  const elementCenterY = elementRect.top + elementRect.height / 2;
  const rootCenterY = rootRect.top + rootRect.height / 2;
  const delta = elementCenterY - rootCenterY;
  const maxScroll = Math.max(0, scrollRoot.scrollHeight - scrollRoot.clientHeight);
  const nextTop = Math.min(maxScroll, Math.max(0, scrollRoot.scrollTop + delta));

  scrollRoot.scrollTo({ top: nextTop, behavior });
  return true;
}
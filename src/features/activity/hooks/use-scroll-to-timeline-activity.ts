"use client";

import * as React from "react";

import { scrollActivityTimelineBubbleToViewportCenter } from "@/features/activity/model/activity-timeline-dom";

const FOCUS_CLEAR_MS = 2_500;
const SCROLL_RETRY_MS = 48;
const SCROLL_MAX_ATTEMPTS = 40;
/** Let smooth scroll settle before the wiggle so both are visible. */
const WIGGLE_AFTER_SCROLL_MS = 280;
const SCROLL_SNAP_MS = 520;

export function useScrollToTimelineActivity({
  activityId,
  activityIdsInTimeline,
  isTimelineReady,
  onConsumed,
}: {
  activityId: string | null | undefined;
  activityIdsInTimeline: readonly string[];
  isTimelineReady: boolean;
  onConsumed?: () => void;
}) {
  const [focusedActivityId, setFocusedActivityId] = React.useState<
    string | null
  >(null);
  const handledTargetRef = React.useRef<string | null>(null);
  const onConsumedRef = React.useRef(onConsumed);
  onConsumedRef.current = onConsumed;

  React.useEffect(() => {
    const target = activityId?.trim() ?? "";
    if (!target) {
      handledTargetRef.current = null;
      setFocusedActivityId(null);
      return;
    }
    if (handledTargetRef.current !== target) {
      handledTargetRef.current = null;
    }
  }, [activityId]);

  React.useEffect(() => {
    const target = activityId?.trim() ?? "";
    if (!target || !isTimelineReady) {
      return;
    }
    if (handledTargetRef.current === target) {
      return;
    }
    if (!activityIdsInTimeline.includes(target)) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let retryTimer: number | undefined;
    let wiggleTimer: number | undefined;
    let scrollSnapTimer: number | undefined;
    let clearHighlightTimer: number | undefined;

    const beginFocus = () => {
      if (cancelled || handledTargetRef.current === target) {
        return;
      }
      handledTargetRef.current = target;
      setFocusedActivityId(target);

      clearHighlightTimer = window.setTimeout(() => {
        setFocusedActivityId(null);
        onConsumedRef.current?.();
      }, FOCUS_CLEAR_MS);
    };

    const tryScroll = () => {
      if (cancelled || handledTargetRef.current === target) {
        return;
      }
      if (scrollActivityTimelineBubbleToViewportCenter(target)) {
        scrollSnapTimer = window.setTimeout(() => {
          if (!cancelled) {
            scrollActivityTimelineBubbleToViewportCenter(target, {
              behavior: "instant",
            });
          }
        }, SCROLL_SNAP_MS);
        wiggleTimer = window.setTimeout(() => {
          if (!cancelled) {
            beginFocus();
          }
        }, WIGGLE_AFTER_SCROLL_MS);
        return;
      }
      attempts += 1;
      if (attempts < SCROLL_MAX_ATTEMPTS) {
        retryTimer = window.setTimeout(tryScroll, SCROLL_RETRY_MS);
        return;
      }
      beginFocus();
    };

    requestAnimationFrame(() => {
      if (!cancelled) {
        tryScroll();
      }
    });

    return () => {
      cancelled = true;
      if (retryTimer != null) {
        window.clearTimeout(retryTimer);
      }
      if (wiggleTimer != null) {
        window.clearTimeout(wiggleTimer);
      }
      if (scrollSnapTimer != null) {
        window.clearTimeout(scrollSnapTimer);
      }
      if (clearHighlightTimer != null) {
        window.clearTimeout(clearHighlightTimer);
      }
    };
  }, [activityId, activityIdsInTimeline, isTimelineReady]);

  return focusedActivityId;
}
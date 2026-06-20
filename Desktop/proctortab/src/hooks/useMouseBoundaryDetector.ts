import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";

export type CursorPosition = { x: number; y: number };

interface Props {
  enabled: boolean;
  /** Called once per "exit" event, after edge-filter + cooldown pass. */
  onBoundaryExit: (cursor: CursorPosition) => void;
  /**
   * Shared cooldown reference to avoid stacking penalties from multiple detectors at once.
   * (e.g., tab switch + mouse exit occurring nearly simultaneously)
   */
  sharedLastViolationTimeRef?: MutableRefObject<number>;
  /** Cooldown before another deduction can happen again. Default 8000ms (within 5–10s). */
  cooldownMs?: number;
  /**
   * Distance from the viewport edge to trigger a violation (in pixels).
   * Default 0 means the mouse must reach the exact border.
   */
  edgeThresholdPx?: number;
}

/**
 * Detects when the user's cursor reaches or exits the visible browser viewport border.
 *
 * Implementation notes:
 * - Tracks mouse position continuously via `mousemove`.
 * - Triggers violation when mouse reaches the viewport edge (within edgeThresholdPx).
 * - Prevents repeated deductions while the cursor remains at the edge.
 * - Applies a cooldown (5–10s requirement) before allowing another trigger.
 * - Works in both full screen and non-full screen modes.
 */
export function useMouseBoundaryDetector({
  enabled,
  onBoundaryExit,
  sharedLastViolationTimeRef,
  cooldownMs = 8000,
  edgeThresholdPx = 0,
}: Props) {
  const onBoundaryExitRef = useRef(onBoundaryExit);
  const lastDetectionTimeRef = useRef(0);
  const lastMovePosRef = useRef<CursorPosition>({ x: 0, y: 0 });
  const isAtEdgeRef = useRef(false);

  useEffect(() => {
    onBoundaryExitRef.current = onBoundaryExit;
  }, [onBoundaryExit]);

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      lastMovePosRef.current = { x, y };

      const width = window.innerWidth;
      const height = window.innerHeight;

      // Check if mouse is at or beyond the viewport edge
      const atEdge = 
        x <= edgeThresholdPx || 
        x >= width - edgeThresholdPx || 
        y <= edgeThresholdPx || 
        y >= height - edgeThresholdPx;

      // If mouse was at edge and now moved away, reset the flag
      if (!atEdge && isAtEdgeRef.current) {
        isAtEdgeRef.current = false;
        return;
      }

      // If mouse is at edge and wasn't already detected as at edge, trigger violation
      if (atEdge && !isAtEdgeRef.current) {
        const now = Date.now();
        const lastShared = sharedLastViolationTimeRef?.current ?? 0;
        const lastTime = Math.max(lastDetectionTimeRef.current, lastShared);

        if (now - lastTime >= cooldownMs) {
          lastDetectionTimeRef.current = now;
          if (sharedLastViolationTimeRef) sharedLastViolationTimeRef.current = now;
          isAtEdgeRef.current = true;
          onBoundaryExitRef.current({ x, y });
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [enabled, cooldownMs, edgeThresholdPx, sharedLastViolationTimeRef]);
}

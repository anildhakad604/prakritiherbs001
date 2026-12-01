"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "ks_timer_end";

/**
 * Rolling "sale ends in" countdown persisted in localStorage.
 * When it reaches zero it restarts for another `hours`.
 *
 * Renders a fixed placeholder on the server and first client paint
 * (to avoid a hydration mismatch), then switches to the live value.
 */
export function useCountdown(hours = 24) {
  const endRef = useRef(0);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const now = Date.now();
    let stored = 0;
    try {
      stored = Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      stored = 0;
    }
    const end = stored > now ? stored : now + hours * 3600 * 1000;
    if (end !== stored) {
      try { localStorage.setItem(STORAGE_KEY, String(end)); } catch {}
    }
    endRef.current = end;
    setRemaining(Math.max(0, end - Date.now()));

    const id = setInterval(() => {
      const left = endRef.current - Date.now();
      if (left > 0) {
        setRemaining(left);
        return;
      }
      const next = Date.now() + hours * 3600 * 1000;
      endRef.current = next;
      try { localStorage.setItem(STORAGE_KEY, String(next)); } catch {}
      setRemaining(next - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [hours]);

  const ms = remaining ?? hours * 3600 * 1000 - 1000;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return {
    h: pad(Math.floor(ms / 3_600_000)),
    m: pad(Math.floor((ms % 3_600_000) / 60_000)),
    s: pad(Math.floor((ms % 60_000) / 1000)),
  };
}

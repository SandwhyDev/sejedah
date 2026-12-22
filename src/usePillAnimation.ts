import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";

type PillAnimState = "hidden" | "enter" | "exit";

/**
 * Reliable entrance/exit animation hook for reused Tauri notification windows.
 * Parks the card at -110% while hidden and slides down smoothly on every show.
 */
export function usePillAnimation() {
  const [animState, setAnimState] = useState<PillAnimState>("hidden");
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const triggerEnter = () => {
    clearTimers();
    setAnimState("hidden");
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setAnimState("enter");
      });
    });
  };

  useEffect(() => {
    // Initial mount entrance (slight delay so the native window is mapped on screen)
    timerRef.current = window.setTimeout(triggerEnter, 30);

    const unlistenEnter = listen("hayya-pill-enter", () => {
      triggerEnter();
    });
    const unlistenReset = listen("hayya-pill-reset", () => {
      clearTimers();
      setAnimState("hidden");
    });

    return () => {
      clearTimers();
      unlistenEnter.then((fn) => fn());
      unlistenReset.then((fn) => fn());
    };
  }, []);

  const dismissWithAnim = (onDone: () => void) => {
    clearTimers();
    setAnimState("exit");
    timerRef.current = window.setTimeout(() => {
      setAnimState("hidden");
      onDone();
    }, 230);
  };

  return {
    animClass: `pill-${animState}`,
    dismissWithAnim,
  };
}

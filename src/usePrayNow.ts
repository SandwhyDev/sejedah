import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { AppearanceMode, StateSnapshot } from "./types";

export function applyAppearance(mode: AppearanceMode | undefined) {
  const m = mode ?? "system";
  if (m === "dark") {
    document.documentElement.setAttribute("data-appearance", "dark");
    return;
  }
  if (m === "light") {
    document.documentElement.setAttribute("data-appearance", "light");
    return;
  }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-appearance", prefersDark ? "dark" : "light");
}

export function usePrayNowState() {
  const [state, setState] = useState<StateSnapshot | null>(null);

  useEffect(() => {
    let mounted = true;
    invoke<StateSnapshot>("get_state")
      .then((snap) => {
        if (mounted) setState(snap);
      })
      .catch(console.error);

    const unlistenPromise = listen<StateSnapshot>("hayya-state", (event) => {
      if (mounted) setState(event.payload);
    });

    return () => {
      mounted = false;
      unlistenPromise.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    const theme = state?.settings.theme ?? "ocean";
    document.documentElement.setAttribute("data-theme", theme);
  }, [state?.settings.theme]);

  useEffect(() => {
    const mode = state?.settings.appearance ?? "system";
    applyAppearance(mode);
    if (mode !== "system" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyAppearance("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [state?.settings.appearance]);

  return [state, setState] as const;
}

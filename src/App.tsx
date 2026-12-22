import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import HomeView from "./views/HomeView";
import TrayPopup from "./views/TrayPopup";
import OnboardingView from "./views/OnboardingView";
import SettingsView from "./views/SettingsView";
import CountdownPill from "./views/CountdownPill";
import LockScreen from "./views/LockScreen";
import WelcomePill from "./views/WelcomePill";
import FastingPill from "./views/FastingPill";

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [path] = raw.split("?");
  return path || "tray";
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let winVisible = true;
    const syncPaused = () => {
      document.body.classList.toggle("sejedah-paused", document.hidden || !winVisible);
    };
    const onVis = () => syncPaused();
    document.addEventListener("visibilitychange", onVis);
    syncPaused();

    let active = true;
    const unlistenPromise = getCurrentWindow().listen<boolean>("sejedah-win-visible", (ev) => {
      if (active) {
        winVisible = Boolean(ev.payload);
        syncPaused();
      }
    });
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVis);
      unlistenPromise.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    if (getCurrentWindow().label !== "home") return;
    let active = true;
    const unlistenPromise = listen<string>("hayya-navigate", (ev) => {
      const target = ev.payload;
      if (target && active) {
        window.location.hash = `#/${target}`;
        setRoute(target);
      }
    });
    return () => {
      active = false;
      unlistenPromise.then((fn) => fn());
    };
  }, []);

  switch (route) {
    case "home":
      return <HomeView />;
    case "onboarding":
      return <OnboardingView />;
    case "settings":
      return <SettingsView />;
    case "countdown":
      return <CountdownPill />;
    case "lock":
      return <LockScreen />;
    case "welcome":
      return <WelcomePill />;
    case "fasting":
      return <FastingPill />;
    case "tray":
    default:
      return <TrayPopup />;
  }
}

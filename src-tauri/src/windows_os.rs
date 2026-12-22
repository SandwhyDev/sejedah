#[cfg(target_os = "windows")]
mod imp {
    use std::thread;
    use winreg::enums::*;
    use winreg::RegKey;

    const RUN_KEY_PATH: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
    const APP_REG_NAME: &str = "Sejedah";
    const LEGACY_REG_NAMES: [&str; 2] = ["Hayya", "PrayNow"];

    /// Pause any currently playing Windows media sessions via SMTC on a background thread.
    pub fn pause_system_media() {
        thread::spawn(|| {
            let _ = pause_system_media_inner();
        });
    }

    fn pause_system_media_inner() -> windows::core::Result<()> {
        use windows::Media::Control::{
            GlobalSystemMediaTransportControlsSessionManager,
            GlobalSystemMediaTransportControlsSessionPlaybackStatus,
        };

        let manager = GlobalSystemMediaTransportControlsSessionManager::RequestAsync()?.get()?;

        if let Ok(sessions) = manager.GetSessions() {
            let count = sessions.Size().unwrap_or(0);
            for i in 0..count {
                if let Ok(session) = sessions.GetAt(i) {
                    let is_playing = session
                        .GetPlaybackInfo()
                        .and_then(|info| info.PlaybackStatus())
                        .map(|s| s == GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing)
                        .unwrap_or(false);
                    if is_playing {
                        if let Ok(op) = session.TryPauseAsync() {
                            let _ = op.get();
                        }
                    }
                }
            }
        } else if let Ok(session) = manager.GetCurrentSession() {
            if let Ok(op) = session.TryPauseAsync() {
                let _ = op.get();
            }
        }

        Ok(())
    }

    /// Checks Windows microphone consent store registry to see if any app is actively using the mic.
    pub fn detect_active_call() -> Option<String> {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let base_paths = [
            r"SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone",
            r"SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone\NonPackaged",
        ];

        for path in base_paths {
            let Ok(key) = hkcu.open_subkey(path) else {
                continue;
            };
            for name_res in key.enum_keys() {
                let Ok(name) = name_res else { continue };
                if name.eq_ignore_ascii_case("NonPackaged") {
                    continue;
                }
                let lower = name.to_lowercase();
                if lower.contains("sejedah") || lower.contains("hayya") || lower.contains("praynow") {
                    continue;
                }
                let Ok(sub) = key.open_subkey(&name) else {
                    continue;
                };
                let start: u64 = sub.get_value("LastUsedTimeStart").unwrap_or(0);
                let stop: u64 = sub.get_value("LastUsedTimeStop").unwrap_or(0);
                if start > 0 && stop == 0 {
                    return Some(friendly_app_name(&name));
                }
            }
        }
        None
    }

    fn friendly_app_name(raw: &str) -> String {
        let lower = raw.to_lowercase();
        if lower.contains("zoom") {
            "Zoom".into()
        } else if lower.contains("teams") {
            "Microsoft Teams".into()
        } else if lower.contains("discord") {
            "Discord".into()
        } else if lower.contains("whatsapp") {
            "WhatsApp".into()
        } else if lower.contains("slack") {
            "Slack".into()
        } else if lower.contains("chrome")
            || lower.contains("msedge")
            || lower.contains("firefox")
            || lower.contains("brave")
        {
            "Browser Call".into()
        } else if lower.contains("skype") {
            "Skype".into()
        } else if lower.contains("webex") {
            "Webex".into()
        } else {
            raw.rsplit('#')
                .next()
                .unwrap_or(raw)
                .trim_end_matches(".exe")
                .to_string()
        }
    }

    pub fn set_launch_at_login(enabled: bool) {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let Ok((key, _)) = hkcu.create_subkey(RUN_KEY_PATH) else {
            return;
        };
        if enabled {
            for legacy in LEGACY_REG_NAMES {
                let _ = key.delete_value(legacy);
            }
            if let Ok(exe) = std::env::current_exe() {
                let cmd = format!("\"{}\" --autostart", exe.to_string_lossy());
                let _ = key.set_value(APP_REG_NAME, &cmd);
            }
        } else {
            let _ = key.delete_value(APP_REG_NAME);
            for legacy in LEGACY_REG_NAMES {
                let _ = key.delete_value(legacy);
            }
        }
    }

    pub fn is_launch_at_login() -> bool {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let Ok(key) = hkcu.open_subkey(RUN_KEY_PATH) else {
            return false;
        };
        key.get_value::<String, _>(APP_REG_NAME).is_ok()
    }
}

#[cfg(target_os = "macos")]
mod imp {
    use std::fs;
    use std::path::PathBuf;
    use std::process::Command;
    use std::thread;

    const PLIST_LABEL: &str = "com.sejedah.desktop";

    fn launch_agent_path() -> Option<PathBuf> {
        let home = std::env::var_os("HOME")?;
        Some(
            PathBuf::from(home)
                .join("Library")
                .join("LaunchAgents")
                .join(format!("{PLIST_LABEL}.plist")),
        )
    }

    /// Pause Spotify or Apple Music if running via AppleScript.
    pub fn pause_system_media() {
        thread::spawn(|| {
            let script = r#"
if application "Spotify" is running then
  tell application "Spotify"
    if player state is playing then pause
  end tell
end if
if application "Music" is running then
  tell application "Music"
    if player state is playing then pause
  end tell
end if
"#;
            let _ = Command::new("osascript").arg("-e").arg(script).status();
        });
    }

    /// Best-effort active call detection on macOS via `pmset -g assertions`.
    pub fn detect_active_call() -> Option<String> {
        let out = Command::new("pmset").args(["-g", "assertions"]).output().ok()?;
        let text = String::from_utf8_lossy(&out.stdout).to_lowercase();
        let active_audio = text.contains("coreaudio") || text.contains("audiopower") || text.contains("preventuserdisplaysleep");
        if !active_audio {
            return None;
        }
        if text.contains("zoom.us") || text.contains("cpthost") {
            Some("Zoom".into())
        } else if text.contains("microsoft teams") || text.contains("msteams") {
            Some("Microsoft Teams".into())
        } else if text.contains("discord") {
            Some("Discord".into())
        } else if text.contains("facetime") || text.contains("avconferenced") {
            Some("FaceTime".into())
        } else if text.contains("webex") {
            Some("Webex".into())
        } else if text.contains("whatsapp") {
            Some("WhatsApp".into())
        } else {
            None
        }
    }

    pub fn set_launch_at_login(enabled: bool) {
        let Some(plist_path) = launch_agent_path() else {
            return;
        };
        if enabled {
            let Ok(exe) = std::env::current_exe() else {
                return;
            };
            if let Some(parent) = plist_path.parent() {
                let _ = fs::create_dir_all(parent);
            }
            let exe_str = exe.to_string_lossy();
            let plist = format!(
                r#"<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>{PLIST_LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>{exe_str}</string>
    <string>--autostart</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
</dict>
</plist>
"#
            );
            let _ = fs::write(plist_path, plist);
        } else {
            let _ = fs::remove_file(plist_path);
        }
    }

    pub fn is_launch_at_login() -> bool {
        launch_agent_path().is_some_and(|p| p.exists())
    }
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
mod imp {
    pub fn pause_system_media() {}
    pub fn detect_active_call() -> Option<String> {
        None
    }
    pub fn set_launch_at_login(_enabled: bool) {}
    pub fn is_launch_at_login() -> bool {
        false
    }
}

pub use imp::{detect_active_call, is_launch_at_login, pause_system_media, set_launch_at_login};

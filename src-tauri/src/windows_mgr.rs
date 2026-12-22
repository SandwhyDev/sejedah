use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::thread;
use tauri::{
    AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, PhysicalSize, Position, Size,
    WebviewUrl, WebviewWindowBuilder,
};

/// Prevents concurrent threads from racing to create/show/hide WebView2 windows.
static WIN_OPS_LOCK: Mutex<()> = Mutex::new(());
static WELCOME_WANTED: AtomicBool = AtomicBool::new(false);
static COUNTDOWN_WANTED: AtomicBool = AtomicBool::new(false);
static LOCK_WANTED: AtomicBool = AtomicBool::new(false);
static FASTING_WANTED: AtomicBool = AtomicBool::new(false);

fn primary_monitor_geometry(app: &AppHandle) -> (i32, i32, u32, u32, f64) {
    if let Ok(Some(mon)) = app.primary_monitor() {
        let pos = mon.position();
        let size = mon.size();
        let scale = mon.scale_factor();
        return (pos.x, pos.y, size.width, size.height, scale);
    }
    (0, 0, 1920, 1080, 1.0)
}

fn open_main_window(app: &AppHandle, route: &'static str) {
    hide_tray_popup(app);
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if let Some(win) = app.get_webview_window("home") {
            let _ = win.emit("hayya-navigate", route);
            let _ = win.emit("sejedah-win-visible", true);
            let _ = win.show();
            let _ = win.unminimize();
            let _ = win.set_focus();
            app.state::<crate::scheduler::SharedAppState>().emit_state(&app);
            return;
        }
        let url = format!("index.html#/{route}");
        if let Ok(win) = WebviewWindowBuilder::new(&app, "home", WebviewUrl::App(url.into()))
            .title("Sejedah")
            .inner_size(840.0, 620.0)
            .decorations(false)
            .shadow(true)
            .resizable(false)
            .maximizable(false)
            .center()
            .visible(true)
            .build()
        {
            let _ = win.set_focus();
        }
    });
}

pub fn open_home(app: &AppHandle) {
    open_main_window(app, "home");
}

pub fn toggle_tray_popup(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if let Some(win) = app.get_webview_window("tray") {
            if win.is_visible().unwrap_or(false) {
                let _ = win.emit("sejedah-win-visible", false);
                let _ = win.hide();
                return;
            }
            position_tray_popup(&win, &app);
            let _ = win.emit("sejedah-win-visible", true);
            let _ = win.show();
            let _ = win.set_always_on_top(true);
            let _ = win.set_focus();
            app.state::<crate::scheduler::SharedAppState>().emit_state(&app);
            return;
        }

        if let Ok(win) = WebviewWindowBuilder::new(&app, "tray", WebviewUrl::App("index.html#/tray".into()))
            .title("Sejedah")
            .inner_size(356.0, 520.0)
            .decorations(false)
            .transparent(true)
            .shadow(false)
            .resizable(false)
            .skip_taskbar(true)
            .always_on_top(true)
            .visible(false)
            .build()
        {
            position_tray_popup(&win, &app);
            let _ = win.show();
            let _ = win.set_focus();
        }
    });
}

fn position_tray_popup(win: &tauri::WebviewWindow, app: &AppHandle) {
    let (mx, my, mw, mh, scale) = primary_monitor_geometry(app);
    let win_w = (356.0 * scale) as i32;
    let margin = (14.0 * scale) as i32;
    let x = mx + mw as i32 - win_w - margin;
    #[cfg(target_os = "macos")]
    let y = {
        let _ = mh;
        my + (34.0 * scale) as i32
    };
    #[cfg(not(target_os = "macos"))]
    let y = {
        let win_h = (520.0 * scale) as i32;
        let taskbar = (52.0 * scale) as i32;
        my + mh as i32 - win_h - taskbar
    };
    let _ = win.set_position(Position::Physical(PhysicalPosition::new(x, y)));
    let _ = win.set_size(Size::Logical(LogicalSize::new(356.0, 520.0)));
}

pub fn hide_tray_popup(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("tray") {
        let _ = win.emit("sejedah-win-visible", false);
        let _ = win.hide();
    }
}

pub fn open_onboarding(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if let Some(win) = app.get_webview_window("onboarding") {
            let _ = win.show();
            let _ = win.unminimize();
            let _ = win.set_focus();
            return;
        }
        if let Ok(win) = WebviewWindowBuilder::new(&app, "onboarding", WebviewUrl::App("index.html#/onboarding".into()))
            .title("Welcome to Sejedah")
            .inner_size(700.0, 560.0)
            .decorations(false)
            .shadow(true)
            .resizable(false)
            .maximizable(false)
            .center()
            .visible(true)
            .build()
        {
            let _ = win.set_focus();
        }
    });
}

pub fn close_onboarding(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("onboarding") {
        let _ = win.destroy();
    }
}

pub fn open_settings(app: &AppHandle) {
    open_main_window(app, "settings");
}

fn position_top_pill(win: &tauri::WebviewWindow, app: &AppHandle, logical_w: f64, logical_h: f64) {
    let (mx, my, mw, _, scale) = primary_monitor_geometry(app);
    let pw = (logical_w * scale) as i32;
    let x = mx + (mw as i32 - pw) / 2;
    #[cfg(target_os = "macos")]
    let y = my + (28.0 * scale) as i32;
    #[cfg(not(target_os = "macos"))]
    let y = my;
    let _ = win.set_size(Size::Logical(LogicalSize::new(logical_w, logical_h)));
    let _ = win.set_position(Position::Physical(PhysicalPosition::new(x, y)));
}

pub fn show_countdown_pill(app: &AppHandle) {
    COUNTDOWN_WANTED.store(true, Ordering::SeqCst);
    hide_welcome_pill(app);
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !COUNTDOWN_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("countdown") {
                let _ = win.hide();
            }
            return;
        }
        let win = if let Some(existing) = app.get_webview_window("countdown") {
            existing
        } else {
            let Ok(created) = WebviewWindowBuilder::new(&app, "countdown", WebviewUrl::App("index.html#/countdown".into()))
                .title("Sejedah Countdown")
                .inner_size(480.0, 102.0)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .resizable(false)
                .skip_taskbar(true)
                .always_on_top(true)
                .focused(false)
                .visible(false)
                .build()
            else {
                return;
            };
            created
        };

        if !COUNTDOWN_WANTED.load(Ordering::SeqCst) {
            let _ = win.hide();
            return;
        }
        position_top_pill(&win, &app, 480.0, 102.0);
        let _ = win.show();
        let _ = win.set_always_on_top(true);
        let _ = win.emit("hayya-pill-enter", ());
    });
}

pub fn hide_countdown_pill(app: &AppHandle) {
    COUNTDOWN_WANTED.store(false, Ordering::SeqCst);
    if let Some(win) = app.get_webview_window("countdown") {
        let _ = win.destroy();
    }
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !COUNTDOWN_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("countdown") {
                let _ = win.destroy();
            }
        }
    });
}

pub fn show_welcome_pill(app: &AppHandle) {
    WELCOME_WANTED.store(true, Ordering::SeqCst);
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !WELCOME_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("welcome") {
                let _ = win.hide();
            }
            return;
        }
        let win = if let Some(existing) = app.get_webview_window("welcome") {
            existing
        } else {
            let Ok(created) = WebviewWindowBuilder::new(&app, "welcome", WebviewUrl::App("index.html#/welcome".into()))
                .title("Sejedah Welcome")
                .inner_size(440.0, 102.0)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .resizable(false)
                .skip_taskbar(true)
                .always_on_top(true)
                .focused(false)
                .visible(false)
                .build()
            else {
                return;
            };
            created
        };

        // Re-check after potentially slow WebView2 creation so hide never loses the race
        if !WELCOME_WANTED.load(Ordering::SeqCst) {
            let _ = win.hide();
            return;
        }
        position_top_pill(&win, &app, 440.0, 102.0);
        let _ = win.show();
        let _ = win.set_always_on_top(true);
        let _ = win.emit("hayya-pill-enter", ());
    });
}

pub fn hide_welcome_pill(app: &AppHandle) {
    WELCOME_WANTED.store(false, Ordering::SeqCst);
    if let Some(win) = app.get_webview_window("welcome") {
        let _ = win.destroy();
    }
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !WELCOME_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("welcome") {
                let _ = win.destroy();
            }
        }
    });
}

pub fn show_fasting_pill(app: &AppHandle) {
    FASTING_WANTED.store(true, Ordering::SeqCst);
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !FASTING_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("fasting") {
                let _ = win.hide();
            }
            return;
        }
        let win = if let Some(existing) = app.get_webview_window("fasting") {
            existing
        } else {
            let Ok(created) = WebviewWindowBuilder::new(&app, "fasting", WebviewUrl::App("index.html#/fasting".into()))
                .title("Sejedah Ayyamul Bidh")
                .inner_size(480.0, 114.0)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .resizable(false)
                .skip_taskbar(true)
                .always_on_top(true)
                .focused(false)
                .visible(false)
                .build()
            else {
                return;
            };
            created
        };

        if !FASTING_WANTED.load(Ordering::SeqCst) {
            let _ = win.hide();
            return;
        }
        position_top_pill(&win, &app, 480.0, 114.0);
        let _ = win.show();
        let _ = win.set_always_on_top(true);
        let _ = win.emit("hayya-pill-enter", ());
    });
}

pub fn hide_fasting_pill(app: &AppHandle) {
    FASTING_WANTED.store(false, Ordering::SeqCst);
    if let Some(win) = app.get_webview_window("fasting") {
        let _ = win.destroy();
    }
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !FASTING_WANTED.load(Ordering::SeqCst) {
            if let Some(win) = app.get_webview_window("fasting") {
                let _ = win.destroy();
            }
        }
    });
}

pub fn show_lock_screens(app: &AppHandle) {
    LOCK_WANTED.store(true, Ordering::SeqCst);
    hide_tray_popup(app);
    hide_countdown_pill(app);
    hide_welcome_pill(app);

    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !LOCK_WANTED.load(Ordering::SeqCst) {
            return;
        }
        let monitors = app.available_monitors().unwrap_or_default();
        let count = monitors.len().max(1);

        for i in 0..count {
            let label = format!("lock_{i}");
            let is_primary = i == 0;
            let url = format!("index.html#/lock?primary={}", if is_primary { 1 } else { 0 });

            let win = if let Some(existing) = app.get_webview_window(&label) {
                existing
            } else {
                let Ok(created) = WebviewWindowBuilder::new(&app, &label, WebviewUrl::App(url.into()))
                    .title("Sejedah")
                    .decorations(false)
                    .transparent(false)
                    .shadow(false)
                    .resizable(false)
                    .skip_taskbar(true)
                    .always_on_top(true)
                    .visible(false)
                    .build()
                else {
                    continue;
                };
                created
            };

            if !LOCK_WANTED.load(Ordering::SeqCst) {
                let _ = win.hide();
                continue;
            }

            if let Some(mon) = monitors.get(i) {
                let pos = mon.position();
                let sz = mon.size();
                let _ = win.set_position(Position::Physical(PhysicalPosition::new(pos.x, pos.y)));
                let _ = win.set_size(Size::Physical(PhysicalSize::new(sz.width, sz.height)));
            } else {
                let _ = win.set_fullscreen(true);
            }

            let _ = win.show();
            let _ = win.set_always_on_top(true);
            #[cfg(target_os = "macos")]
            let _ = win.set_visible_on_all_workspaces(true);
            if is_primary {
                let _ = win.set_focus();
            }
        }
    });
}

pub fn hide_lock_screens(app: &AppHandle) {
    LOCK_WANTED.store(false, Ordering::SeqCst);
    for (label, win) in app.webview_windows() {
        if label.starts_with("lock_") {
            let _ = win.destroy();
        }
    }
    let app = app.clone();
    thread::spawn(move || {
        let _guard = WIN_OPS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if !LOCK_WANTED.load(Ordering::SeqCst) {
            for (label, win) in app.webview_windows() {
                if label.starts_with("lock_") {
                    let _ = win.destroy();
                }
            }
        }
    });
}

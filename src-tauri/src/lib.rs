mod adhan;
mod audio;
mod hijri;
mod scheduler;
mod settings;
mod windows_mgr;
mod windows_os;

use scheduler::SharedAppState;
use tauri::{
    image::Image,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager, WindowEvent,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shared_state = SharedAppState::new();
    let is_autostart = std::env::args().any(|a| a == "--autostart");

    tauri::Builder::default()
        // Single-instance plugin MUST be registered first
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            let st = app.state::<SharedAppState>();
            let needs_onboarding = {
                let g = st.inner.lock().unwrap();
                !g.settings.onboarding_completed
            };
            if needs_onboarding {
                windows_mgr::open_onboarding(app);
            } else {
                windows_mgr::open_home(app);
            }
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(shared_state)
        .setup(move |app| {
            let handle = app.handle();

            // Build native system tray menu
            let open_i = MenuItem::with_id(handle, "open", "Open Sejedah", true, None::<&str>)?;
            let settings_i = MenuItem::with_id(handle, "settings", "Settings…", true, None::<&str>)?;
            let test_i = MenuItem::with_id(handle, "test", "Test Prayer Flow", true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(handle)?;
            let pause_i = MenuItem::with_id(handle, "pause", "Pause / Resume Today", true, None::<&str>)?;
            let sep2 = PredefinedMenuItem::separator(handle)?;
            let quit_i = MenuItem::with_id(handle, "quit", "Quit Sejedah", true, None::<&str>)?;
            let tray_menu = Menu::with_items(
                handle,
                &[&open_i, &settings_i, &test_i, &sep1, &pause_i, &sep2, &quit_i],
            )?;

            let tray_icon = Image::from_bytes(include_bytes!("../icons/tray-icon.png"))
                .or_else(|_| Image::from_bytes(include_bytes!("../icons/32x32.png")))
                .expect("valid tray icon");

            let _tray = TrayIconBuilder::with_id("main-tray")
                .icon(tray_icon)
                .tooltip("Sejedah")
                .menu(&tray_menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => windows_mgr::open_home(app),
                    "settings" => windows_mgr::open_settings(app),
                    "test" => {
                        let st = app.state::<SharedAppState>();
                        scheduler::start_full_flow_preview(app, &st);
                    }
                    "pause" => {
                        let st = app.state::<SharedAppState>();
                        let _ = scheduler::toggle_pause_today(app.clone(), st);
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        windows_mgr::toggle_tray_popup(tray.app_handle());
                    }
                })
                .build(app)?;

            // Start 1-second prayer scheduler ticker
            let st = app.state::<SharedAppState>();
            st.emit_state(handle);
            st.start_ticker(handle.clone());

            // Open onboarding on first run or Home dashboard on manual launch;
            // stay quietly in System Tray when launched via Windows autostart.
            let needs_onboarding = {
                let g = st.inner.lock().unwrap();
                !g.settings.onboarding_completed
            };
            if !is_autostart {
                if needs_onboarding {
                    windows_mgr::open_onboarding(handle);
                } else {
                    windows_mgr::open_home(handle);
                }
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            let label = window.label().to_string();
            match event {
                WindowEvent::CloseRequested { api, .. } => {
                    if label.starts_with("lock_") {
                        let st = window.app_handle().state::<SharedAppState>();
                        if st.is_locked() {
                            api.prevent_close();
                            return;
                        }
                    }
                    if label == "onboarding" {
                        let _ = window.destroy();
                        api.prevent_close();
                        return;
                    }
                    let _ = window.emit("sejedah-win-visible", false);
                    let _ = window.hide();
                    api.prevent_close();
                }
                WindowEvent::Focused(false) => {
                    if label == "tray" {
                        let _ = window.emit("sejedah-win-visible", false);
                        let _ = window.hide();
                    }
                }
                WindowEvent::Focused(true) => {
                    let _ = window.emit("sejedah-win-visible", true);
                }
                WindowEvent::Resized(_) => {
                    let minimized = window.is_minimized().unwrap_or(false);
                    let visible = window.is_visible().unwrap_or(false);
                    let _ = window.emit("sejedah-win-visible", visible && !minimized);
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            scheduler::get_state,
            scheduler::update_settings,
            scheduler::complete_onboarding,
            scheduler::preview_schedule,
            scheduler::snooze_countdown,
            scheduler::remind_later,
            scheduler::cancel_reminder,
            scheduler::emergency_unlock,
            scheduler::stop_adzan,
            scheduler::test_adzan,
            scheduler::pick_custom_adzan_file,
            scheduler::clear_custom_adzan,
            scheduler::toggle_travel_mode,
            scheduler::toggle_pause_today,
            scheduler::clear_history,
            scheduler::trigger_full_flow_preview,
            scheduler::trigger_countdown_preview,
            scheduler::trigger_lock_preview,
            scheduler::trigger_welcome_preview,
            scheduler::dismiss_welcome_pill,
            scheduler::toggle_prayer_completed,
            scheduler::get_calendar_month,
            scheduler::trigger_fasting_notif_preview,
            scheduler::dismiss_fasting_pill,
            scheduler::open_home_window,
            scheduler::open_settings_window,
            scheduler::open_onboarding_window,
            scheduler::hide_tray_window,
            scheduler::check_active_call,
            scheduler::test_pause_media,
            scheduler::quit_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Sejedah");
}

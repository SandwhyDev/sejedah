use crate::settings::AdzanMode;
use rodio::{Decoder, OutputStream, Sink};
use std::fs::File;
use std::io::BufReader;
use std::path::PathBuf;
use std::sync::mpsc::{self, Sender};
use std::thread;
use std::time::{Duration, Instant};

enum AudioCmd {
    Play {
        path: PathBuf,
        volume: f32,
        first_verse_only: bool,
    },
    Stop,
}

#[derive(Clone)]
pub struct AudioPlayer {
    tx: Sender<AudioCmd>,
}

impl AudioPlayer {
    pub fn new() -> Self {
        let (tx, rx) = mpsc::channel::<AudioCmd>();
        thread::spawn(move || {
            let mut active_sink: Option<Sink> = None;
            let mut fade_start: Option<Instant> = None;
            let mut play_start: Option<Instant> = None;
            let mut first_verse_mode = false;
            let mut base_volume = 0.85f32;
            let mut _stream_guard: Option<OutputStream> = None;

            loop {
                let msg = rx.recv_timeout(Duration::from_millis(120));
                match msg {
                    Ok(AudioCmd::Play {
                        path,
                        volume,
                        first_verse_only,
                    }) => {
                        if let Some(old) = active_sink.take() {
                            old.stop();
                        }
                        fade_start = None;
                        play_start = None;
                        first_verse_mode = first_verse_only;
                        base_volume = volume.clamp(0.0, 1.0);

                        let Ok((stream, handle)) = OutputStream::try_default() else {
                            continue;
                        };
                        let Ok(file) = File::open(&path) else {
                            continue;
                        };
                        let Ok(source) = Decoder::new(BufReader::new(file)) else {
                            continue;
                        };
                        let Ok(sink) = Sink::try_new(&handle) else {
                            continue;
                        };
                        sink.set_volume(base_volume);
                        sink.append(source);
                        play_start = Some(Instant::now());
                        active_sink = Some(sink);
                        _stream_guard = Some(stream);
                    }
                    Ok(AudioCmd::Stop) => {
                        if let Some(old) = active_sink.take() {
                            old.stop();
                        }
                        _stream_guard = None;
                        fade_start = None;
                        play_start = None;
                    }
                    Err(mpsc::RecvTimeoutError::Timeout) => {
                        if let Some(sink) = active_sink.as_ref() {
                            if sink.empty() {
                                active_sink = None;
                                _stream_guard = None;
                                fade_start = None;
                                play_start = None;
                                continue;
                            }
                            if first_verse_mode {
                                // First verse ("Allahu akbar, Allahu akbar") ~17s, then 2s smooth fade out
                                if let Some(ps) = play_start {
                                    if fade_start.is_none() && ps.elapsed() >= Duration::from_secs(17) {
                                        fade_start = Some(Instant::now());
                                    }
                                }
                                if let Some(fs) = fade_start {
                                    let t = fs.elapsed().as_secs_f32() / 2.2;
                                    if t >= 1.0 {
                                        sink.stop();
                                        active_sink = None;
                                        _stream_guard = None;
                                        fade_start = None;
                                        play_start = None;
                                    } else {
                                        sink.set_volume(base_volume * (1.0 - t));
                                    }
                                }
                            }
                        }
                    }
                    Err(mpsc::RecvTimeoutError::Disconnected) => break,
                }
            }
        });

        Self { tx }
    }

    pub fn play(&self, path: PathBuf, mode: AdzanMode, volume: f32) {
        if matches!(mode, AdzanMode::Silent) {
            return;
        }
        let first_verse_only = matches!(mode, AdzanMode::FirstVerse);
        let _ = self.tx.send(AudioCmd::Play {
            path,
            volume,
            first_verse_only,
        });
    }

    pub fn stop(&self) {
        let _ = self.tx.send(AudioCmd::Stop);
    }
}

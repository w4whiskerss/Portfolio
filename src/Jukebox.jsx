import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Glass, Slider } from "glisse";

const JUKEBOX_IMAGE = "/jukebox.png";

function makeTrackUrl(notes) {
  const rate = 8000;
  const beat = 0.32;
  const sequence = [...notes, ...notes, ...notes];
  const length = Math.floor(rate * beat * sequence.length);
  const buffer = new ArrayBuffer(44 + length * 2);
  const view = new DataView(buffer);

  const write = (offset, text) => {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  write(0, "RIFF");
  view.setUint32(4, 36 + length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, length * 2, true);

  for (let i = 0; i < length; i += 1) {
    const time = i / rate;
    const index = Math.floor(time / beat) % sequence.length;
    const phase = (time % beat) / beat;
    const envelope = Math.exp(-phase * 4) * Math.min(1, phase * 40);
    const sample = Math.sin(2 * Math.PI * sequence[index] * time) * envelope * 0.28;
    view.setInt16(44 + i * 2, sample * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const GENERATED_TRACKS = [
  {
    title: "Neon Rain",
    artist: "W4WHISKERS",
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46],
  },
  {
    title: "Night Drive",
    artist: "W4WHISKERS",
    notes: [440, 523.25, 587.33, 523.25, 392, 493.88, 587.33, 493.88],
  },
  {
    title: "Cloud Nine",
    artist: "W4WHISKERS",
    notes: [349.23, 440, 523.25, 440, 392, 493.88, 587.33, 493.88],
  },
].map((track) => ({ ...track, src: makeTrackUrl(track.notes) }));

const TRACKS = [
  {
    title: "Sunshine",
    artist: "Helkimer",
    src: "/audio/sunshine.mp3",
    cover: "/art/sunshine.webp",
  },
  ...GENERATED_TRACKS,
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function Icon({ path }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  play: "M6 4l14 8-14 8V4Z",
  pause: "M7 4h4v16H7zM14 4h4v16h-4z",
  previous: "M19 20 9 12l10-8v16ZM5 19V5",
  next: "M5 4l10 8-10 8V4ZM19 5v14",
  reverse: "M11 8 5 12l6 4V8ZM20 8l-6 4 6 4V8Z",
  forward: "M4 8l6 4-6 4V8ZM13 8l6 4-6 4V8Z",
};

export default function Jukebox() {
  const [open, setOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [volumeTip, setVolumeTip] = useState(false);
  const rootRef = useRef(null);
  const audioRef = useRef(null);
  const imageRef = useRef(null);
  const volumeTipTimer = useRef(0);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const audioDataRef = useRef(null);

  const showVolumeTip = () => {
    setVolumeTip(true);
    window.clearTimeout(volumeTipTimer.current);
    volumeTipTimer.current = window.setTimeout(() => setVolumeTip(false), 900);
  };

  if (!audioRef.current && typeof Audio !== "undefined") {
    audioRef.current = new Audio();
    audioRef.current.preload = "metadata";
  }

  const track = TRACKS[trackIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => setTrackIndex((index) => (index + 1) % TRACKS.length);
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = track.src;
    audio.load();
    if (playing) audio.play().catch(() => setPlaying(false));
  }, [track.src]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(
    () => () => {
      window.clearTimeout(volumeTipTimer.current);
      audioCtxRef.current?.close().catch(() => {});
    },
    [],
  );

  useEffect(() => {
    if (!playing || !analyserRef.current) return undefined;
    const analyser = analyserRef.current;
    const data = audioDataRef.current;
    let frame = 0;
    let lastBeat = 0;
    let pulse = 0;

    const tick = (time) => {
      analyser.getByteFrequencyData(data);
      let bass = 0;
      for (let i = 1; i <= 6; i += 1) bass += data[i];
      bass /= 6 * 255;

      if (bass > 0.55 && time - lastBeat > 190) {
        lastBeat = time;
        pulse = 1;
      }
      pulse *= 0.88;

      if (imageRef.current) {
        imageRef.current.style.transform = `translateY(${-pulse * 3}px) scale(${1 + pulse * 0.16 + bass * 0.03}) rotate(${pulse * 2}deg)`;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      if (imageRef.current) imageRef.current.style.transform = "";
    };
  }, [playing]);

  const ensureAudioGraph = () => {
    const audio = audioRef.current;
    if (!audio || audioCtxRef.current) {
      audioCtxRef.current?.resume();
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const source = context.createMediaElementSource(audio);
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser);
    analyser.connect(context.destination);

    audioCtxRef.current = context;
    analyserRef.current = analyser;
    audioDataRef.current = new Uint8Array(analyser.frequencyBinCount);
    context.resume();
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      ensureAudioGraph();
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const changeTrack = (step) => {
    setCurrentTime(0);
    setTrackIndex((index) => (index + step + TRACKS.length) % TRACKS.length);
  };

  const seekBy = (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + seconds));
    setCurrentTime(audio.currentTime);
  };

  const seekTo = (value) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const progress = useMemo(() => {
    const percent = duration ? (currentTime / duration) * 100 : 0;
    return `${formatTime(currentTime)} / ${formatTime(duration)} · ${Math.round(percent)}%`;
  }, [currentTime, duration]);

  return (
    <div className="jukebox" ref={rootRef}>
      <button
        type="button"
        className="jukebox-trigger"
        aria-label={open ? "Close jukebox" : "Open jukebox"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <img ref={imageRef} src={JUKEBOX_IMAGE} alt="" />
      </button>

      {open && (
        <Glass className="jukebox-panel" aria-label="Jukebox">
          <div className="jukebox-body">
            <div className="jukebox-volume">
              <span className="jukebox-volume-label">Vol</span>
              <div className="jukebox-volume-slider">
                <Slider
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onValueChange={(value) => {
                    setVolume(value);
                    showVolumeTip();
                  }}
                  onPointerDown={showVolumeTip}
                  onKeyDown={showVolumeTip}
                />
                {volumeTip && (
                  <span
                    className="jukebox-volume-tip"
                    style={{ top: `${(1 - volume) * 150}px` }}
                  >
                    {Math.round(volume * 100)}%
                  </span>
                )}
              </div>
            </div>

            <div className="jukebox-main">
              <div className="jukebox-now">
                {track.cover ? (
                  <img className="jukebox-cover" src={track.cover} alt="" />
                ) : (
                  <span className="jukebox-cover jukebox-cover--empty" aria-hidden="true">
                    ♪
                  </span>
                )}
                <div className="jukebox-now-text">
                  <span className="jukebox-title">{track.title}</span>
                  <span className="jukebox-artist">{track.artist}</span>
                </div>
              </div>

              <div className="jukebox-timeline">
                <Slider
                  aria-label="Timeline"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={Math.min(currentTime, duration || 1)}
                  onValueChange={seekTo}
                />
                <span className="jukebox-time">{progress}</span>
              </div>

              <div className="jukebox-controls">
                <Button
                  aria-label="Previous track"
                  icon={<Icon path={ICONS.previous} />}
                  onClick={() => changeTrack(-1)}
                />
                <Button
                  aria-label="Reverse 5 seconds"
                  icon={<Icon path={ICONS.reverse} />}
                  onClick={() => seekBy(-5)}
                />
                <Button
                  variant="filled"
                  aria-label={playing ? "Pause" : "Play"}
                  icon={<Icon path={playing ? ICONS.pause : ICONS.play} />}
                  onClick={toggle}
                />
                <Button
                  aria-label="Forward 5 seconds"
                  icon={<Icon path={ICONS.forward} />}
                  onClick={() => seekBy(5)}
                />
                <Button
                  aria-label="Next track"
                  icon={<Icon path={ICONS.next} />}
                  onClick={() => changeTrack(1)}
                />
              </div>
            </div>
          </div>
        </Glass>
      )}
    </div>
  );
}

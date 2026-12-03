"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Disc3,
  Music2,
} from "lucide-react";

const TRACKS = [
  {
    id: "moment-apart",
    title: "A Moment Apart",
    artist: "ODESZA",
    credit: "Music by ODESZA — A Moment Apart",
    src: "/songs/A_moment_Apart_-_ODESZA_(mp3.pm).mp3",
    accent: "from-cyan-400 to-indigo-500",
  },
  {
    id: "experience",
    title: "Experience",
    artist: "Ludovico Einaudi",
    credit: "Music by Ludovico Einaudi — Experience",
    src: "/songs/Ludovico_Einaudi_-_Experience_Kizomba_dynamic_romantic_beat_hit_(mp3.pm).mp3",
    accent: "from-amber-400 to-rose-500",
  },
  {
    id: "oppenheimer",
    title: "Can You Hear The Music",
    artist: "Ludwig Göransson (Oppenheimer)",
    credit: "Music by Ludwig Göransson — Oppenheimer OST",
    src: "/songs/openheimer.mp3",
    accent: "from-emerald-400 to-sky-500",
  },
  {
    id: "interstellar",
    title: "A Place Among The Stars",
    artist: "Hans Zimmer (Interstellar)",
    credit: "Music by Hans Zimmer — Interstellar OST",
    src: "/songs/Hans_Zimmer_-_A_Place_Among_The_Stars_OST_Interstellar_(mp3.pm).mp3",
    accent: "from-violet-400 to-fuchsia-500",
  },
];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MusicApp({ isLight }) {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hasLoadedAudio, setHasLoadedAudio] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef(null);
  const track = TRACKS[trackIdx];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume, hasLoadedAudio]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hasLoadedAudio) return;
    if (playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing, trackIdx, hasLoadedAudio]);

  const togglePlay = () => {
    if (!hasLoadedAudio) setHasLoadedAudio(true);
    setPlaying((p) => !p);
  };

  const prevTrack = () => {
    setCurrentTime(0);
    setDuration(0);
    setTrackIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length);
  };

  const nextTrack = () => {
    setCurrentTime(0);
    setDuration(0);
    setTrackIdx((i) => (i + 1) % TRACKS.length);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const borderCol = isLight ? "border-slate-900/15" : "border-white/15";
  const cardBg = isLight ? "bg-slate-900/[0.05]" : "bg-white/[0.04]";

  return (
    <div className="p-4 sm:p-5 flex flex-col gap-3.5">
      <audio
        ref={audioRef}
        src={hasLoadedAudio ? track.src : undefined}
        preload="none"
        onWaiting={() => setBuffering(true)}
        onCanPlay={() => setBuffering(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          setCurrentTime(0);
          setDuration(0);
          setTrackIdx((i) => (i + 1) % TRACKS.length);
          setPlaying(true);
        }}
      />

      {/* Now Playing Card */}
      <div
        className={`relative rounded-2xl border p-3.5 flex items-center gap-3.5 overflow-hidden ${borderCol} ${cardBg}`}
      >
        <div
          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${track.accent} flex items-center justify-center text-white shadow-lg shrink-0 ${
            playing ? "animate-spin" : ""
          }`}
          style={{ animationDuration: "6s" }}
        >
          <Disc3 size={28} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-mono-os uppercase tracking-wider text-emerald-400">
            {buffering
              ? "Buffering..."
              : playing
              ? "Now Playing"
              : hasLoadedAudio
              ? "Paused"
              : "Ready • Stream on Play"}
          </p>
          <h3 className="text-sm font-bold truncate mt-0.5">{track.title}</h3>
          <p className="text-xs opacity-75 truncate">{track.artist}</p>
        </div>
      </div>

      {/* Scrubbable Progress Bar */}
      <div className="flex flex-col gap-1">
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.5}
          value={Math.min(currentTime, duration || 100)}
          onChange={handleSeek}
          aria-label="Seek track position"
          className="w-full accent-emerald-400 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono-os opacity-60 tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prevTrack}
          aria-label="Previous track"
          className={`p-2 rounded-xl border ${borderCol} ${cardBg} hover:bg-white/15 transition`}
        >
          <SkipBack size={16} />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause" : "Play"}
          className="p-3 rounded-2xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-95 shadow-lg shadow-emerald-500/25 transition"
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button
          type="button"
          onClick={nextTrack}
          aria-label="Next track"
          className={`p-2 rounded-xl border ${borderCol} ${cardBg} hover:bg-white/15 transition`}
        >
          <SkipForward size={16} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2.5 px-1">
        <Volume2 size={14} className="opacity-70 shrink-0" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="w-full accent-emerald-400 cursor-pointer"
        />
      </div>

      {/* Tracklist */}
      <div className="flex flex-col gap-1.5">
        {TRACKS.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setCurrentTime(0);
              setDuration(0);
              setHasLoadedAudio(true);
              setTrackIdx(idx);
              setPlaying(true);
            }}
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs transition ${
              idx === trackIdx
                ? "bg-emerald-500/15 border-emerald-400/40"
                : `${cardBg} ${borderCol} hover:bg-white/10`
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Music2
                size={13}
                className={idx === trackIdx ? "text-emerald-400 shrink-0" : "opacity-50 shrink-0"}
              />
              <div className="min-w-0">
                <p className="font-medium truncate">{t.title}</p>
                <p className="text-[10px] opacity-65 truncate">{t.artist}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Credits */}
      <p className="text-[10px] opacity-55 text-center leading-relaxed pt-1 border-t border-white/10">
        Credits: {track.credit}
      </p>
    </div>
  );
}

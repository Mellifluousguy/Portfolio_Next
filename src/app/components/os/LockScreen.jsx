"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { sound } from "./soundEngine";

const BOOT_STEPS = [
  "Initializing MelliOS kernel...",
  "Mounting Projects & Terminal...",
  "Signing in as Guest...",
];

export default function LockScreen({ wallpaper, onUnlock }) {
  const [phase, setPhase] = useState("locked"); // "locked" | "booting" | "fading"
  const [stepIdx, setStepIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      setDateStr(
        now.toLocaleDateString([], {
          weekday: "long",
          month: "long",
          day: "numeric",
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const handleSignIn = () => {
    if (phase !== "locked") return;
    sound.playClick();

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      sound.playUnlock();
      onUnlock();
      return;
    }

    setPhase("booting");
    setProgress(25);
    setStepIdx(0);

    setTimeout(() => {
      setProgress(65);
      setStepIdx(1);
    }, 420);

    setTimeout(() => {
      setProgress(100);
      setStepIdx(2);
    }, 880);

    setTimeout(() => {
      sound.playUnlock();
      setPhase("fading");
    }, 1220);

    setTimeout(() => {
      onUnlock();
    }, 1520);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Enter" && phase === "locked") {
        e.preventDefault();
        handleSignIn();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const isLight = wallpaper?.isLight;

  return (
    <div
      style={wallpaper?.bgStyle}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-12 transition-opacity duration-300 ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      } ${isLight ? "text-slate-900" : "text-white"}`}
    >
      {wallpaper?.image && (
        <Image
          src={wallpaper.image}
          alt={wallpaper.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      )}
      {/* Frosted Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 backdrop-blur-2xl ${
          isLight ? "bg-white/30" : "bg-slate-950/45"
        }`}
      />

      {/* Top Clock (Lock Screen) */}
      <div className="relative z-10 text-center mt-4">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-os uppercase tracking-widest opacity-70 mb-2">
          <Lock size={12} />
          <span>MelliOS 2.0</span>
        </div>
        <p className="text-5xl sm:text-7xl font-bold tracking-tight tabular-nums">
          {timeStr || "MelliOS"}
        </p>
        <p className="text-sm sm:text-base opacity-75 mt-1">{dateStr}</p>
      </div>

      {/* Center Sign-In / Booting Card */}
      <div className="relative z-10 w-full max-w-xs flex flex-col items-center text-center gap-4">
        <div className="relative w-24 h-24 rounded-full overflow-hidden ring-2 ring-emerald-400/50 shadow-[0_0_40px_rgba(52,211,153,0.28)]">
          <Image
            src="/profile.png"
            alt="Mohit Gupta"
            fill
            sizes="96px"
            priority
            className="object-cover"
          />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">Mohit Gupta</h1>
          <p className="text-xs opacity-70 mt-0.5">
            Frontend &amp; Full-Stack Developer
          </p>
        </div>

        {phase === "locked" ? (
          <div className="w-full flex flex-col items-center gap-2.5 mt-1">
            <button
              type="button"
              onClick={handleSignIn}
              autoFocus
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-[0.98] shadow-lg shadow-emerald-500/25 transition cursor-pointer"
            >
              <Sparkles size={16} />
              <span>Sign In to MelliOS</span>
              <ArrowRight size={16} />
            </button>
            <span className="text-[11px] opacity-55">
              Click or press <kbd className="font-mono-os">Enter</kbd> to start
            </span>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-2.5 mt-1">
            <div
              className={`w-full h-2 rounded-full overflow-hidden ${
                isLight ? "bg-slate-900/15" : "bg-white/15"
              }`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs font-mono-os text-emerald-400 animate-pulse">
              {BOOT_STEPS[stepIdx]}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Footer Hint */}
      <div className="relative z-10 text-[11px] opacity-55 font-mono-os">
        Portfolio OS • @Mellifluousguy
      </div>
    </div>
  );
}

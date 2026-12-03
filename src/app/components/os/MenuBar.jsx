"use client";

import { useEffect, useState, useRef } from "react";
import {
  Search,
  Palette,
  Wifi,
  Sparkles,
  LayoutGrid,
  Terminal,
  RotateCcw,
  Lock,
  Volume2,
  VolumeX,
} from "lucide-react";
import { WALLPAPERS } from "./osConfig";

export default function MenuBar({
  activeAppTitle,
  wallpaperId,
  onSelectWallpaper,
  onOpenSpotlight,
  onOpenApp,
  onTileWindows,
  onResetDesktop,
  onLockScreen,
  muted,
  onToggleMute,
  isLight,
}) {
  const [clock, setClock] = useState("");
  const [showAppleMenu, setShowAppleMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowAppleMenu(false);
        setShowThemeMenu(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const barClasses = isLight
    ? "bg-white/65 text-slate-900 border-slate-900/10"
    : "bg-slate-950/55 text-slate-100 border-white/10";

  const dropdownClasses = isLight
    ? "bg-white/90 text-slate-900 border-slate-900/15 shadow-xl"
    : "bg-slate-900/90 text-slate-100 border-white/15 shadow-2xl";

  return (
    <header
      ref={menuRef}
      className={`os-no-select fixed top-0 inset-x-0 h-9 z-50 px-3 flex items-center justify-between text-xs backdrop-blur-xl border-b ${barClasses}`}
    >
      {/* Left: MelliOS Menu + Active App */}
      <div className="flex items-center gap-3 relative">
        <button
          type="button"
          onClick={() => {
            setShowAppleMenu((v) => !v);
            setShowThemeMenu(false);
          }}
          className="flex items-center gap-1.5 font-semibold px-2 py-1 rounded-md hover:bg-white/15 transition"
        >
          <Sparkles size={14} className="text-emerald-400" />
          <span>MelliOS</span>
        </button>

        {activeAppTitle && (
          <span className="font-semibold hidden sm:inline opacity-90">
            {activeAppTitle}
          </span>
        )}

        <nav className="hidden md:flex items-center gap-1 opacity-75">
          <button
            type="button"
            onClick={() => onOpenApp("projects")}
            className="px-2 py-1 rounded hover:bg-white/10 transition"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onOpenApp("about")}
            className="px-2 py-1 rounded hover:bg-white/10 transition"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onOpenApp("terminal")}
            className="px-2 py-1 rounded hover:bg-white/10 transition"
          >
            Terminal
          </button>
          <button
            type="button"
            onClick={() => onOpenApp("contact")}
            className="px-2 py-1 rounded hover:bg-white/10 transition"
          >
            Contact
          </button>
        </nav>

        {showAppleMenu && (
          <div
            className={`absolute left-0 top-9 w-56 rounded-xl border p-1.5 backdrop-blur-2xl ${dropdownClasses}`}
          >
            <button
              type="button"
              onClick={() => {
                onOpenApp("about");
                setShowAppleMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 flex items-center justify-between"
            >
              <span>About Mohit Gupta</span>
              <span className="text-[10px] opacity-60">v2.0</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenApp("terminal");
                setShowAppleMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 flex items-center gap-2"
            >
              <Terminal size={13} />
              <span>Open Terminal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTileWindows();
                setShowAppleMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 flex items-center gap-2"
            >
              <LayoutGrid size={13} />
              <span>Cascade Windows</span>
            </button>
            <div className="my-1 border-t border-white/10" />
            <button
              type="button"
              onClick={() => {
                onLockScreen();
                setShowAppleMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 flex items-center gap-2"
            >
              <Lock size={13} />
              <span>Lock Screen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDesktop();
                setShowAppleMenu(false);
              }}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 flex items-center gap-2"
            >
              <RotateCcw size={13} />
              <span>Reset Desktop</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Status Pill, Spotlight, Wallpaper Switcher, Clock */}
      <div className="flex items-center gap-2 relative">
        <button
          type="button"
          onClick={() => onOpenApp("contact")}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition ${
            isLight
              ? "bg-emerald-500/15 text-emerald-800 border-emerald-600/25 hover:bg-emerald-500/25"
              : "bg-emerald-500/15 text-emerald-300 border-emerald-400/25 hover:bg-emerald-500/25"
          }`}
          title="Open Contact App"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Available for work</span>
        </button>

        <button
          type="button"
          onClick={onOpenSpotlight}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/15 transition"
          aria-label="Open Spotlight Search"
          title="Spotlight (⌘K / Ctrl+K)"
        >
          <Search size={13} />
          <kbd className="hidden md:inline text-[10px] font-mono-os opacity-70 px-1 py-0.2 rounded bg-white/10">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowThemeMenu((v) => !v);
            setShowAppleMenu(false);
          }}
          className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/15 transition"
          aria-label="Switch Wallpaper"
          title="Switch Wallpaper"
        >
          <Palette size={13} />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/15 transition"
          aria-label={muted ? "Unmute UI sounds" : "Mute UI sounds"}
          title={muted ? "Unmute UI sounds" : "Mute UI sounds"}
        >
          {muted ? <VolumeX size={13} className="opacity-60" /> : <Volume2 size={13} />}
        </button>

        <Wifi size={13} className="hidden sm:inline opacity-75" />

        <span className="font-medium tabular-nums pl-1">{clock || "MelliOS"}</span>

        {showThemeMenu && (
          <div
            className={`absolute right-0 top-9 w-56 rounded-xl border p-2 backdrop-blur-2xl ${dropdownClasses}`}
          >
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider opacity-60">
              Wallpaper & Theme
            </p>
            <div className="flex flex-col gap-1">
              {Object.values(WALLPAPERS).map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    onSelectWallpaper(wp.id);
                    setShowThemeMenu(false);
                  }}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition ${
                    wallpaperId === wp.id
                      ? "bg-emerald-500/20 ring-1 ring-emerald-400/40"
                      : "hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-gradient-to-br ${wp.swatch} ring-1 ring-white/30`}
                  />
                  <span className="text-xs font-medium">{wp.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

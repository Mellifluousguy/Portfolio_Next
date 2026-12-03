"use client";

import { useState } from "react";
import { APPS } from "./osConfig";
import AppIcon from "./AppIcon";
import { sound } from "./soundEngine";

export default function Dock({ windows, activeWindowId, onOpenApp, isLight }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const dockClasses = isLight
    ? "bg-white/55 border-slate-900/15 shadow-[0_18px_45px_rgba(15,23,42,0.16)]"
    : "bg-slate-950/55 border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)]";

  const getScale = (idx) => {
    if (hoveredIdx === null) return "scale-100 translate-y-0";
    const dist = Math.abs(hoveredIdx - idx);
    if (dist === 0) return "scale-125 -translate-y-2.5";
    if (dist === 1) return "scale-110 -translate-y-1";
    return "scale-100 translate-y-0";
  };

  return (
    <div className="os-no-select fixed bottom-3 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      <nav
        aria-label="Application Dock"
        onMouseLeave={() => setHoveredIdx(null)}
        className={`pointer-events-auto flex items-end gap-2 sm:gap-2.5 px-3 py-2 rounded-3xl backdrop-blur-2xl border ${dockClasses}`}
      >
        {APPS.map((app, index) => {
          const win = windows.find((w) => w.id === app.id);
          const isOpen = Boolean(win);
          const isActive = activeWindowId === app.id && win && !win.minimized;
          const isMobileCore = ["projects", "about", "terminal", "contact"].includes(app.id);

          return (
            <div
              key={app.id}
              className={`items-center ${isMobileCore ? "flex" : "hidden sm:flex"}`}
            >
              {index === 4 && (
                <div
                  className={`hidden sm:block w-px h-8 mx-1 sm:mx-1.5 ${
                    isLight ? "bg-slate-900/15" : "bg-white/15"
                  }`}
                />
              )}
              <button
                type="button"
                onMouseEnter={() => setHoveredIdx(index)}
                onClick={() => {
                  sound.playClick();
                  onOpenApp(app.id);
                }}
                aria-label={`Open ${app.title}`}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                {/* Tooltip */}
                <span
                  className={`pointer-events-none absolute -top-11 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 border backdrop-blur-md ${
                    isLight
                      ? "bg-slate-900 text-white border-slate-700"
                      : "bg-slate-900/95 text-slate-100 border-white/15"
                  }`}
                >
                  {app.title}
                </span>

                <div
                  className={`transition-transform duration-150 ease-out active:scale-95 ${getScale(
                    index
                  )}`}
                >
                  <AppIcon appId={app.id} size="md" />
                </div>

                {/* Open / Active Dot */}
                <span
                  className={`mt-1 h-1 rounded-full transition-all duration-150 ${
                    isActive
                      ? "w-3 bg-emerald-400"
                      : isOpen
                      ? isLight
                        ? "w-1 bg-slate-700"
                        : "w-1 bg-white/70"
                      : "w-1 bg-transparent"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </nav>
    </div>
  );
}

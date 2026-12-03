"use client";

import { useRef } from "react";
import { Minus, Square, X, ChevronLeft } from "lucide-react";
import AppIcon from "./AppIcon";

const MIN_WIDTH = 340;
const MIN_HEIGHT = 260;
const MENU_BAR_HEIGHT = 36;

export default function WindowFrame({
  win,
  isFocused,
  isLight,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMoveResize,
  children,
}) {
  const dragStateRef = useRef(null);

  if (win.minimized) return null;

  const startDrag = (e) => {
    if (win.maximized || e.button !== 0) return;
    if (e.target.closest("button")) return;
    e.preventDefault();
    onFocus(win.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = win.x;
    const origY = win.y;

    const handleMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      const maxX = Math.max(0, window.innerWidth - 160);
      const maxY = Math.max(MENU_BAR_HEIGHT, window.innerHeight - 90);
      const nextX = Math.min(Math.max(-win.width + 160, origX + dx), maxX);
      const nextY = Math.min(Math.max(MENU_BAR_HEIGHT + 4, origY + dy), maxY);
      onMoveResize(win.id, { x: nextX, y: nextY });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const startResize = (direction) => (e) => {
    if (win.maximized || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus(win.id);

    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      origW: win.width,
      origH: win.height,
    };

    const handleMove = (moveEvent) => {
      const s = dragStateRef.current;
      const dx = moveEvent.clientX - s.startX;
      const dy = moveEvent.clientY - s.startY;

      let nextX = s.origX;
      let nextY = s.origY;
      let nextW = s.origW;
      let nextH = s.origH;

      if (direction.includes("e")) {
        nextW = Math.max(MIN_WIDTH, s.origW + dx);
      }
      if (direction.includes("s")) {
        nextH = Math.max(MIN_HEIGHT, s.origH + dy);
      }
      if (direction.includes("w")) {
        const candidateW = s.origW - dx;
        if (candidateW >= MIN_WIDTH) {
          nextW = candidateW;
          nextX = s.origX + dx;
        }
      }
      if (direction.includes("n")) {
        const candidateH = s.origH - dy;
        const candidateY = s.origY + dy;
        if (candidateH >= MIN_HEIGHT && candidateY >= MENU_BAR_HEIGHT + 4) {
          nextH = candidateH;
          nextY = candidateY;
        }
      }

      onMoveResize(win.id, {
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const surfaceClasses = isLight
    ? "bg-white/80 text-slate-900 border-slate-900/15 shadow-[0_24px_70px_rgba(15,23,42,0.18)]"
    : "bg-slate-950/75 text-slate-100 border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.65)]";

  const titlebarClasses = isLight
    ? "bg-slate-100/70 border-slate-900/10"
    : "bg-white/[0.04] border-white/10";

  const desktopStyle = win.maximized
    ? {
        left: 8,
        top: MENU_BAR_HEIGHT + 6,
        width: "calc(100vw - 16px)",
        height: `calc(100dvh - ${MENU_BAR_HEIGHT + 92}px)`,
        zIndex: win.zIndex,
      }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <section
      aria-label={win.title}
      onPointerDown={() => onFocus(win.id)}
      style={desktopStyle}
      className={`os-window-enter fixed flex flex-col overflow-hidden backdrop-blur-2xl border transition-shadow duration-150
        max-md:!left-2 max-md:!right-2 max-md:!top-11 max-md:!bottom-20 max-md:!w-auto max-md:!h-auto max-md:rounded-2xl
        md:rounded-2xl ${surfaceClasses} ${
        isFocused
          ? isLight
            ? "ring-1 ring-sky-500/30"
            : "ring-1 ring-white/25"
          : "opacity-95"
      }`}
    >
      {/* Title Bar */}
      <header
        onPointerDown={startDrag}
        onDoubleClick={() => onToggleMaximize(win.id)}
        className={`os-no-select flex items-center justify-between px-3.5 py-2.5 border-b shrink-0 cursor-grab active:cursor-grabbing ${titlebarClasses}`}
      >
        {/* Left: Traffic lights (desktop) / Back button (mobile) */}
        <div className="flex items-center gap-2 min-w-[76px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose(win.id);
            }}
            aria-label={`Close ${win.title}`}
            className="md:hidden flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20"
          >
            <ChevronLeft size={14} />
            Home
          </button>

          <div className="hidden md:flex items-center gap-2 group">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose(win.id);
              }}
              aria-label={`Close ${win.title}`}
              className="w-3.5 h-3.5 rounded-full bg-[#ff5f57] hover:brightness-110 flex items-center justify-center text-black/70 transition"
            >
              <X
                size={9}
                strokeWidth={3}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMinimize(win.id);
              }}
              aria-label={`Minimize ${win.title}`}
              className="w-3.5 h-3.5 rounded-full bg-[#febc2e] hover:brightness-110 flex items-center justify-center text-black/70 transition"
            >
              <Minus
                size={9}
                strokeWidth={3}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize(win.id);
              }}
              aria-label={`Maximize ${win.title}`}
              className="w-3.5 h-3.5 rounded-full bg-[#28c840] hover:brightness-110 flex items-center justify-center text-black/70 transition"
            >
              <Square
                size={7}
                strokeWidth={3}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </button>
          </div>
        </div>

        {/* Center: App icon + Title */}
        <div className="flex items-center gap-2 text-xs font-medium tracking-wide truncate">
          <AppIcon appId={win.id} size="xs" />
          <span className="truncate">{win.title}</span>
          {win.subtitle && (
            <span
              className={`hidden sm:inline text-[11px] ${
                isLight ? "text-slate-500" : "text-slate-400"
              }`}
            >
              — {win.subtitle}
            </span>
          )}
        </div>

        <div className="min-w-[76px] flex justify-end">
          <span
            className={`text-[10px] font-mono-os uppercase tracking-wider px-1.5 py-0.5 rounded ${
              isLight ? "text-slate-400" : "text-slate-500"
            }`}
          >
            MelliOS
          </span>
        </div>
      </header>

      {/* Window Content */}
      <div className="flex-1 min-h-0 overflow-auto os-scroll relative">
        {children}
      </div>

      {/* Desktop Resize Handles */}
      {!win.maximized && (
        <div className="hidden md:block">
          <div
            onPointerDown={startResize("e")}
            className="absolute top-3 bottom-3 right-0 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startResize("w")}
            className="absolute top-3 bottom-3 left-0 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startResize("s")}
            className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={startResize("se")}
            className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize"
          />
          <div
            onPointerDown={startResize("sw")}
            className="absolute bottom-0 left-0 w-3.5 h-3.5 cursor-nesw-resize"
          />
        </div>
      )}
    </section>
  );
}

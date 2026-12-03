"use client";

import {
  FolderKanban,
  Terminal,
  StickyNote,
  LayoutGrid,
  Palette,
  Lock,
} from "lucide-react";

export default function ContextMenu({
  position,
  isLight,
  onClose,
  onOpenApp,
  onAddNote,
  onTileWindows,
  onCycleWallpaper,
  onLockScreen,
}) {
  if (!position) return null;

  const menuClasses = isLight
    ? "bg-white/90 text-slate-900 border-slate-900/15 shadow-2xl"
    : "bg-slate-900/90 text-slate-100 border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)]";

  const items = [
    {
      label: "Open Projects",
      icon: FolderKanban,
      action: () => onOpenApp("projects"),
    },
    {
      label: "Open Terminal",
      icon: Terminal,
      action: () => onOpenApp("terminal"),
    },
    {
      label: "New Sticky Note",
      icon: StickyNote,
      action: onAddNote,
    },
    { divider: true },
    {
      label: "Cascade Windows",
      icon: LayoutGrid,
      action: onTileWindows,
    },
    {
      label: "Next Wallpaper",
      icon: Palette,
      action: onCycleWallpaper,
    },
    { divider: true },
    {
      label: "Lock Screen",
      icon: Lock,
      action: onLockScreen,
    },
  ];

  return (
    <div
      style={{
        left: Math.min(position.x, typeof window !== "undefined" ? window.innerWidth - 210 : position.x),
        top: Math.min(position.y, typeof window !== "undefined" ? window.innerHeight - 260 : position.y),
      }}
      onClick={(e) => e.stopPropagation()}
      className={`os-no-select fixed z-[70] w-48 rounded-2xl border p-1.5 backdrop-blur-2xl ${menuClasses}`}
    >
      {items.map((item, idx) =>
        item.divider ? (
          <div
            key={`div-${idx}`}
            className={`my-1 border-t ${
              isLight ? "border-slate-900/10" : "border-white/10"
            }`}
          />
        ) : (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.action();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-emerald-500/20 text-left transition"
          >
            <item.icon size={13} className="opacity-80" />
            <span>{item.label}</span>
          </button>
        )
      )}
    </div>
  );
}

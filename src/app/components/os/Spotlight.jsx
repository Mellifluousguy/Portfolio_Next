"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, ArrowRight, Palette, Download, Copy, LayoutGrid } from "lucide-react";
import projectsData from "../../data/project.json";
import { APPS, WALLPAPERS } from "./osConfig";
import AppIcon from "./AppIcon";

export default function Spotlight({
  open,
  onClose,
  onOpenApp,
  onOpenProject,
  onSelectWallpaper,
  onTileWindows,
  isLight,
}) {
  const dialogRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery("");
      setSelectedIndex(0);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const items = useMemo(() => {
    const appItems = APPS.map((a) => ({
      key: `app-${a.id}`,
      group: "Applications",
      title: a.title,
      subtitle: a.subtitle,
      appId: a.id,
      action: () => onOpenApp(a.id),
    }));

    const projectItems = projectsData.map((p) => ({
      key: `proj-${p.title}`,
      group: "Projects",
      title: p.title,
      subtitle: p.tech.slice(0, 3).join(" • "),
      appId: "projects",
      action: () => onOpenProject(p.title),
    }));

    const quickActions = [
      {
        key: "act-download-cv",
        group: "Actions",
        title: "Download Resume (Mohit-CV.pdf)",
        subtitle: "Save PDF directly",
        icon: Download,
        action: () => {
          const link = document.createElement("a");
          link.href = "/Mohit-CV.pdf";
          link.download = "Mohit-CV.pdf";
          link.click();
        },
      },
      {
        key: "act-copy-email",
        group: "Actions",
        title: "Copy Email Address",
        subtitle: "mohitdeveloperg@gmail.com",
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText("mohitdeveloperg@gmail.com");
        },
      },
      {
        key: "act-cascade",
        group: "Actions",
        title: "Cascade Open Windows",
        subtitle: "Arrange windows neatly",
        icon: LayoutGrid,
        action: () => onTileWindows(),
      },
      ...Object.values(WALLPAPERS).map((wp) => ({
        key: `wp-${wp.id}`,
        group: "Wallpapers",
        title: `Theme: ${wp.name}`,
        subtitle: "Switch desktop wallpaper",
        icon: Palette,
        action: () => onSelectWallpaper(wp.id),
      })),
    ];

    const all = [...appItems, ...projectItems, ...quickActions];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 10);

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, onOpenApp, onOpenProject, onSelectWallpaper, onTileWindows]);

  const runItem = (item) => {
    if (!item) return;
    item.action();
    dialogRef.current?.close();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) =>
        items.length ? (i - 1 + items.length) % items.length : 0
      );
    } else if (e.key === "Enter" && items[selectedIndex]) {
      e.preventDefault();
      runItem(items[selectedIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="MelliOS Spotlight Search"
      className={`m-auto w-[min(92vw,600px)] rounded-2xl border p-0 backdrop-blur-2xl shadow-2xl overflow-hidden ${
        isLight
          ? "bg-white/90 text-slate-900 border-slate-900/15"
          : "bg-slate-900/90 text-slate-100 border-white/15"
      }`}
    >
      <div
        className={`flex items-center gap-3 px-4 py-3.5 border-b ${
          isLight ? "border-slate-900/10" : "border-white/10"
        }`}
      >
        <Search size={18} className="text-emerald-400 shrink-0" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search apps, projects, themes, or actions..."
          className="w-full bg-transparent text-sm outline-none placeholder:opacity-50"
        />
        <kbd className="text-[10px] font-mono-os px-1.5 py-0.5 rounded bg-white/10 opacity-60">
          ESC
        </kbd>
      </div>

      <div className="max-h-80 overflow-y-auto os-scroll p-2">
        {items.length === 0 ? (
          <p className="text-center text-xs opacity-60 py-8">
            No matching apps or projects found.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {items.map((item, idx) => {
              const IconComp = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => runItem(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition ${
                      isSelected
                        ? "bg-emerald-500/20 ring-1 ring-emerald-400/35"
                        : "hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.appId ? (
                        <AppIcon appId={item.appId} size="sm" />
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                          <IconComp size={15} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] opacity-60 truncate">
                          {item.group} • {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={14}
                      className={`shrink-0 transition-opacity ${
                        isSelected ? "opacity-90" : "opacity-0"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </dialog>
  );
}

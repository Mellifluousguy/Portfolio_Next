"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Search, Terminal, FolderKanban, Sparkles, Bell } from "lucide-react";
import { APPS, APP_MAP, WALLPAPERS } from "./osConfig";
import MenuBar from "./MenuBar";
import Dock from "./Dock";
import WindowFrame from "./WindowFrame";
import Spotlight from "./Spotlight";
import LockScreen from "./LockScreen";
import ContextMenu from "./ContextMenu";
import StickyNote from "./StickyNote";
import AppIcon from "./AppIcon";
import { sound } from "./soundEngine";
import ProjectsApp from "./apps/ProjectsApp";
import AboutApp from "./apps/AboutApp";
import TerminalApp from "./apps/TerminalApp";
import ContactApp from "./apps/ContactApp";
import ResumeApp from "./apps/ResumeApp";
import SnakeApp from "./apps/SnakeApp";
import TicTacToeApp from "./apps/TicTacToeApp";
import MusicApp from "./apps/MusicApp";

function createWindowState(appId, zIndex) {
  const def = APP_MAP[appId];
  return {
    id: appId,
    title: def.title,
    subtitle: def.subtitle,
    x: def.defaultX,
    y: def.defaultY,
    width: def.defaultWidth,
    height: def.defaultHeight,
    minimized: false,
    maximized: false,
    zIndex,
  };
}

const DEFAULT_ICON_POSITIONS = Object.fromEntries(
  APPS.map((app, i) => [app.id, { x: 20, y: 56 + i * 94 }])
);

const DEFAULT_NOTES = [
  {
    id: "welcome-note",
    x: 130,
    y: 440,
    text: "Hey! 👋 Right-click the desktop for more actions, press ⌘K for Spotlight, or open Terminal and try `sudo hire mohit`.",
  },
];

export default function MelliOS() {
  const [locked, setLocked] = useState(true);
  const [wallpaperId, setWallpaperId] = useState("aurora");
  const [windows, setWindows] = useState([]);
  const [topZ, setTopZ] = useState(20);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedDesktopIcon, setSelectedDesktopIcon] = useState(null);
  const [selectedProjectTitle, setSelectedProjectTitle] = useState(null);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [iconPositions, setIconPositions] = useState(DEFAULT_ICON_POSITIONS);
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 35 });

  const toastTimerRef = useRef(null);
  const wallpaper = WALLPAPERS[wallpaperId] || WALLPAPERS.aurora;
  const isLight = wallpaper.isLight;

  const showToast = useCallback((message) => {
    setToast(message);
    sound.playNotify();
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("mellios_unlocked") === "1") {
        setLocked(false);
      }
      const savedNotes = localStorage.getItem("mellios_notes");
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes);
        if (Array.isArray(parsed)) setNotes(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("mellios_notes", JSON.stringify(notes));
    } catch {}
  }, [notes]);

  // Open Projects & Music Player by default on desktop viewports
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      const projX = Math.max(120, Math.round((window.innerWidth - 860) / 2) - 40);
      const musicX = Math.max(140, window.innerWidth - 405);
      setWindows([
        {
          ...createWindowState("projects", 20),
          x: projX,
          y: 58,
        },
        {
          ...createWindowState("music", 21),
          x: musicX,
          y: Math.max(68, window.innerHeight - 545),
        },
      ]);
      setActiveWindowId("music");
      setTopZ(22);
    }
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Spotlight
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        sound.playClick();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleUnlock = useCallback(() => {
    setLocked(false);
    try {
      sessionStorage.setItem("mellios_unlocked", "1");
    } catch {}
  }, []);

  const handleLockScreen = useCallback(() => {
    setLocked(true);
    try {
      sessionStorage.removeItem("mellios_unlocked");
    } catch {}
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      sound.muted = next;
      return next;
    });
  }, []);

  const focusWindow = useCallback((id) => {
    setTopZ((z) => {
      const nextZ = z + 1;
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, zIndex: nextZ, minimized: false } : w
        )
      );
      return nextZ;
    });
    setActiveWindowId(id);
  }, []);

  const openApp = useCallback(
    (appId) => {
      if (!APP_MAP[appId]) return;
      sound.playOpen();
      setWindows((prev) => {
        const existing = prev.find((w) => w.id === appId);
        if (existing) {
          return prev;
        }
        const nextZ = topZ + 1;
        setTopZ(nextZ);
        setActiveWindowId(appId);
        return [...prev, createWindowState(appId, nextZ)];
      });
      focusWindow(appId);
    },
    [focusWindow, topZ]
  );

  const openProject = useCallback(
    (projectTitle) => {
      setSelectedProjectTitle(projectTitle);
      openApp("projects");
    },
    [openApp]
  );

  const closeWindow = useCallback((id) => {
    sound.playClose();
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((cur) => (cur === id ? null : cur));
  }, []);

  const minimizeWindow = useCallback((id) => {
    sound.playClick();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true } : w))
    );
    setActiveWindowId((cur) => (cur === id ? null : cur));
  }, []);

  const toggleMaximize = useCallback((id) => {
    sound.playClick();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))
    );
  }, []);

  const moveResizeWindow = useCallback((id, patch) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
    );
  }, []);

  const tileWindows = useCallback(() => {
    sound.playClick();
    setWindows((prev) =>
      prev.map((w, idx) => ({
        ...w,
        minimized: false,
        maximized: false,
        x: 120 + idx * 34,
        y: 54 + idx * 28,
        zIndex: 20 + idx,
      }))
    );
    showToast("Windows cascaded");
  }, [showToast]);

  const selectWallpaper = useCallback(
    (id) => {
      setWallpaperId(id);
      showToast(`Theme: ${WALLPAPERS[id]?.name || id}`);
    },
    [showToast]
  );

  const cycleWallpaper = useCallback(() => {
    const keys = Object.keys(WALLPAPERS);
    const nextIdx = (keys.indexOf(wallpaperId) + 1) % keys.length;
    selectWallpaper(keys[nextIdx]);
  }, [wallpaperId, selectWallpaper]);

  const resetDesktop = useCallback(() => {
    sound.playClose();
    setWindows([]);
    setActiveWindowId(null);
    setWallpaperId("aurora");
    setIconPositions(DEFAULT_ICON_POSITIONS);
    setNotes(DEFAULT_NOTES);
    showToast("Desktop reset");
  }, [showToast]);

  const startIconDrag = (appId) => (e) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    if (e.button !== 0) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = iconPositions[appId] || { x: 20, y: 56 };
    let moved = false;

    const onMove = (mv) => {
      const dx = mv.clientX - startX;
      const dy = mv.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      setIconPositions((prev) => ({
        ...prev,
        [appId]: {
          x: Math.max(8, Math.min(window.innerWidth - 96, orig.x + dx)),
          y: Math.max(44, Math.min(window.innerHeight - 160, orig.y + dy)),
        },
      }));
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const addStickyNote = useCallback(() => {
    const id = `note-${Date.now()}`;
    setNotes((prev) => [
      ...prev,
      {
        id,
        x: 240 + (prev.length % 4) * 28,
        y: 120 + (prev.length % 4) * 28,
        text: "",
      },
    ]);
    sound.playOpen();
  }, []);

  const activeWindow = windows.find(
    (w) => w.id === activeWindowId && !w.minimized
  );

  const renderAppBody = (appId) => {
    switch (appId) {
      case "projects":
        return (
          <ProjectsApp
            initialProjectTitle={selectedProjectTitle}
            isLight={isLight}
          />
        );
      case "about":
        return <AboutApp onOpenApp={openApp} isLight={isLight} />;
      case "terminal":
        return (
          <TerminalApp
            onOpenApp={openApp}
            onSelectWallpaper={selectWallpaper}
            wallpaperId={wallpaperId}
          />
        );
      case "contact":
        return <ContactApp isLight={isLight} />;
      case "resume":
        return <ResumeApp isLight={isLight} />;
      case "snake":
        return <SnakeApp isLight={isLight} />;
      case "tictactoe":
        return <TicTacToeApp isLight={isLight} />;
      case "music":
        return <MusicApp isLight={isLight} />;
      default:
        return null;
    }
  };

  return (
    <div
      style={wallpaper.bgStyle}
      onPointerMove={(e) => {
        setPointerPos({
          x: Math.round((e.clientX / window.innerWidth) * 100),
          y: Math.round((e.clientY / window.innerHeight) * 100),
        });
      }}
      onClick={() => {
        setSelectedDesktopIcon(null);
        setContextMenu(null);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      className={`relative h-dvh w-screen overflow-hidden transition-[background] duration-500 ${
        isLight ? "text-slate-900" : "text-slate-100"
      }`}
    >
      {/* Full-Bleed Parallax Wallpaper Image */}
      {wallpaper.image && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
            style={{
              transform: `scale(1.08) translate3d(${
                ((pointerPos.x - 50) / 50) * -18
              }px, ${((pointerPos.y - 50) / 50) * -14}px, 0)`,
            }}
            className="relative w-full h-full transition-transform duration-300 ease-out"
          >
            <Image
              src={wallpaper.image}
              alt={wallpaper.name}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-slate-950/35" />
        </div>
      )}

      {/* Live Cursor-Reactive Aurora Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pointerPos.x}% ${pointerPos.y}%, ${
            isLight ? "rgba(14, 165, 233, 0.16)" : "rgba(52, 211, 153, 0.14)"
          }, transparent 70%)`,
        }}
      />

      {/* Subtle Ambient Grid */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? "bg-[radial-gradient(rgba(15,23,42,0.08)_1px,transparent_1px)]"
            : "bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)]"
        } [background-size:28px_28px] opacity-40`}
      />

      {/* Top Menu Bar */}
      <MenuBar
        activeAppTitle={activeWindow?.title}
        wallpaperId={wallpaperId}
        onSelectWallpaper={selectWallpaper}
        onOpenSpotlight={() => setSpotlightOpen(true)}
        onOpenApp={openApp}
        onTileWindows={tileWindows}
        onResetDesktop={resetDesktop}
        onLockScreen={handleLockScreen}
        muted={muted}
        onToggleMute={toggleMute}
        isLight={isLight}
      />

      {/* Toast Notification Pill */}
      {toast && (
        <div
          role="status"
          className={`fixed top-12 right-4 z-[80] flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-medium backdrop-blur-2xl shadow-xl ${
            isLight
              ? "bg-white/85 border-slate-900/15 text-slate-900"
              : "bg-slate-900/85 border-white/15 text-slate-100"
          }`}
        >
          <Bell size={13} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Desktop Surface */}
      <div className="relative z-10 h-full pt-12 pb-22 px-4 sm:px-6 flex flex-col md:flex-row items-start justify-between md:justify-end gap-4 overflow-y-auto md:overflow-hidden os-scroll">
        {/* Mobile App Grid */}
        <div
          className="os-no-select grid grid-cols-4 gap-2.5 w-full md:hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/10 transition"
            >
              <AppIcon appId={app.id} size="md" />
              <span className="text-[11px] font-medium text-center leading-tight drop-shadow">
                {app.title}
              </span>
            </button>
          ))}
        </div>

        {/* Desktop Draggable Icons */}
        <div className="hidden md:block">
          {APPS.map((app) => {
            const pos = iconPositions[app.id] || { x: 20, y: 56 };
            const isSelected = selectedDesktopIcon === app.id;
            return (
              <button
                key={app.id}
                type="button"
                style={{ left: pos.x, top: pos.y }}
                onPointerDown={startIconDrag(app.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDesktopIcon(app.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  openApp(app.id);
                }}
                className={`os-no-select fixed flex flex-col items-center gap-1.5 p-2 rounded-2xl w-22 transition-colors ${
                  isSelected
                    ? isLight
                      ? "bg-slate-900/10 ring-1 ring-slate-900/20"
                      : "bg-white/15 ring-1 ring-white/25"
                    : "hover:bg-white/10"
                }`}
              >
                <AppIcon appId={app.id} size="md" />
                <span
                  className={`text-[11px] font-medium text-center leading-tight drop-shadow ${
                    isLight ? "text-slate-900" : "text-white"
                  }`}
                >
                  {app.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop / Mobile Welcome Glass Widget */}
        <aside
          className={`w-full md:w-80 md:mt-2 rounded-3xl border p-5 backdrop-blur-2xl shadow-2xl ${
            isLight
              ? "bg-white/60 border-slate-900/10 text-slate-900"
              : "bg-slate-950/45 border-white/15 text-slate-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-os uppercase tracking-wider text-emerald-400">
              <Sparkles size={12} />
              MelliOS 2.0
            </span>
            <span className="text-[11px] opacity-60 hidden md:inline">
              Right-click desktop
            </span>
            <span className="text-[11px] opacity-60 md:hidden">
              Tap any app
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight mt-2">
            Mohit Gupta
          </h1>
          <p className="text-xs sm:text-sm opacity-80 mt-1 leading-relaxed">
            Frontend &amp; Full-Stack Developer crafting interactive web apps,
            AI tools, and high-craft UIs.
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => openApp("projects")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              <FolderKanban size={13} />
              Projects
            </button>
            <button
              type="button"
              onClick={() => openApp("terminal")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                isLight
                  ? "border-slate-900/15 bg-white/60 hover:bg-white"
                  : "border-white/15 bg-white/10 hover:bg-white/20"
              }`}
            >
              <Terminal size={13} />
              Terminal
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setSpotlightOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                isLight
                  ? "border-slate-900/15 bg-white/60 hover:bg-white"
                  : "border-white/15 bg-white/10 hover:bg-white/20"
              }`}
            >
              <Search size={13} />
              ⌘K
            </button>
          </div>
        </aside>
      </div>

      {/* Desktop Sticky Notes */}
      {notes.map((note) => (
        <StickyNote
          key={note.id}
          note={note}
          isLight={isLight}
          onChange={(id, text) =>
            setNotes((prev) =>
              prev.map((n) => (n.id === id ? { ...n, text } : n))
            )
          }
          onMove={(id, pos) =>
            setNotes((prev) =>
              prev.map((n) => (n.id === id ? { ...n, ...pos } : n))
            )
          }
          onDelete={(id) => {
            sound.playClose();
            setNotes((prev) => prev.filter((n) => n.id !== id));
          }}
        />
      ))}

      {/* Open Application Windows */}
      {windows.map((win) => (
        <WindowFrame
          key={win.id}
          win={win}
          isFocused={activeWindowId === win.id}
          isLight={isLight}
          onFocus={focusWindow}
          onClose={closeWindow}
          onMinimize={minimizeWindow}
          onToggleMaximize={toggleMaximize}
          onMoveResize={moveResizeWindow}
        >
          {renderAppBody(win.id)}
        </WindowFrame>
      ))}

      {/* Right-Click Desktop Context Menu */}
      <ContextMenu
        position={contextMenu}
        isLight={isLight}
        onClose={() => setContextMenu(null)}
        onOpenApp={openApp}
        onAddNote={addStickyNote}
        onTileWindows={tileWindows}
        onCycleWallpaper={cycleWallpaper}
        onLockScreen={handleLockScreen}
      />

      {/* Bottom Floating Dock */}
      <Dock
        windows={windows}
        activeWindowId={activeWindowId}
        onOpenApp={openApp}
        isLight={isLight}
      />

      {/* Spotlight Command Palette */}
      <Spotlight
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        onOpenApp={openApp}
        onOpenProject={openProject}
        onSelectWallpaper={selectWallpaper}
        onTileWindows={tileWindows}
        isLight={isLight}
      />

      {/* Lock / Sign-In Boot Screen */}
      {locked && <LockScreen wallpaper={wallpaper} onUnlock={handleUnlock} />}
    </div>
  );
}

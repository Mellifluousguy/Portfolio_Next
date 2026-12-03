"use client";

import { useEffect, useRef, useState } from "react";
import projectsData from "../../../data/project.json";
import { WALLPAPERS } from "../osConfig";

const COMMAND_LIST = [
  "help",
  "whoami",
  "neofetch",
  "ls",
  "cat",
  "open",
  "theme",
  "date",
  "echo",
  "clear",
];

const INITIAL_LINES = [
  {
    type: "system",
    text: "Welcome to MelliOS v2.0 (zsh 5.9) — Type 'help' to see available commands.",
  },
];

export default function TerminalApp({ onOpenApp, onSelectWallpaper, wallpaperId }) {
  const [lines, setLines] = useState(INITIAL_LINES);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const pushLines = (newEntries) => {
    setLines((prev) => [...prev, ...newEntries]);
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    const entryCmd = { type: "cmd", text: trimmed };

    if (!trimmed) {
      pushLines([entryCmd]);
      return;
    }

    setHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const argStr = args.join(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        pushLines([
          entryCmd,
          {
            type: "out",
            text: [
              "Available commands:",
              "  whoami              Display developer profile",
              "  neofetch            System & stack info",
              "  ls                  List apps & projects",
              "  cat about.txt       Read bio summary",
              "  open <app>          Launch app (projects, about, contact, resume, snake, tictactoe, music)",
              "  theme <name>        Switch wallpaper (aurora, saffron, mint, daylight)",
              "  sudo hire mohit     Fast-track hiring protocol",
              "  clear               Clear terminal output",
            ].join("\n"),
          },
        ]);
        break;

      case "whoami":
        pushLines([
          entryCmd,
          {
            type: "out",
            text: "Mohit Gupta (@Mellifluousguy) — Frontend & Full-Stack Developer (India)",
          },
        ]);
        break;

      case "neofetch":
        pushLines([
          entryCmd,
          {
            type: "accent",
            text: [
              "  __  __      _ _ _  ___  ____  ",
              " |  \\/  | ___| | (_)/ _ \\/ ___| ",
              " | |\\/| |/ _ \\ | | | | | \\___ \\ ",
              " | |  | |  __/ | | | |_| |___) |",
              " |_|  |_|\\___|_|_|_|\\___/|____/ ",
              "",
              `  OS:       MelliOS 2.0 (Next.js 16 + React 19)`,
              `  Theme:    ${WALLPAPERS[wallpaperId]?.name || wallpaperId}`,
              `  Shell:    melli-zsh`,
              `  Stack:    Next.js, React, Tailwind v4, Three.js, Tauri`,
              `  Projects: ${projectsData.length} shipped`,
              `  Status:   Available for work`,
            ].join("\n"),
          },
        ]);
        break;

      case "ls":
        pushLines([
          entryCmd,
          {
            type: "out",
            text: [
              "apps/      projects  about  terminal  contact  resume  snake",
              "files/     about.txt  Mohit-CV.pdf",
              `projects/  ${projectsData.map((p) => p.title.replace(/\s+/g, "-")).join("  ")}`,
            ].join("\n"),
          },
        ]);
        break;

      case "cat":
        if (argStr === "about.txt") {
          pushLines([
            entryCmd,
            {
              type: "out",
              text: "BCA graduate & Frontend Developer passionate about interactive UI, React/Next.js, and turning ideas into crisp digital products.",
            },
          ]);
        } else {
          pushLines([
            entryCmd,
            { type: "err", text: `cat: ${argStr || "<file>"}: Try 'cat about.txt'` },
          ]);
        }
        break;

      case "open": {
        const target = argStr.toLowerCase();
        const valid = ["projects", "about", "terminal", "contact", "resume", "snake", "tictactoe", "music"];
        if (valid.includes(target)) {
          onOpenApp(target);
          pushLines([entryCmd, { type: "out", text: `Launching ${target}.app...` }]);
        } else {
          pushLines([
            entryCmd,
            {
              type: "err",
              text: `open: unknown app '${argStr}'. Valid: ${valid.join(", ")}`,
            },
          ]);
        }
        break;
      }

      case "theme": {
        const target = argStr.toLowerCase();
        if (WALLPAPERS[target]) {
          onSelectWallpaper(target);
          pushLines([
            entryCmd,
            { type: "out", text: `Wallpaper switched to ${WALLPAPERS[target].name}.` },
          ]);
        } else {
          pushLines([
            entryCmd,
            {
              type: "err",
              text: `Usage: theme <${Object.keys(WALLPAPERS).join("|")}>`,
            },
          ]);
        }
        break;
      }

      case "sudo":
        if (argStr.toLowerCase().includes("hire")) {
          onOpenApp("contact");
          pushLines([
            entryCmd,
            {
              type: "accent",
              text: "Access granted! Opening Mail.app — let's build something awesome together.",
            },
          ]);
        } else {
          pushLines([
            entryCmd,
            { type: "err", text: "Nice try! Only 'sudo hire mohit' is permitted." },
          ]);
        }
        break;

      case "date":
        pushLines([entryCmd, { type: "out", text: new Date().toString() }]);
        break;

      case "echo":
        pushLines([entryCmd, { type: "out", text: argStr }]);
        break;

      case "clear":
        setLines([]);
        break;

      default:
        pushLines([
          entryCmd,
          {
            type: "err",
            text: `zsh: command not found: ${cmd}. Type 'help' for commands.`,
          },
        ]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      if (history[next] !== undefined) {
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = histIdx - 1;
      if (next < 0) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(next);
        setInput(history[next] || "");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMAND_LIST.find((c) => c.startsWith(input.trim()));
      if (match) setInput(match + " ");
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="min-h-full bg-slate-950/95 text-slate-100 p-4 font-mono-os text-xs sm:text-[13px] leading-relaxed cursor-text"
    >
      <div className="flex flex-col gap-2">
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap break-words">
            {line.type === "cmd" ? (
              <div>
                <span className="text-emerald-400">melli@os</span>
                <span className="text-slate-500">:</span>
                <span className="text-sky-400">~</span>
                <span className="text-slate-400">$ </span>
                <span>{line.text}</span>
              </div>
            ) : line.type === "err" ? (
              <span className="text-rose-400">{line.text}</span>
            ) : line.type === "accent" ? (
              <span className="text-emerald-300">{line.text}</span>
            ) : line.type === "system" ? (
              <span className="text-slate-400">{line.text}</span>
            ) : (
              <span className="text-slate-200">{line.text}</span>
            )}
          </div>
        ))}

        {/* Active Prompt */}
        <div className="flex items-center">
          <span className="text-emerald-400 shrink-0">melli@os</span>
          <span className="text-slate-500 shrink-0">:</span>
          <span className="text-sky-400 shrink-0">~</span>
          <span className="text-slate-400 shrink-0 mr-1.5">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal command input"
            className="w-full bg-transparent outline-none text-slate-100 caret-emerald-400"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

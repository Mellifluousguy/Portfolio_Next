"use client";

import {
  FolderKanban,
  User,
  Terminal,
  Mail,
  FileText,
  Gamepad2,
  Grid3X3,
  Music,
} from "lucide-react";
import { APP_MAP } from "./osConfig";

const ICON_COMPONENTS = {
  projects: FolderKanban,
  about: User,
  terminal: Terminal,
  contact: Mail,
  resume: FileText,
  snake: Gamepad2,
  tictactoe: Grid3X3,
  music: Music,
};

export default function AppIcon({ appId, size = "md" }) {
  const app = APP_MAP[appId];
  const Icon = ICON_COMPONENTS[appId] || FolderKanban;

  const sizeClasses = {
    xs: "w-5 h-5 rounded-md",
    sm: "w-7 h-7 rounded-lg",
    md: "w-11 h-11 rounded-2xl",
    lg: "w-14 h-14 rounded-2xl",
  };

  const iconSizes = {
    xs: 12,
    sm: 15,
    md: 22,
    lg: 28,
  };

  return (
    <div
      className={`${sizeClasses[size]} bg-gradient-to-br ${
        app?.gradient || "from-slate-600 to-slate-800"
      } flex items-center justify-center text-white shadow-lg ring-1 ring-white/25 shrink-0`}
    >
      <Icon size={iconSizes[size]} strokeWidth={2} />
    </div>
  );
}

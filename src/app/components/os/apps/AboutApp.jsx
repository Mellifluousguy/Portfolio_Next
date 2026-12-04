"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Code2,
  Cpu,
  Globe,
  Sparkles,
  GraduationCap,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

const SKILLS = [
  "Next.js",
  "React.js",
  "TypeScript",
  "Tailwind CSS",
  "Framer Motion",
  "Three.js / R3F",
  "Redux",
  "Supabase",
  "Tauri 2.0",
  "Python / Flask",
  "Git & GitHub",
  "Figma",
  "Vercel",
  "Performance Optimization",
];

const HIGHLIGHTS = [
  {
    icon: Code2,
    title: "Frontend Engineering",
    desc: "Crafting responsive, 60fps interfaces with React, Next.js, and modern CSS.",
  },
  {
    icon: Cpu,
    title: "AI & Desktop Apps",
    desc: "Building native-speed tools with Tauri 2.0, Rust, and speech/AI APIs.",
  },
  {
    icon: Globe,
    title: "Full-Stack Delivery",
    desc: "Shipping end-to-end products with MERN, Flask, Socket.io, and Supabase.",
  },
];

export default function AboutApp({ onOpenApp, isLight }) {
  const [tab, setTab] = useState("overview");

  const borderCol = isLight ? "border-slate-900/10" : "border-white/10";
  const cardBg = isLight ? "bg-slate-900/[0.04]" : "bg-white/[0.04]";

  return (
    <div className="p-5 md:p-6 flex flex-col gap-5">
      {/* System Header Card */}
      <div
        className={`flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl border ${borderCol} ${cardBg}`}
      >
        <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 ring-2 ring-emerald-400/40 shadow-lg">
          <Image
            src="/profile.png"
            alt="Mohit Gupta"
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl font-bold tracking-tight">Mohit Gupta</h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-os bg-emerald-500/20 text-emerald-400 border border-emerald-400/30">
              @Mellifluousguy
            </span>
          </div>
          <p className="text-xs sm:text-sm opacity-80 mt-1">
            Frontend &amp; Full-Stack Developer • BCA Graduate
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-2.5 text-[11px] opacity-70">
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} className="text-emerald-400" /> India
            </span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap size={12} className="text-sky-400" /> Bachelor of
              Computer Applications
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenApp("resume")}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition shrink-0"
        >
          View CV
          <ArrowUpRight size={13} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 border-b pb-2 border-white/10">
        {[
          { id: "overview", label: "Overview" },
          { id: "skills", label: "Tech Stack" },
          { id: "focus", label: "What I Offer" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === item.id
                ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30"
                : "hover:bg-white/10 opacity-75"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      {tab === "overview" && (
        <div className="flex flex-col gap-3 text-xs sm:text-sm leading-relaxed">
          <p className="opacity-90">
            Every line of code I write serves a purpose — to design, develop,
            and deliver powerful digital experiences that users love. I enjoy
            turning complex ideas into fast, accessible, and interactive web
            products that solve real-world problems.
          </p>
          <p className="opacity-85">
            With a passion for full-stack development, I work across the
            frontend and backend, building intuitive user interfaces, developing
            robust APIs, managing databases, and integrating features that bring
            ideas to life. I believe good development goes beyond making things
            work — it&apos;s about writing clean, maintainable code, solving
            problems efficiently, and continuously improving the user
            experience.
          </p>
          <p className="opacity-85">
            I&apos;m always exploring new technologies, experimenting with
            ideas, and challenging myself to build better, smarter, and more
            scalable digital solutions.
          </p>
          <div
            className={`p-3.5 rounded-xl border ${borderCol} ${cardBg} flex items-center justify-between gap-3 mt-1`}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs">
                Currently open to Frontend / Full-Stack roles &amp; freelance
                builds.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp("contact")}
              className="text-xs font-semibold text-emerald-400 hover:underline shrink-0"
            >
              Say hi →
            </button>
          </div>
        </div>
      )}

      {tab === "skills" && (
        <div className="flex flex-wrap gap-2">
          {SKILLS.map((skill) => (
            <span
              key={skill}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono-os border ${borderCol} ${cardBg}`}
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {tab === "focus" && (
        <div className="grid sm:grid-cols-3 gap-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`p-3.5 rounded-xl border ${borderCol} ${cardBg} flex flex-col gap-2`}
              >
                <Icon size={18} className="text-emerald-400" />
                <h3 className="text-xs font-semibold">{item.title}</h3>
                <p className="text-[11px] opacity-75 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

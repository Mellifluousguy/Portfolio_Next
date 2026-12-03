"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ExternalLink, Github, Search, Layers } from "lucide-react";
import projectsData from "../../../data/project.json";

const CATEGORIES = [
  { id: "all", label: "All Projects" },
  { id: "fullstack", label: "Full-Stack" },
  { id: "ai", label: "AI & Desktop" },
  { id: "frontend", label: "Frontend UI" },
];

function matchesCategory(project, category) {
  if (category === "all") return true;
  const joined = project.tech.join(" ").toLowerCase();
  if (category === "ai") {
    return joined.includes("tauri") || joined.includes("rust") || joined.includes("deepgram");
  }
  if (category === "fullstack") {
    return (
      joined.includes("flask") ||
      joined.includes("mern") ||
      joined.includes("socket") ||
      joined.includes("python")
    );
  }
  return !joined.includes("tauri") && !joined.includes("flask") && !joined.includes("mern");
}

export default function ProjectsApp({ initialProjectTitle, isLight }) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedTitle, setSelectedTitle] = useState(
    initialProjectTitle || projectsData[0]?.title
  );

  useEffect(() => {
    if (initialProjectTitle) {
      setCategory("all");
      setSearch("");
      setSelectedTitle(initialProjectTitle);
    }
  }, [initialProjectTitle]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectsData.filter((p) => {
      if (!matchesCategory(p, category)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  const activeProject =
    filtered.find((p) => p.title === selectedTitle) || filtered[0] || null;

  const borderCol = isLight ? "border-slate-900/10" : "border-white/10";
  const cardBg = isLight ? "bg-slate-900/[0.04]" : "bg-white/[0.04]";

  return (
    <div className="flex flex-col md:flex-row h-full min-h-[420px]">
      {/* Sidebar */}
      <aside
        className={`w-full md:w-52 shrink-0 border-b md:border-b-0 md:border-r p-3 flex flex-col gap-3 ${borderCol}`}
      >
        <div
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${borderCol} ${cardBg}`}
        >
          <Search size={13} className="opacity-60 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter..."
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-50"
          />
        </div>

        <div className="flex md:flex-col gap-1 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left whitespace-nowrap transition ${
                category === cat.id
                  ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30"
                  : "hover:bg-white/10 opacity-80"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="hidden md:flex flex-col gap-1 mt-auto pt-3 border-t border-white/10 text-[11px] opacity-60">
          <div className="flex items-center gap-1.5">
            <Layers size={12} />
            <span>{projectsData.length} shipped projects</span>
          </div>
        </div>
      </aside>

      {/* Main Split: List + Detail */}
      <div className="flex-1 grid lg:grid-cols-[1fr_1.15fr] min-h-0">
        {/* Project List */}
        <div
          className={`p-3 overflow-y-auto os-scroll border-b lg:border-b-0 lg:border-r ${borderCol}`}
        >
          {filtered.length === 0 ? (
            <p className="text-xs opacity-60 text-center py-10">
              No projects match &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {filtered.map((project) => {
                const isSelected = activeProject?.title === project.title;
                return (
                  <button
                    key={project.title}
                    type="button"
                    onClick={() => setSelectedTitle(project.title)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl text-left border transition ${
                      isSelected
                        ? "bg-emerald-500/15 border-emerald-400/40"
                        : `${cardBg} ${borderCol} hover:bg-white/10`
                    }`}
                  >
                    <div className="relative w-14 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-800">
                      <Image
                        src={project.img}
                        alt={project.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-semibold truncate">
                        {project.title}
                      </h3>
                      <p className="text-[11px] opacity-65 truncate">
                        {project.tech.slice(0, 3).join(" • ")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Project Detail */}
        <div className="p-4 md:p-5 overflow-y-auto os-scroll flex flex-col gap-4">
          {activeProject ? (
            <>
              <div
                className={`relative w-full aspect-video rounded-xl overflow-hidden border ${borderCol} bg-slate-900`}
              >
                <Image
                  src={activeProject.img}
                  alt={activeProject.title}
                  fill
                  sizes="(max-width: 768px) 90vw, 420px"
                  className="object-cover"
                />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  {activeProject.title}
                </h2>
                <p className="text-xs sm:text-sm opacity-80 leading-relaxed mt-1.5">
                  {activeProject.desc}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeProject.tech.map((t) => (
                  <span
                    key={t}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono-os border ${borderCol} ${cardBg}`}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1 mt-auto">
                {activeProject.live && (
                  <a
                    href={activeProject.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
                  >
                    <ExternalLink size={14} />
                    Live Preview
                  </a>
                )}
                {activeProject.code && (
                  <a
                    href={activeProject.code}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border ${borderCol} ${cardBg} hover:bg-white/15 transition`}
                  >
                    <Github size={14} />
                    Source Code
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="m-auto text-xs opacity-60">
              Select a project to inspect details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

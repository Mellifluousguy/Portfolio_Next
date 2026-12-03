"use client";

import { X, GripHorizontal } from "lucide-react";

export default function StickyNote({
  note,
  onChange,
  onMove,
  onDelete,
  isLight,
}) {
  const startDrag = (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = note.x;
    const origY = note.y;

    const onMoveEvt = (mv) => {
      onMove(note.id, {
        x: Math.max(8, Math.min(window.innerWidth - 220, origX + mv.clientX - startX)),
        y: Math.max(44, Math.min(window.innerHeight - 180, origY + mv.clientY - startY)),
      });
    };

    const onUpEvt = () => {
      window.removeEventListener("pointermove", onMoveEvt);
      window.removeEventListener("pointerup", onUpEvt);
    };

    window.addEventListener("pointermove", onMoveEvt);
    window.addEventListener("pointerup", onUpEvt);
  };

  return (
    <div
      style={{ left: note.x, top: note.y }}
      onClick={(e) => e.stopPropagation()}
      className={`hidden md:flex fixed z-[15] w-56 flex-col rounded-2xl border backdrop-blur-xl shadow-xl overflow-hidden ${
        isLight
          ? "bg-amber-100/85 border-amber-400/50 text-slate-900"
          : "bg-amber-300/15 border-amber-300/30 text-amber-50"
      }`}
    >
      <div
        onPointerDown={startDrag}
        className="os-no-select flex items-center justify-between px-3 py-1.5 bg-amber-400/20 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-semibold opacity-80">
          <GripHorizontal size={13} />
          <span>Sticky Note</span>
        </div>
        <button
          type="button"
          onClick={() => onDelete(note.id)}
          aria-label="Delete sticky note"
          className="p-0.5 rounded hover:bg-black/15 transition"
        >
          <X size={12} />
        </button>
      </div>
      <textarea
        value={note.text}
        onChange={(e) => onChange(note.id, e.target.value)}
        rows={4}
        placeholder="Write a note..."
        className="w-full bg-transparent p-3 text-xs leading-relaxed outline-none resize-none placeholder:opacity-50"
      />
    </div>
  );
}

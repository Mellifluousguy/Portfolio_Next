"use client";

import { useState } from "react";
import { Mail, Github, Linkedin, Instagram, Copy, Check, Send } from "lucide-react";

const SOCIALS = [
  {
    label: "GitHub",
    handle: "@mellifluousguy",
    href: "https://github.com/mellifluousguy",
    icon: Github,
  },
  {
    label: "LinkedIn",
    handle: "in/mellifluousguy",
    href: "https://linkedin.com/in/mellifluousguy",
    icon: Linkedin,
  },
  {
    label: "Instagram",
    handle: "@mellifluousguy_",
    href: "https://instagram.com/mellifluousguy_",
    icon: Instagram,
  },
];

export default function ContactApp({ isLight }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText("mohitdeveloperg@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const borderCol = isLight ? "border-slate-900/10" : "border-white/10";
  const cardBg = isLight ? "bg-slate-900/[0.04]" : "bg-white/[0.04]";
  const inputClasses = `w-full px-3 py-2 rounded-xl border text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-400/40 transition ${borderCol} ${
    isLight ? "bg-white/70 text-slate-900" : "bg-slate-900/60 text-slate-100"
  }`;

  return (
    <div className="p-5 md:p-6 grid md:grid-cols-[1.25fr_1fr] gap-5">
      {/* Compose Form */}
      <form
        action={process.env.NEXT_PUBLIC_CONTACT_SITE_LINK}
        method="POST"
        encType="multipart/form-data"
        className={`flex flex-col gap-3 p-4 rounded-2xl border ${borderCol} ${cardBg}`}
      >
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <span className="text-xs font-semibold">New Message</span>
          <span className="text-[11px] opacity-60">To: Mohit Gupta</span>
        </div>

        <label className="flex flex-col gap-1 text-xs">
          <span className="opacity-75">Your Name</span>
          <input
            type="text"
            name="name"
            required
            placeholder="Alex Rivera"
            className={inputClasses}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs">
          <span className="opacity-75">Your Email</span>
          <input
            type="email"
            name="email"
            required
            placeholder="alex@company.com"
            className={inputClasses}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs">
          <span className="opacity-75">Message</span>
          <textarea
            name="message"
            required
            rows={4}
            placeholder="Let's build something together..."
            className={`${inputClasses} resize-none`}
          />
        </label>

        <button
          type="submit"
          className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
        >
          <Send size={14} />
          Send Message
        </button>
      </form>

      {/* Direct Channels */}
      <div className="flex flex-col gap-3">
        <div className={`p-4 rounded-2xl border ${borderCol} ${cardBg}`}>
          <p className="text-xs font-semibold mb-2">Direct Email</p>
          <div className="flex items-center justify-between gap-2">
            <a
              href="mailto:mohitdeveloperg@gmail.com"
              className="flex items-center gap-2 text-xs text-emerald-400 hover:underline truncate"
            >
              <Mail size={14} className="shrink-0" />
              <span className="truncate">mohitdeveloperg@gmail.com</span>
            </a>
            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copy email address"
              className="p-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
              title="Copy email"
            >
              {copied ? (
                <Check size={14} className="text-emerald-400" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${borderCol} ${cardBg} flex flex-col gap-2`}>
          <p className="text-xs font-semibold mb-1">Connect</p>
          {SOCIALS.map((s) => {
            const Icon = s.icon;
            return (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 transition text-xs"
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <Icon size={15} />
                  {s.label}
                </span>
                <span className="opacity-60 font-mono-os text-[11px]">
                  {s.handle}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

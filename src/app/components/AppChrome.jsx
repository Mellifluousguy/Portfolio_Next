"use client";

import { usePathname } from "next/navigation";
import NavBar from "./navbar";

export default function AppChrome({ children }) {
  const pathname = usePathname();
  const isOSHome = pathname === "/";

  if (isOSHome) {
    return <main className="h-dvh w-screen overflow-hidden">{children}</main>;
  }

  return (
    <div className="min-h-screen animate-[glow_5s_infinite_alternate]">
      <NavBar />
      <div className="w-full mx-auto max-w-[1440px]">{children}</div>
    </div>
  );
}

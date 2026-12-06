"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShieldCheck } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPortal =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/paciente") ||
    pathname.startsWith("/admin");

  return (
    <header className="shrink-0 h-14 border-b border-blue-100 bg-white/95 backdrop-blur-md z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-pink-500 flex items-center justify-center text-white font-bold shadow-sm text-sm">
            🦷
          </div>
          <div>
            <span className="font-extrabold text-blue-950 tracking-tight text-base block leading-none">
              OdontoCare
            </span>
            <span className="text-[10px] text-pink-600 font-semibold">
              Clínica Odontológica Integral
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              isHome
                ? "bg-blue-600 text-white shadow-xs"
                : "text-blue-900 hover:bg-blue-50"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </Link>

          <Link
            href="/portal"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              isPortal
                ? "bg-pink-500 text-white shadow-xs"
                : "bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Portal (Paciente / Admin)</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

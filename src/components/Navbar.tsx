"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Home } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPortal =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/paciente") ||
    pathname.startsWith("/admin");

  return (
    <header className="shrink-0 z-40 px-4 sm:px-8 pt-4 pb-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Official Clinic Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-emanuel25.png"
            alt="Centro Odontológico Emanuel.25 - Dra. Maria Elena Bello"
            className="h-11 sm:h-12 w-auto object-contain rounded-lg bg-white/90 px-1.5 py-0.5 shadow-2xs"
          />
        </Link>

        {/* Floating White Pill Navigation (VioCare Style) */}
        <nav className="flex items-center gap-1 sm:gap-2 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full px-3 sm:px-5 py-1.5 shadow-sm">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-full transition-colors ${
              isHome
                ? "text-cyan-600 bg-cyan-50"
                : "text-slate-600 hover:text-cyan-600"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <Link
            href="/portal"
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full transition-all ${
              isPortal
                ? "bg-pink-400 text-white shadow-xs"
                : "bg-gradient-to-r from-sky-200 to-pink-200 hover:opacity-95 text-slate-800"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>AGENDA TU CITA</span>
          </Link>
        </nav>

        <div className="hidden md:block w-28" />
      </div>
    </header>
  );
}

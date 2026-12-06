"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, ChevronDown, Home, Menu, X } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";
  const isPortal =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/paciente") ||
    pathname.startsWith("/admin");

  return (
    <header className="shrink-0 z-40 px-3 sm:px-8 pt-2.5 sm:pt-4 pb-1.5 sm:pb-2 relative">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Official Clinic Logo */}
        <Link href="/" className="flex items-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-emanuel25.png"
            alt="Centro Odontológico Emanuel.25 - Dra. Maria Elena Bello"
            className="h-10 sm:h-12 w-auto max-w-[200px] sm:max-w-none object-contain rounded-lg bg-white/95 px-1.5 py-0.5 shadow-2xs"
          />
        </Link>

        {/* Desktop / Tablet Pill Navigation */}
        <nav className="hidden sm:flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full px-5 py-1.5 shadow-sm shrink-0">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3.5 py-1.5 rounded-full transition-colors ${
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
            className={`inline-flex items-center gap-1.5 text-sm font-bold px-4 py-1.5 rounded-full transition-all whitespace-nowrap ${
              isPortal
                ? "bg-pink-400 text-white shadow-xs"
                : "bg-gradient-to-r from-sky-200 to-pink-200 hover:opacity-95 text-slate-800"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>AGENDA TU CITA</span>
          </Link>
        </nav>

        {/* Mobile Dropdown Toggle Button */}
        <div className="sm:hidden relative">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Abrir menú"
            className="inline-flex items-center gap-1.5 bg-white/95 border border-sky-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-full shadow-sm"
          >
            {mobileOpen ? <X className="w-4 h-4 text-pink-500" /> : <Menu className="w-4 h-4 text-cyan-600" />}
            <span>Menú</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                mobileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Mobile Dropdown List */}
          {mobileOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white/95 backdrop-blur-md border border-sky-100 rounded-2xl shadow-xl p-2 flex flex-col gap-1.5 z-50">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  isHome
                    ? "bg-cyan-50 text-cyan-700"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>

              <Link
                href="/portal"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isPortal
                    ? "bg-pink-400 text-white"
                    : "bg-gradient-to-r from-sky-200 to-pink-200 text-slate-900"
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>AGENDA TU CITA</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

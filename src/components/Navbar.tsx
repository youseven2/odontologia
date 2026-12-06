"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CLINIC_INFO } from "@/lib/dental-constants";
import {
  CalendarCheck,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPortal =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/paciente") ||
    pathname.startsWith("/admin");

  return (
    <header className="shrink-0 z-40">
      {/* Top Utility Bar (DentCo style in soft pastel blue) */}
      <div className="bg-sky-400/90 text-slate-900 text-[11px] font-semibold px-4 sm:px-8 h-8 flex items-center justify-between">
        <div className="flex items-center gap-4 truncate">
          <span className="inline-flex items-center gap-1.5 shrink-0">
            <Phone className="w-3 h-3" />
            {CLINIC_INFO.phone}
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 truncate">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{CLINIC_INFO.address}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
            <Mail className="w-3 h-3" />
            {CLINIC_INFO.email}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`https://wa.me/${CLINIC_INFO.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="w-5 h-5 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-sky-700 transition-colors"
            title="WhatsApp"
          >
            <MessageCircle className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="bg-white border-b border-emerald-100 h-14 px-4 sm:px-8 flex items-center justify-between gap-4 shadow-2xs">
        <Link href="/" className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 36 36"
            className="w-8 h-8 text-sky-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              d="M11 7C7.5 7 5 10 5 14c0 5 3 9 4.5 14 .8 2.5 2.5 2.5 3.3.2L16 20l3.2 8.2c.8 2.3 2.5 2.3 3.3-.2C24 23 27 19 27 14c0-4-2.5-7-6-7-2.2 0-3.8 1.1-5 2.2C14.8 8.1 13.2 7 11 7Z"
              fill="#f0f9ff"
            />
          </svg>
          <div>
            <span className="font-extrabold text-slate-800 tracking-tight text-xl leading-none block">
              Odonto<span className="text-sky-500">Care</span>
            </span>
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">
              tu mejor cuidado dental
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors ${
              isHome
                ? "text-sky-700 bg-sky-50"
                : "text-slate-600 hover:text-sky-600"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <Link
            href="/portal"
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-4 py-2 rounded-xl transition-all shadow-xs ${
              isPortal
                ? "bg-pink-300 text-slate-900"
                : "bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>AGENDA TU CITA</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

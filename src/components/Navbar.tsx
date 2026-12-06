"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ShieldCheck, Sparkles, UserCheck } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const navLink = (href: string, label: string, icon: React.ReactNode) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
          active
            ? "bg-teal-600 text-white shadow-sm"
            : "text-slate-600 hover:text-teal-700 hover:bg-teal-50"
        }`}
      >
        {icon}
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-bold shadow-sm">
            🦷
          </div>
          <div>
            <span className="font-bold text-slate-900 tracking-tight text-lg block leading-none">
              OdontoCare
            </span>
            <span className="text-[11px] text-teal-700 font-medium">
              Sistema Odontológico
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {navLink("/", "Inicio y Trabajos", <Sparkles className="w-4 h-4" />)}
          {navLink("/paciente", "Portal Paciente", <UserCheck className="w-4 h-4" />)}
          {navLink("/paciente?tab=agendar", "Agendar Cita", <Calendar className="w-4 h-4" />)}
          {navLink("/admin", "Consultorio (Admin)", <ShieldCheck className="w-4 h-4" />)}
        </nav>
      </div>
    </header>
  );
}

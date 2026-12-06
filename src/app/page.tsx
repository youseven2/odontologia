"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useClinic } from "@/context/ClinicContext";
import { CLINIC_INFO } from "@/lib/dental-constants";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const SPECIALTIES = [
  "Todos",
  "Estética Dental",
  "Implantología",
  "Ortodoncia",
  "Endodoncia",
  "Rehabilitación Oral",
] as const;

export default function HomePage() {
  const { db } = useClinic();
  const [filter, setFilter] = useState<string>("Todos");

  const works =
    filter === "Todos"
      ? db.showcaseWorks
      : db.showcaseWorks.filter((w) => w.specialty === filter);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_#2dd4bf,_transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Plataforma Odontológica Digital 24/7
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Tu sonrisa en manos expertas, con{" "}
              <span className="text-teal-300">historial clínico y citas en línea</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
              Consulta tu odontograma interactivo con tu número de cédula o Gmail,
              agenda tu cita por hora, sincronízala con Google Calendar, descarga tus
              presupuestos y recibos en PDF y gestiona tus pagos fácilmente.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/paciente"
                className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg transition-all"
              >
                <Stethoscope className="w-5 h-5" />
                Consultar mi Historial (Cédula / Gmail)
              </Link>
              <Link
                href="/paciente?tab=agendar"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-5 py-3.5 rounded-xl transition-all"
              >
                <CalendarCheck className="w-5 h-5" />
                Solicitar Cita
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 text-teal-200 hover:text-white px-4 py-3.5 text-sm font-medium"
              >
                <ShieldCheck className="w-4 h-4" />
                Acceso Consultorio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-2">
              <Stethoscope className="w-7 h-7 text-teal-300" />
              <h3 className="font-bold text-white">Odontograma Visual</h3>
              <p className="text-xs text-slate-300">
                Identifica cada pieza dental a reparar, su diagnóstico y avance.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-2">
              <CalendarCheck className="w-7 h-7 text-cyan-300" />
              <h3 className="font-bold text-white">Agenda + Gmail</h3>
              <p className="text-xs text-slate-300">
                Citas ordenadas por hora con sincronización directa a Google Calendar.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-2">
              <FileText className="w-7 h-7 text-emerald-300" />
              <h3 className="font-bold text-white">Presupuestos PDF</h3>
              <p className="text-xs text-slate-300">
                Descarga tus cotizaciones, órdenes y recibos oficiales en PDF.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-2">
              <CreditCard className="w-7 h-7 text-amber-300" />
              <h3 className="font-bold text-white">Pagos y Abonos</h3>
              <p className="text-xs text-slate-300">
                Gestiona el pago de tu presupuesto en cuotas o de contado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Completed Dental Works Showcase */}
      <section id="trabajos" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Portafolio Clínico
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Trabajos Realizados
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Casos reales documentados por nuestro equipo de especialistas en estética,
              implantología, ortodoncia y rehabilitación oral.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SPECIALTIES.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setFilter(sp)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === sp
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {works.map((work) => (
            <article
              key={work.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div
                className={`bg-gradient-to-r ${work.accentColor} p-5 text-white flex items-center justify-between`}
              >
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full mb-2">
                    {work.specialty}
                  </span>
                  <h3 className="text-lg font-bold leading-snug">{work.title}</h3>
                </div>
                <div className="text-right text-xs bg-black/15 px-3 py-2 rounded-xl shrink-0">
                  <div className="font-bold">{work.teethInvolved}</div>
                  <div className="opacity-85">Paciente {work.patientInitials}</div>
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <p className="text-sm text-slate-700">{work.summary}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                    <span className="font-bold text-rose-800 block mb-1">
                      Diagnóstico Inicial (Antes)
                    </span>
                    <p className="text-rose-900/80">{work.beforeNote}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <span className="font-bold text-emerald-800 flex items-center gap-1 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resultado Clínico (Después)
                    </span>
                    <p className="text-emerald-900/80">{work.afterNote}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    Duración: <strong className="text-slate-700">{work.duration}</strong>
                  </span>
                  <Link
                    href="/paciente?tab=agendar"
                    className="text-teal-700 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Solicitar evaluación <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h4 className="font-bold text-white text-base mb-2">{CLINIC_INFO.name}</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              {CLINIC_INFO.tagline}. Atención personalizada con historia clínica
              digital, odontograma interactivo y recordatorios automáticos.
            </p>
          </div>
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-white text-sm mb-2">Contacto y Ubicación</h4>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
              {CLINIC_INFO.address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-400 shrink-0" />
              {CLINIC_INFO.phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              {CLINIC_INFO.email}
            </p>
          </div>
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-white text-sm mb-2">Horarios y WhatsApp</h4>
            <p>{CLINIC_INFO.hours}</p>
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(
                "Hola, deseo información sobre una cita odontológica."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

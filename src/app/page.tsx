"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useClinic } from "@/context/ClinicContext";
import { CLINIC_INFO } from "@/lib/dental-constants";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Pause,
  Percent,
  Phone,
  Play,
  Sparkles,
} from "lucide-react";

type CarouselFilter = "todos" | "trabajos" | "descuentos";

export default function HomePage() {
  const { db } = useClinic();
  const [filter, setFilter] = useState<CarouselFilter>("todos");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const slides = useMemo(() => {
    const workSlides = db.showcaseWorks.map((w) => ({
      kind: "trabajo" as const,
      id: w.id,
      badge: w.specialty,
      title: w.title,
      subtitle: `${w.teethInvolved} • Paciente ${w.patientInitials}`,
      description: w.summary,
      detailA: `Antes: ${w.beforeNote}`,
      detailB: `Después: ${w.afterNote}`,
      footer: `Duración: ${w.duration}`,
      imageUrl: w.imageUrl,
    }));

    const discountSlides = db.discounts.map((d) => ({
      kind: "descuento" as const,
      id: d.id,
      badge: d.badge,
      title: d.title,
      subtitle: `${d.specialty} • Promoción Activa`,
      description: d.description,
      detailA: "Aplica al agendar desde el Portal del Paciente",
      detailB: "Cotización y reserva en línea sin costo adicional",
      footer: `Válido hasta: ${d.validUntil}`,
      imageUrl: d.imageUrl,
    }));

    if (filter === "trabajos") return workSlides;
    if (filter === "descuentos") return discountSlides;
    // Interleave trabajos and descuentos
    const mixed = [];
    const max = Math.max(workSlides.length, discountSlides.length);
    for (let i = 0; i < max; i++) {
      if (discountSlides[i]) mixed.push(discountSlides[i]);
      if (workSlides[i]) mixed.push(workSlides[i]);
    }
    return mixed;
  }, [db.showcaseWorks, db.discounts, filter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [filter]);

  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPlaying, slides.length]);

  const currentSlide = slides[activeIndex] ?? slides[0];

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-gradient-to-br from-white via-emerald-50/80 to-teal-100/70">
      <Navbar />

      {/* Main Single-Window Viewport */}
      <main className="flex-1 overflow-hidden max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100/90 border border-pink-200 text-pink-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Odontología Digital • Pastel & Bienestar
            </span>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight">
              Tu sonrisa cuidada con{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-400">
                precisión y calidez
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Accede al <strong>Portal Único</strong> para validar tu perfil como{" "}
              <span className="text-sky-600 font-semibold">Paciente</span> (historial,
              odontograma, cotizaciones, pagos y agenda verde/rojo) o{" "}
              <span className="text-pink-500 font-semibold">Administrador</span> del
              consultorio.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-bold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-all"
              >
                AGENDA TU CITA
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(
                  "Hola, deseo información sobre citas y promociones."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-white border border-sky-200 hover:border-pink-300 text-slate-800 font-semibold px-4 py-2.5 rounded-xl text-sm shadow-xs"
              >
                <MessageCircle className="w-4 h-4 text-pink-400" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Right Rotating Carousel Column */}
          <div className="lg:col-span-7 bg-white/95 border border-emerald-100 rounded-3xl p-5 shadow-md flex flex-col justify-between h-[430px] sm:h-[450px]">
            {/* Carousel Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "todos", label: "Todo (Rotativo)" },
                    { id: "trabajos", label: "Trabajos Realizados" },
                    { id: "descuentos", label: "Descuentos" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      filter === f.id
                        ? f.id === "descuentos"
                          ? "bg-pink-300 text-slate-900"
                          : "bg-sky-300 text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:bg-sky-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? "Pausar carrusel" : "Reanudar carrusel"}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-blue-800"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                  }
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-blue-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-blue-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Active Slide */}
            {currentSlide ? (
              <div className="flex-1 flex flex-col justify-between py-2.5 overflow-hidden gap-2.5">
                {currentSlide.imageUrl ? (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 overflow-hidden items-center">
                    <div className="sm:col-span-6 h-48 sm:h-64 rounded-2xl overflow-hidden border border-sky-100 bg-slate-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-between h-full space-y-2">
                      <div
                        className={`rounded-2xl p-3.5 text-slate-900 border ${
                          currentSlide.kind === "descuento"
                            ? "bg-gradient-to-r from-pink-200 via-rose-100 to-sky-200 border-pink-200"
                            : "bg-gradient-to-r from-sky-200 via-blue-100 to-pink-200 border-sky-200"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/80 text-slate-800 px-2 py-0.5 rounded-full mb-1">
                          {currentSlide.kind === "descuento"
                            ? `DESCUENTO • ${currentSlide.badge}`
                            : `TRABAJO • ${currentSlide.badge}`}
                        </span>
                        <h2 className="text-base font-extrabold leading-snug text-slate-900">
                          {currentSlide.title}
                        </h2>
                        <p className="text-[11px] text-slate-700">{currentSlide.subtitle}</p>
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-4">
                        {currentSlide.description}
                      </p>
                      <div className="p-2.5 rounded-xl bg-pink-50/80 border border-pink-100 text-[11px] text-pink-950">
                        <strong className="text-pink-700">Detalle:</strong> {currentSlide.detailB}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className={`rounded-2xl p-5 text-slate-900 shadow-xs border ${
                        currentSlide.kind === "descuento"
                          ? "bg-gradient-to-r from-pink-200 via-rose-100 to-sky-200 border-pink-200"
                          : "bg-gradient-to-r from-sky-200 via-blue-100 to-pink-200 border-sky-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider bg-white/75 text-slate-800 px-2.5 py-0.5 rounded-full">
                          {currentSlide.kind === "descuento" ? (
                            <Percent className="w-3 h-3 text-pink-600" />
                          ) : (
                            <Sparkles className="w-3 h-3 text-sky-600" />
                          )}
                          {currentSlide.kind === "descuento"
                            ? `DESCUENTO • ${currentSlide.badge}`
                            : `TRABAJO • ${currentSlide.badge}`}
                        </span>
                        <span className="text-xs font-semibold text-slate-700">
                          {activeIndex + 1} / {slides.length}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold leading-snug text-slate-900">
                        {currentSlide.title}
                      </h2>
                      <p className="text-xs text-slate-700 mt-1">{currentSlide.subtitle}</p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed line-clamp-3 px-1">
                      {currentSlide.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-blue-950">
                        <span className="font-bold block mb-0.5 text-blue-700">
                          {currentSlide.kind === "descuento" ? "Beneficio" : "Diagnóstico"}
                        </span>
                        <span className="line-clamp-2">{currentSlide.detailA}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-pink-50/80 border border-pink-100 text-pink-950">
                        <span className="font-bold flex items-center gap-1 mb-0.5 text-pink-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {currentSlide.kind === "descuento" ? "Disponibilidad" : "Resultado"}
                        </span>
                        <span className="line-clamp-2">{currentSlide.detailB}</span>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {currentSlide.footer}
                  </span>
                  <Link
                    href="/portal"
                    className="font-bold text-pink-600 hover:text-pink-700 inline-flex items-center gap-1"
                  >
                    Agendar / Aprovechar <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                No hay elementos publicados en esta categoría.
              </div>
            )}

            {/* Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex
                      ? "w-6 bg-gradient-to-r from-sky-400 to-pink-400"
                      : "w-2 bg-slate-200 hover:bg-sky-200"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Compact Single-Line Footer */}
      <footer className="shrink-0 h-10 bg-white border-t border-blue-100 px-4 sm:px-6 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-pink-500 shrink-0" />
          <span className="truncate">{CLINIC_INFO.address}</span>
        </span>
        <span className="hidden sm:flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-blue-600" />
            {CLINIC_INFO.phone}
          </span>
          <span>•</span>
          <span>{CLINIC_INFO.hours}</span>
        </span>
      </footer>
    </div>
  );
}

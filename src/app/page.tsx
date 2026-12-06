"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useClinic } from "@/context/ClinicContext";
import { CLINIC_INFO } from "@/lib/dental-constants";
import { useDeviceType } from "@/hooks/useDeviceType";
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Pause,
  Percent,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type CarouselFilter = "todos" | "trabajos" | "descuentos";

export default function HomePage() {
  const { db } = useClinic();
  const device = useDeviceType();
  const [filter, setFilter] = useState<CarouselFilter>("todos");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const slides = useMemo(() => {
    const workSlides = db.showcaseWorks.map((w) => ({
      kind: "trabajo" as const,
      id: w.id,
      badge: w.specialty,
      title: w.title,
      subtitle: `${w.teethInvolved} • Duración: ${w.duration}`,
      description: w.summary,
      imageUrl: w.imageUrl,
    }));

    const discountSlides = db.discounts.map((d) => ({
      kind: "descuento" as const,
      id: d.id,
      badge: d.badge,
      title: d.title,
      subtitle: `${d.specialty} • Válido hasta ${d.validUntil}`,
      description: d.description,
      imageUrl: d.imageUrl,
    }));

    if (filter === "trabajos") return workSlides;
    if (filter === "descuentos") return discountSlides;

    const mixed = [];
    const max = Math.max(workSlides.length, discountSlides.length);
    for (let i = 0; i < max; i++) {
      if (workSlides[i]) mixed.push(workSlides[i]);
      if (discountSlides[i]) mixed.push(discountSlides[i]);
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
    }, 4800);
    return () => clearInterval(timer);
  }, [isPlaying, slides.length]);

  const currentSlide = slides[activeIndex] ?? slides[0];

  const scale = {
    celular: {
      pad: "px-3 py-2",
      h1: "text-xl leading-tight",
      p: "text-xs",
      cardH: "h-[280px]",
      flyerH: "h-32",
    },
    tablet: {
      pad: "px-6 py-4",
      h1: "text-2xl leading-tight",
      p: "text-sm",
      cardH: "h-[380px]",
      flyerH: "h-48",
    },
    computadora: {
      pad: "px-8 py-4",
      h1: "text-4xl leading-tight",
      p: "text-sm",
      cardH: "h-[430px]",
      flyerH: "h-56",
    },
    televisor: {
      pad: "px-16 py-6",
      h1: "text-5xl leading-tight",
      p: "text-lg",
      cardH: "h-[560px]",
      flyerH: "h-72",
    },
  }[device];

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-gradient-to-br from-white via-emerald-50/80 to-teal-100/70">
      <Navbar />

      {/* VioCare-inspired Modern Medical Split Viewport */}
      <main
        className={`flex-1 overflow-hidden max-w-7xl w-full mx-auto ${scale.pad} flex items-center`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-center">
          {/* Left Column: Medical Trust Hero */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-emerald-200 text-emerald-800 text-[11px] font-bold shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Clínica Venezuela • Caracas
            </div>

            <h1 className={`${scale.h1} font-extrabold text-slate-800 tracking-tight`}>
              Cuidamos tu salud dental con{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-400">
                tecnología y calidez
              </span>
            </h1>

            <p className={`${scale.p} text-slate-600 leading-relaxed`}>
              Atención odontológica integral en el corazón de Caracas. Especialistas
              en estética dental, implantología, ortodoncia y rehabilitación oral.
            </p>

            {/* Trust Pills (VioCare medical style) */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white/90 border border-sky-100 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 shadow-2xs">
                <Award className="w-3.5 h-3.5 text-sky-500" />
                Especialistas Certificados
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/90 border border-pink-100 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-pink-500" />
                {CLINIC_INFO.hours}
              </span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-extrabold px-6 py-3 rounded-xl text-sm shadow-md transition-all uppercase tracking-wide"
              >
                AGENDA TU CITA
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-white/90 hover:bg-white border border-emerald-200 text-slate-700 font-bold px-4 py-3 rounded-xl text-xs shadow-2xs"
              >
                <MapPin className="w-4 h-4 text-emerald-600" />
                Ver en Maps
              </a>
            </div>
          </div>

          {/* Right Column: Rotating Carousel Card for Photos / Flyers */}
          <div
            className={`lg:col-span-7 bg-white/95 border border-emerald-100 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-col justify-between ${scale.cardH}`}
          >
            {/* Top Controls */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "todos", label: "Todo" },
                    { id: "trabajos", label: "Trabajos" },
                    { id: "descuentos", label: "Descuentos" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                      filter === f.id
                        ? f.id === "descuentos"
                          ? "bg-pink-300 text-slate-900"
                          : "bg-sky-300 text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700"
                  title={isPlaying ? "Pausar" : "Reanudar"}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                  }
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Slide Body */}
            {currentSlide && (
              <div className="flex-1 flex flex-col justify-between py-2.5 overflow-hidden gap-2">
                {currentSlide.imageUrl ? (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 items-center overflow-hidden">
                    <div
                      className={`sm:col-span-6 ${scale.flyerH} rounded-2xl overflow-hidden bg-emerald-50/40 border border-sky-100 flex items-center justify-center p-1.5`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.title}
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-6 space-y-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          currentSlide.kind === "descuento"
                            ? "bg-pink-200 text-slate-900"
                            : "bg-sky-200 text-slate-900"
                        }`}
                      >
                        {currentSlide.kind === "descuento"
                          ? `DESCUENTO • ${currentSlide.badge}`
                          : `TRABAJO • ${currentSlide.badge}`}
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {currentSlide.title}
                      </h2>
                      <p className="text-xs text-slate-600 line-clamp-3">
                        {currentSlide.description}
                      </p>
                      <p className="text-[11px] font-bold text-pink-600">
                        {currentSlide.subtitle}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between gap-2">
                    <div
                      className={`rounded-2xl p-4 sm:p-5 border ${
                        currentSlide.kind === "descuento"
                          ? "bg-gradient-to-r from-pink-200 via-rose-100 to-sky-200 border-pink-200"
                          : "bg-gradient-to-r from-sky-200 via-blue-100 to-pink-200 border-sky-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/80 text-slate-800 px-2.5 py-0.5 rounded-full">
                          {currentSlide.kind === "descuento" ? (
                            <Percent className="w-3 h-3 text-pink-600" />
                          ) : (
                            <Sparkles className="w-3 h-3 text-sky-600" />
                          )}
                          {currentSlide.kind === "descuento"
                            ? `PROMOCIÓN • ${currentSlide.badge}`
                            : `TRABAJO • ${currentSlide.badge}`}
                        </span>
                        <span className="text-[11px] font-bold text-slate-700">
                          {activeIndex + 1} / {slides.length}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                        {currentSlide.title}
                      </h2>
                      <p className="text-xs text-slate-700 mt-1">{currentSlide.subtitle}</p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 px-1">
                      {currentSlide.description}
                    </p>
                  </div>
                )}

                {/* Dots */}
                <div className="flex items-center justify-center gap-1.5 pt-1 border-t border-slate-100">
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
            )}
          </div>
        </div>
      </main>

      {/* Floating Location + Social Media Icons (Bottom Right) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
        <a
          href={CLINIC_INFO.mapsUrl}
          target="_blank"
          rel="noreferrer"
          title="Ubicación en Google Maps - Clínica Venezuela, Caracas"
          className="w-11 h-11 rounded-full bg-white border-2 border-emerald-400 hover:bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <MapPin className="w-5 h-5" />
        </a>
        <a
          href={`https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(
            "Hola, deseo solicitar información sobre una cita odontológica."
          )}`}
          target="_blank"
          rel="noreferrer"
          title="WhatsApp"
          className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          title="Instagram"
          className="w-10 h-10 rounded-full bg-pink-300 hover:bg-pink-400 text-slate-900 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="2" width="20" height="20" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          title="Facebook"
          className="w-10 h-10 rounded-full bg-sky-300 hover:bg-sky-400 text-slate-900 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
            <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
          </svg>
        </a>
      </div>
    </div>
  );
}

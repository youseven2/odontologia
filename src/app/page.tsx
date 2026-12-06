"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useClinic } from "@/context/ClinicContext";
import { CLINIC_INFO } from "@/lib/dental-constants";
import { useDeviceType } from "@/hooks/useDeviceType";
import {
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Pause,
  Percent,
  Play,
  Sparkles,
} from "lucide-react";

type CarouselFilter = "todos" | "trabajos" | "descuentos";

export default function HomePage() {
  const { db } = useClinic();
  const device = useDeviceType();
  const [filter, setFilter] = useState<CarouselFilter>("todos");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [infoPopup, setInfoPopup] = useState<"location" | "hours" | null>(null);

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

  // Proportional scaling per detected device (celular, tablet, computadora, televisor)
  const scaleConfig = {
    celular: {
      title: "text-xl leading-tight",
      desc: "text-xs",
      container: "px-4 py-14",
      flyerBox: "h-44 w-full",
      btn: "px-4 py-2 text-xs",
    },
    tablet: {
      title: "text-3xl leading-tight",
      desc: "text-sm",
      container: "px-10 py-14",
      flyerBox: "h-60 w-full max-w-md",
      btn: "px-6 py-2.5 text-sm",
    },
    computadora: {
      title: "text-4xl lg:text-5xl leading-tight",
      desc: "text-base",
      container: "px-14 py-12",
      flyerBox: "h-72 w-full max-w-lg",
      btn: "px-7 py-3 text-sm",
    },
    televisor: {
      title: "text-6xl leading-tight",
      desc: "text-xl",
      container: "px-24 py-16",
      flyerBox: "h-96 w-full max-w-2xl",
      btn: "px-9 py-4 text-lg",
    },
  }[device];

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-gradient-to-br from-white via-emerald-50/80 to-teal-100/70">
      <Navbar />

      {/* Full-Bleed Responsive Hero Carousel */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center">
        {/* Background Layer (preserves image proportions without distortion) */}
        {currentSlide?.imageUrl ? (
          <>
            {/* Soft blurred ambient backdrop so no edges look empty */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentSlide.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-emerald-50/60 to-teal-100/70" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-white via-emerald-50/90 to-teal-100/80">
            <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sky-200/45 blur-3xl" />
            <div className="absolute -bottom-24 right-12 w-96 h-96 rounded-full bg-pink-200/45 blur-3xl" />
          </div>
        )}

        {/* Top-Center Filter Pills */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-md border border-emerald-100 px-2.5 py-1.5 rounded-full shadow-sm">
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
                  : "text-slate-600 hover:bg-emerald-50"
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1 rounded-full text-slate-600 hover:bg-slate-100"
            title={isPlaying ? "Pausar" : "Reanudar"}
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>

        {/* Center Proportional Content (Adapts to Celular / Tablet / Computadora / Televisor) */}
        {currentSlide && (
          <div
            className={`relative z-10 w-full max-w-6xl mx-auto ${scaleConfig.container} flex ${
              currentSlide.imageUrl
                ? "flex-col md:flex-row items-center justify-center gap-6"
                : "flex-col items-center text-center"
            }`}
          >
            {/* Non-damaged proportional Flyer/Photo container */}
            {currentSlide.imageUrl && (
              <div
                className={`${scaleConfig.flyerBox} rounded-2xl overflow-hidden bg-white/80 border border-sky-200 shadow-lg flex items-center justify-center p-2 shrink-0`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentSlide.imageUrl}
                  alt={currentSlide.title}
                  className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl"
                />
              </div>
            )}

            <div
              className={`space-y-3 ${
                currentSlide.imageUrl ? "text-center md:text-left max-w-xl" : "max-w-3xl text-center"
              }`}
            >
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-xs ${
                  currentSlide.kind === "descuento"
                    ? "bg-pink-200 text-slate-900"
                    : "bg-sky-200 text-slate-900"
                }`}
              >
                {currentSlide.kind === "descuento" ? (
                  <Percent className="w-3.5 h-3.5 text-pink-700" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-sky-700" />
                )}
                {currentSlide.kind === "descuento"
                  ? `PROMOCIÓN • ${currentSlide.badge}`
                  : `TRABAJO REALIZADO • ${currentSlide.badge}`}
              </span>

              <h1 className={`${scaleConfig.title} font-extrabold tracking-tight uppercase text-slate-800`}>
                {currentSlide.title}
              </h1>

              <p className={`${scaleConfig.desc} font-medium text-slate-600`}>
                {currentSlide.description}
              </p>

              <p className="text-xs font-bold text-pink-600">{currentSlide.subtitle}</p>

              <div className="pt-1">
                <Link
                  href="/portal"
                  className={`inline-flex items-center gap-2 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-extrabold ${scaleConfig.btn} rounded-xl shadow-md transition-all uppercase tracking-wide`}
                >
                  AGENDA TU CITA
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Left / Right Carousel Arrows */}
        <button
          type="button"
          onClick={() =>
            setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
          }
          aria-label="Anterior"
          className="absolute left-2 sm:left-4 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
          aria-label="Siguiente"
          className="absolute right-14 sm:right-20 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Carousel Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-xs">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-6 bg-gradient-to-r from-sky-400 to-pink-400"
                  : "w-2 bg-slate-300 hover:bg-sky-300"
              }`}
            />
          ))}
        </div>

        {/* Right-Edge Vertical Quick Action Dock (without WhatsApp button) */}
        <aside className="absolute right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col bg-sky-300/95 backdrop-blur-md border-l border-y border-sky-200 rounded-l-2xl overflow-hidden shadow-lg">
          <button
            type="button"
            onClick={() => setInfoPopup(infoPopup === "location" ? null : "location")}
            className="w-12 sm:w-16 py-3 px-1 flex flex-col items-center justify-center gap-1 text-slate-900 hover:bg-pink-200/80 border-b border-sky-200 transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span className="text-[9px] font-extrabold uppercase leading-tight text-center">
              Ubicación
            </span>
          </button>

          <button
            type="button"
            onClick={() => setInfoPopup(infoPopup === "hours" ? null : "hours")}
            className="w-12 sm:w-16 py-3 px-1 flex flex-col items-center justify-center gap-1 text-slate-900 hover:bg-pink-200/80 border-b border-sky-200 transition-colors"
          >
            <Clock className="w-4 h-4" />
            <span className="text-[9px] font-extrabold uppercase leading-tight text-center">
              Horario
            </span>
          </button>

          <Link
            href="/portal"
            className="w-12 sm:w-16 py-3 px-1 flex flex-col items-center justify-center gap-1 bg-pink-300 hover:bg-pink-200 text-slate-900 transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            <span className="text-[9px] font-extrabold uppercase leading-tight text-center">
              Agendar
            </span>
          </Link>
        </aside>

        {/* Floating Social Media Icons (Bottom Right) */}
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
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

        {/* Floating Info Popover for Dock */}
        {infoPopup && (
          <div className="absolute right-20 top-1/2 -translate-y-1/2 z-30 w-64 bg-white border border-sky-200 rounded-2xl p-4 shadow-xl text-xs space-y-1.5">
            <div className="flex items-center justify-between font-extrabold text-slate-900">
              <span>{infoPopup === "location" ? "Nuestra Ubicación" : "Horario de Atención"}</span>
              <button
                type="button"
                onClick={() => setInfoPopup(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <p className="text-slate-600">
              {infoPopup === "location" ? CLINIC_INFO.address : CLINIC_INFO.hours}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useClinic } from "@/context/ClinicContext";
import { CLINIC_INFO } from "@/lib/dental-constants";
import { useDeviceType } from "@/hooks/useDeviceType";
import {
  ChevronLeft,
  ChevronRight,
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
      pad: "px-4 py-2",
      h1: "text-2xl leading-tight",
      p: "text-xs",
      cardH: "h-[270px]",
      flyerH: "h-32",
    },
    tablet: {
      pad: "px-8 py-4",
      h1: "text-3xl leading-tight",
      p: "text-sm",
      cardH: "h-[380px]",
      flyerH: "h-48",
    },
    computadora: {
      pad: "px-10 py-4",
      h1: "text-5xl leading-[1.12]",
      p: "text-sm sm:text-base",
      cardH: "h-[430px]",
      flyerH: "h-56",
    },
    televisor: {
      pad: "px-20 py-6",
      h1: "text-6xl leading-[1.1]",
      p: "text-lg",
      cardH: "h-[560px]",
      flyerH: "h-72",
    },
  }[device];

  return (
    <div className="h-dvh overflow-hidden flex flex-col relative bg-gradient-to-br from-white via-emerald-50/55 to-teal-50/60">
      {/* VioCare Ambient Radial Glows + Subtle Concentric Rings */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full bg-cyan-200/40 blur-3xl" />
      <div className="pointer-events-none absolute top-16 right-0 w-[440px] h-[440px] rounded-full bg-pink-200/40 blur-3xl" />
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
        viewBox="0 0 1200 700"
        fill="none"
      >
        <circle cx="520" cy="350" r="240" stroke="#e2e8f0" strokeWidth="1" />
        <circle cx="520" cy="350" r="370" stroke="#e2e8f0" strokeWidth="1" />
        <circle cx="520" cy="350" r="500" stroke="#e2e8f0" strokeWidth="1" />
      </svg>

      <Navbar />

      {/* Main Single-Window Split Hero */}
      <main
        className={`relative z-10 flex-1 overflow-hidden max-w-7xl w-full mx-auto ${scale.pad} flex items-center`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-center">
          {/* Left Column: VioCare Typography & Pill CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-pink-200 text-slate-700 text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              {CLINIC_INFO.doctorName} • {CLINIC_INFO.name}
            </span>

            <h1 className={`${scale.h1} font-extrabold text-slate-700 tracking-tight`}>
              Cuidamos tu sonrisa con{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-sky-400 to-pink-500">
                arte y precisión
              </span>
            </h1>

            <p className={`${scale.p} text-slate-500 leading-relaxed max-w-xl`}>
              Atención odontológica especializada con tecnología avanzada y un enfoque
              humano bajo el cuidado de la <strong>{CLINIC_INFO.doctorName}</strong>.
              Te acompañamos con cercanía, precisión y dedicación.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/portal"
                className="inline-flex items-center justify-center bg-gradient-to-r from-pink-400 to-rose-400 hover:opacity-95 text-white font-bold px-7 py-3 rounded-full text-sm shadow-md transition-all"
              >
                AGENDA TU CITA
              </Link>
              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-full text-sm shadow-2xs transition-colors"
              >
                <MapPin className="w-4 h-4 text-cyan-500" />
                Clínica Venezuela
              </a>
            </div>
          </div>

          {/* Right Column: Framed Pastel Card with Rotating Carousel */}
          <div className="lg:col-span-6 pr-6 sm:pr-10">
            <div className="p-2 rounded-[30px] bg-gradient-to-br from-pink-200/80 via-white to-cyan-200/80 shadow-xl">
              <div
                className={`bg-white/95 rounded-[24px] p-4 sm:p-5 flex flex-col justify-between ${scale.cardH}`}
              >
                {/* Carousel Header Controls */}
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
                              : "bg-sky-200 text-slate-900"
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
                      className="p-1.5 rounded-full bg-slate-100 hover:bg-sky-50 text-slate-700"
                      title={isPlaying ? "Pausar" : "Reanudar"}
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                      }
                      className="p-1.5 rounded-full bg-slate-100 hover:bg-sky-50 text-slate-700"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                      className="p-1.5 rounded-full bg-slate-100 hover:bg-sky-50 text-slate-700"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Slide Content */}
                {currentSlide && (
                  <div className="flex-1 flex flex-col justify-between py-2.5 overflow-hidden gap-2">
                    {currentSlide.imageUrl ? (
                      <div className="flex-1 flex flex-col justify-between gap-2 overflow-hidden">
                        <div
                          className={`${scale.flyerH} w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={currentSlide.imageUrl}
                            alt={currentSlide.title}
                            className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm sm:text-base font-extrabold text-slate-800 truncate">
                              {currentSlide.title}
                            </h2>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                currentSlide.kind === "descuento"
                                  ? "bg-pink-200 text-slate-900"
                                  : "bg-sky-200 text-slate-900"
                              }`}
                            >
                              {currentSlide.badge}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {currentSlide.description}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div
                          className={`rounded-2xl p-4 sm:p-5 border ${
                            currentSlide.kind === "descuento"
                              ? "bg-gradient-to-r from-pink-100 via-rose-50 to-sky-100 border-pink-200"
                              : "bg-gradient-to-r from-sky-100 via-cyan-50 to-pink-100 border-sky-200"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/85 text-slate-800 px-2.5 py-0.5 rounded-full">
                              {currentSlide.kind === "descuento" ? (
                                <Percent className="w-3 h-3 text-pink-500" />
                              ) : (
                                <Sparkles className="w-3 h-3 text-cyan-500" />
                              )}
                              {currentSlide.kind === "descuento"
                                ? `PROMOCIÓN • ${currentSlide.badge}`
                                : `TRABAJO • ${currentSlide.badge}`}
                            </span>
                            <span className="text-[11px] font-bold text-slate-600">
                              {activeIndex + 1} / {slides.length}
                            </span>
                          </div>
                          <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 leading-snug">
                            {currentSlide.title}
                          </h2>
                          <p className="text-xs text-slate-600 mt-1">
                            {currentSlide.subtitle}
                          </p>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-3 px-1">
                          {currentSlide.description}
                        </p>
                      </div>
                    )}

                    {/* Pagination Dots */}
                    <div className="flex items-center justify-center gap-1.5 pt-1 border-t border-slate-100">
                      {slides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === activeIndex
                              ? "w-6 bg-gradient-to-r from-cyan-400 to-pink-400"
                              : "w-2 bg-slate-200 hover:bg-sky-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* VioCare-Style Vertical Floating Social & Location Buttons (Right Edge) */}
      <div className="fixed right-3 sm:right-5 bottom-8 z-40 flex flex-col items-center gap-2.5">
        <a
          href={CLINIC_INFO.mapsUrl}
          target="_blank"
          rel="noreferrer"
          title="Ubicación Google Maps"
          className="w-11 h-11 rounded-full bg-white border-2 border-emerald-400 hover:bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <MapPin className="w-5 h-5" />
        </a>

        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          title="Instagram"
          className="w-11 h-11 rounded-full bg-cyan-400 hover:bg-cyan-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="2" width="20" height="20" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>

        <a
          href={`https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(
            "Hola, deseo solicitar información sobre una cita odontológica."
          )}`}
          target="_blank"
          rel="noreferrer"
          title="WhatsApp"
          className="w-11 h-11 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </a>

        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          title="Facebook"
          className="w-11 h-11 rounded-full bg-sky-300 hover:bg-sky-400 text-slate-900 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
            <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
          </svg>
        </a>
      </div>
    </div>
  );
}

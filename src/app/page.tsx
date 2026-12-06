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
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Pause,
  Percent,
  Phone,
  Play,
  Sparkles,
  X,
} from "lucide-react";

export default function HomePage() {
  const { db } = useClinic();
  const device = useDeviceType();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showLocationModal, setShowLocationModal] = useState(false);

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

    const mixed = [];
    const max = Math.max(workSlides.length, discountSlides.length);
    for (let i = 0; i < max; i++) {
      if (workSlides[i]) mixed.push(workSlides[i]);
      if (discountSlides[i]) mixed.push(discountSlides[i]);
    }
    return mixed;
  }, [db.showcaseWorks, db.discounts]);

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
      pad: "px-4 pt-2 pb-20",
      h1: "text-2xl leading-tight",
      p: "text-xs",
      cardH: "min-h-[260px]",
      flyerH: "h-40",
    },
    tablet: {
      pad: "px-8 py-4 pb-20",
      h1: "text-3xl leading-tight",
      p: "text-sm",
      cardH: "h-[360px]",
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
    <div className="min-h-dvh lg:h-dvh overflow-x-hidden lg:overflow-hidden flex flex-col relative bg-gradient-to-br from-white via-emerald-50/55 to-teal-50/60">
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

      {/* Main Responsive Split Hero */}
      <main
        className={`relative z-10 flex-1 lg:overflow-hidden max-w-7xl w-full mx-auto ${scale.pad} flex items-center`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 w-full items-center">
          {/* Left Column: VioCare Typography & Pill CTAs */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-5 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-pink-200 text-slate-700 text-[11px] sm:text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-pink-500 shrink-0" />
              <span className="truncate">{CLINIC_INFO.doctorName} • {CLINIC_INFO.name}</span>
            </span>

            <h1 className={`${scale.h1} font-extrabold text-slate-700 tracking-tight`}>
              Cuidamos tu sonrisa con{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-sky-400 to-pink-500">
                arte y precisión
              </span>
            </h1>

            <p className={`${scale.p} text-slate-500 leading-relaxed max-w-xl mx-auto lg:mx-0`}>
              Atención odontológica especializada con tecnología avanzada y un enfoque
              humano bajo el cuidado de la <strong>{CLINIC_INFO.doctorName}</strong>.
              Te acompañamos con cercanía, precisión y dedicación.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <Link
                href="/portal"
                className="inline-flex items-center justify-center bg-gradient-to-r from-pink-400 to-rose-400 hover:opacity-95 text-white font-bold px-6 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm shadow-md transition-all"
              >
                AGENDA TU CITA
              </Link>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm shadow-2xs transition-colors"
              >
                <MapPin className="w-4 h-4 text-cyan-500" />
                Clínica Venezuela
              </button>
            </div>
          </div>

          {/* Right Column: Framed Pastel Card with Rotating Carousel */}
          <div className="lg:col-span-6 lg:pr-10">
            <div className="p-2 rounded-[30px] bg-gradient-to-br from-pink-200/80 via-white to-cyan-200/80 shadow-xl">
              <div
                className={`bg-white/95 rounded-[24px] p-4 sm:p-5 flex flex-col justify-between ${scale.cardH}`}
              >
                {/* Carousel Header Controls */}
                <div className="flex items-center justify-end gap-1 pb-2 border-b border-slate-100">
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

      {/* Floating Location & WhatsApp Buttons (Vertical Right Edge on all devices) */}
      <div className="fixed right-3 sm:right-5 bottom-4 sm:bottom-8 z-40 flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowLocationModal(true)}
          title="Ver Ubicación del Consultorio"
          className="w-11 h-11 rounded-full bg-white border-2 border-emerald-400 hover:bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <MapPin className="w-5 h-5" />
        </button>

        <a
          href={`https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(
            "Hola, deseo solicitar información sobre una cita odontológica."
          )}`}
          target="_blank"
          rel="noreferrer"
          title="WhatsApp"
          className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.19.74-.86.94-1.16.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
          </svg>
        </a>
      </div>

      {/* Floating Location Modal */}
      {showLocationModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          onClick={() => setShowLocationModal(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-emerald-100 rounded-3xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  <MapPin className="w-3 h-3" /> Ubicación del Consultorio
                </span>
                <h3 className="text-lg font-extrabold text-slate-800 mt-1">
                  {CLINIC_INFO.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 h-44 bg-slate-100">
              <iframe
                title="Mapa Clínica Venezuela"
                src="https://maps.google.com/maps?q=10.5039749,-66.903703&z=17&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3">
              <p className="font-bold text-slate-800">{CLINIC_INFO.address}</p>
              <p className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-600" />
                {CLINIC_INFO.hours}
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-pink-500" />
                {CLINIC_INFO.phone}
              </p>
            </div>

            <div className="flex gap-2">
              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-extrabold py-2.5 px-4 rounded-xl text-xs shadow-sm"
              >
                <Navigation className="w-4 h-4" />
                Cómo llegar (Google Maps)
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";

export type DentalIconName =
  | "tooth"
  | "mirror"
  | "calendar"
  | "users"
  | "quote"
  | "accounting"
  | "carousel"
  | "logs"
  | "payment";

function DentalSvgIcon({ name, className = "w-5 h-5" }: { name: DentalIconName; className?: string }) {
  switch (name) {
    case "tooth":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 3C4.8 3 3 5 3 7.8c0 3.2 2 6 3 9.7.5 1.8 1.8 1.8 2.4.1L11 11l2.6 6.6c.6 1.7 1.9 1.7 2.4-.1 1-3.7 3-6.5 3-9.7C19 5 17.2 3 15 3c-1.5 0-2.6.8-3 1.5C11.6 3.8 10.5 3 9 3H7Z" />
        </svg>
      );
    case "mirror":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="15" cy="9" r="5" />
          <path d="M11.5 12.5 4 20" />
          <path d="M13.5 7.5a2.5 2.5 0 0 1 3 3" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M8 2v4M16 2v4M3 10h18" />
          <path d="M9.5 14.5h5M12 12v5" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="7" r="3.5" />
          <path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5" />
          <path d="M17 11l1.5 1.5L21 10" />
        </svg>
      );
    case "quote":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "accounting":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M14.5 9a2.5 2.5 0 0 0-5 0c0 2.5 5 2 5 4.5a2.5 2.5 0 0 1-5 0M12 6v12" />
        </svg>
      );
    case "carousel":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="5" width="16" height="14" rx="3" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m20 15-4-4-6 6" />
        </svg>
      );
    case "logs":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h4l3-7 4 14 3-7h4" />
        </svg>
      );
    case "payment":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="3" />
          <path d="M2 10h20M7 15h4" />
        </svg>
      );
  }
}

export function DentalMenuButton({
  label,
  icon,
  gradient,
  iconColor,
  active = false,
  onClick,
}: {
  label: string;
  icon: DentalIconName;
  gradient: string;
  iconColor: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-full inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
        active ? "-translate-y-0.5 scale-[1.03]" : ""
      }`}
    >
      {/* Pill Body with Decorative Gradient Border */}
      <div
        className={`w-full p-[3px] rounded-full bg-gradient-to-r ${gradient} ${
          active ? "shadow-lg ring-2 ring-pink-300/60" : "shadow-md group-hover:shadow-lg"
        }`}
      >
        <div
          className={`rounded-full pl-5 pr-10 py-3 sm:py-3.5 text-left transition-colors ${
            active
              ? `bg-gradient-to-r ${gradient} text-white`
              : "bg-white group-hover:bg-slate-50 text-slate-700"
          }`}
        >
          <span
            className={`text-xs sm:text-sm font-extrabold uppercase tracking-wider block whitespace-nowrap truncate ${
              active ? "text-white drop-shadow-2xs" : "text-slate-700"
            }`}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Overlapping Circular Dental Icon Badge on the Right */}
      <div
        className={`-ml-7 w-12 h-12 sm:w-13 sm:h-13 rounded-full p-[3px] bg-gradient-to-br ${gradient} shadow-md shrink-0`}
      >
        <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
          <DentalSvgIcon name={icon} className={`w-5 h-5 sm:w-6 sm:h-6 ${iconColor}`} />
        </div>
      </div>
    </button>
  );
}

"use client";

import React, { useState } from "react";
import {
  CONDITION_META,
  LOWER_LEFT_TEETH,
  LOWER_RIGHT_TEETH,
  TOOTH_NAMES,
  UPPER_LEFT_TEETH,
  UPPER_RIGHT_TEETH,
  WORK_STATUS_META,
} from "@/lib/dental-constants";
import { ToothCondition, ToothRecord, ToothWorkStatus } from "@/types/dental";
import { FilePlus2, X } from "lucide-react";

interface OdontogramProps {
  odontogram: Record<number, ToothRecord>;
  editable?: boolean;
  onUpdateTooth?: (toothNumber: number, patch: Partial<ToothRecord>) => void;
  onGenerateQuoteFromTeeth?: (teeth: ToothRecord[]) => void;
}

// Gentle anatomical mouth-arch Y-offsets (in px) for 8 teeth per quadrant
const UPPER_ARCH_OFFSETS = [26, 18, 12, 7, 3, 1, 0, 0]; // outer molar -> central incisor
const LOWER_ARCH_OFFSETS = [0, 4, 9, 14, 19, 23, 25, 26]; // outer molar -> central incisor

function ToothSVG({
  toothNumber,
  condition,
  isUpper,
  selected,
}: {
  toothNumber: number;
  condition: ToothCondition;
  isUpper: boolean;
  selected: boolean;
}) {
  const meta = CONDITION_META[condition];
  const lastDigit = toothNumber % 10;
  const isMolar = lastDigit >= 6;
  const isPremolar = lastDigit === 4 || lastDigit === 5;

  const fill = condition === "sano" ? "#ffffff" : meta.bg;
  const stroke = selected ? "#0f172a" : meta.color;
  const strokeWidth = selected ? 2.5 : 1.7;

  return (
    <svg
      viewBox="0 0 44 64"
      className="w-8 h-12 sm:w-9 sm:h-14 transition-transform duration-150 group-hover:scale-105"
    >
      {isUpper ? (
        <>
          {isMolar ? (
            <path
              d="M11 26 L9 6 Q11 2 15 8 L20 22 L24 6 Q26 2 29 8 L33 26 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          ) : isPremolar ? (
            <path
              d="M13 26 L15 7 Q18 3 22 14 Q26 3 29 7 L31 26 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M14 26 L19 5 Q22 2 25 5 L30 26 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          )}
          <rect
            x="7"
            y="24"
            width="30"
            height="32"
            rx={isMolar ? 7 : 10}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <path
            d="M14 38 Q22 44 30 38"
            fill="none"
            stroke={stroke}
            strokeWidth="1.2"
            opacity="0.55"
          />
        </>
      ) : (
        <>
          <rect
            x="7"
            y="8"
            width="30"
            height="32"
            rx={isMolar ? 7 : 10}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <path
            d="M14 24 Q22 18 30 24"
            fill="none"
            stroke={stroke}
            strokeWidth="1.2"
            opacity="0.55"
          />
          {isMolar ? (
            <path
              d="M11 38 L9 58 Q11 62 15 56 L20 42 L24 58 Q26 62 29 56 L33 38 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          ) : isPremolar ? (
            <path
              d="M13 38 L15 57 Q18 61 22 50 Q26 61 29 57 L31 38 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M14 38 L19 59 Q22 62 25 59 L30 38 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          )}
        </>
      )}

      {condition === "extraccion" && (
        <g stroke="#475569" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1={isUpper ? 29 : 13} x2="32" y2={isUpper ? 51 : 35} />
          <line x1="32" y1={isUpper ? 29 : 13} x2="12" y2={isUpper ? 51 : 35} />
        </g>
      )}
    </svg>
  );
}

export function Odontogram({
  odontogram,
  editable = false,
  onUpdateTooth,
  onGenerateQuoteFromTeeth,
}: OdontogramProps) {
  const [modalTooth, setModalTooth] = useState<number | null>(null);
  const [draftCondition, setDraftCondition] = useState<ToothCondition>("sano");
  const [draftStatus, setDraftStatus] = useState<ToothWorkStatus>("pendiente");
  const [draftCost, setDraftCost] = useState<number>(0);
  const [draftNotes, setDraftNotes] = useState<string>("");

  const openToothModal = (num: number) => {
    const rec = odontogram[num] || {
      toothNumber: num,
      condition: "sano" as ToothCondition,
      status: "completado" as ToothWorkStatus,
      notes: "",
      estimatedCost: 0,
      updatedAt: "",
    };
    setDraftCondition(rec.condition);
    setDraftStatus(rec.status);
    setDraftCost(rec.estimatedCost);
    setDraftNotes(rec.notes);
    setModalTooth(num);
  };

  const activeRecord: ToothRecord | null =
    modalTooth !== null
      ? odontogram[modalTooth] || {
          toothNumber: modalTooth,
          condition: "sano",
          status: "completado",
          notes: "",
          estimatedCost: 0,
          updatedAt: "",
        }
      : null;

  const pendingOrActiveTeeth = Object.values(odontogram).filter(
    (t) => t.condition !== "sano" && t.status !== "completado"
  );

  const renderToothButton = (num: number, isUpper: boolean, offsetPx: number) => {
    const rec = odontogram[num] || {
      toothNumber: num,
      condition: "sano" as ToothCondition,
      status: "completado" as ToothWorkStatus,
      notes: "",
      estimatedCost: 0,
      updatedAt: "",
    };
    const meta = CONDITION_META[rec.condition];
    const isSelected = modalTooth === num;

    return (
      <button
        key={num}
        type="button"
        onClick={() => openToothModal(num)}
        style={{ transform: `translateY(${offsetPx}px)` }}
        title={`Pieza #${num} - ${TOOTH_NAMES[num]} (${meta.label})`}
        className={`group relative flex flex-col items-center p-1 rounded-xl border transition-all cursor-pointer ${
          isSelected
            ? "bg-sky-50 border-slate-900 ring-2 ring-pink-300 shadow-sm"
            : rec.condition !== "sano"
            ? "bg-white border-slate-200 hover:border-sky-400 shadow-xs"
            : "border-transparent hover:bg-emerald-50/70"
        }`}
      >
        {isUpper && (
          <span className="text-[10px] font-extrabold text-slate-700 mb-0.5">{num}</span>
        )}
        <div className="relative">
          <ToothSVG
            toothNumber={num}
            condition={rec.condition}
            isUpper={isUpper}
            selected={isSelected}
          />
          {rec.condition !== "sano" && (
            <span
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-xs"
              style={{
                backgroundColor:
                  rec.status === "completado"
                    ? "#16a34a"
                    : rec.status === "en_proceso"
                    ? "#0284c7"
                    : "#f59e0b",
              }}
              title={WORK_STATUS_META[rec.status].label}
            />
          )}
        </div>
        {!isUpper && (
          <span className="text-[10px] font-extrabold text-slate-700 mt-0.5">{num}</span>
        )}
        <span
          className="text-[8px] font-bold px-1 rounded mt-0.5"
          style={{ color: meta.color, backgroundColor: meta.bg }}
        >
          {meta.short}
        </span>
      </button>
    );
  };

  const handleConditionChange = (cond: ToothCondition) => {
    if (!editable) return;
    const defaultPrice = CONDITION_META[cond].defaultPrice;
    setDraftCondition(cond);
    setDraftStatus(
      cond === "sano"
        ? "completado"
        : draftStatus === "completado"
        ? "pendiente"
        : draftStatus
    );
    setDraftCost(cond === "sano" ? 0 : draftCost || defaultPrice);
  };

  const handleSaveToothHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editable || !onUpdateTooth || modalTooth === null) return;
    onUpdateTooth(modalTooth, {
      condition: draftCondition,
      status: draftStatus,
      estimatedCost: Number(draftCost) || 0,
      notes: draftNotes,
    });
    setModalTooth(null);
  };

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-4 sm:p-5 shadow-sm">
      {/* Unified Single Box: Vertical Legend Panel + Mouth-Shaped Dental Arch */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Vertical Legend Panel inside the same box */}
        <aside className="lg:w-48 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-100 pb-3 lg:pb-0 lg:pr-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
              Leyenda Dental
            </span>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {(Object.keys(CONDITION_META) as ToothCondition[]).map((key) => {
                const m = CONDITION_META[key];
                return (
                  <div
                    key={key}
                    className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded-lg border"
                    style={{
                      color: m.color,
                      backgroundColor: m.bg,
                      borderColor: m.border,
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="truncate">{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-1 text-[10px] font-semibold text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pendiente
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> En Proceso
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Completado
            </div>
          </div>

          {editable && onGenerateQuoteFromTeeth && pendingOrActiveTeeth.length > 0 && (
            <button
              type="button"
              onClick={() => onGenerateQuoteFromTeeth(pendingOrActiveTeeth)}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 text-[11px] font-extrabold py-2 px-2.5 rounded-xl shadow-xs"
            >
              <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
              Cotizar ({pendingOrActiveTeeth.length})
            </button>
          )}
        </aside>

        {/* Mouth-Shaped Dental Arch Diagram */}
        <div className="flex-1 overflow-x-auto flex flex-col justify-center">
          <div className="min-w-[660px] py-3 space-y-8">
            {/* Upper Jaw Arch */}
            <div className="relative">
              <div className="text-center text-[10px] font-extrabold uppercase tracking-widest text-sky-600 mb-1">
                Arcada Superior (Haz clic en cualquier pieza)
              </div>
              <div className="flex items-start justify-center gap-1 pb-6">
                <div className="flex gap-1">
                  {UPPER_RIGHT_TEETH.map((n, idx) =>
                    renderToothButton(n, true, UPPER_ARCH_OFFSETS[idx])
                  )}
                </div>
                <div className="w-px h-20 bg-slate-200 mx-1.5" />
                <div className="flex gap-1">
                  {UPPER_LEFT_TEETH.map((n, idx) =>
                    renderToothButton(n, true, UPPER_ARCH_OFFSETS[7 - idx])
                  )}
                </div>
              </div>
            </div>

            {/* Mouth Center Line */}
            <div className="border-t border-dashed border-pink-200 mx-8" />

            {/* Lower Jaw Arch */}
            <div className="relative">
              <div className="flex items-start justify-center gap-1 pb-7">
                <div className="flex gap-1">
                  {LOWER_RIGHT_TEETH.map((n, idx) =>
                    renderToothButton(n, false, LOWER_ARCH_OFFSETS[idx])
                  )}
                </div>
                <div className="w-px h-20 bg-slate-200 mx-1.5" />
                <div className="flex gap-1">
                  {LOWER_LEFT_TEETH.map((n, idx) =>
                    renderToothButton(n, false, LOWER_ARCH_OFFSETS[7 - idx])
                  )}
                </div>
              </div>
              <div className="text-center text-[10px] font-extrabold uppercase tracking-widest text-pink-600 mt-2">
                Arcada Inferior
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Diagnosis / Treatment Modal (Does NOT appear below the teeth) */}
      {modalTooth !== null && activeRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          onClick={() => setModalTooth(null)}
        >
          <div
            className="w-full max-w-lg bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
                  Diagnóstico y Tratamiento
                </span>
                <h4 className="text-lg font-extrabold text-slate-900">
                  Pieza #{modalTooth} — {TOOTH_NAMES[modalTooth]}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setModalTooth(null)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editable ? (
              <form onSubmit={handleSaveToothHistory} className="space-y-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(Object.keys(CONDITION_META) as ToothCondition[]).map((cond) => {
                    const m = CONDITION_META[cond];
                    const active = draftCondition === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => handleConditionChange(cond)}
                        className={`text-left px-2.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                          active ? "ring-2 ring-slate-900" : "hover:opacity-90"
                        }`}
                        style={{
                          color: m.color,
                          backgroundColor: m.bg,
                          borderColor: active ? "#0f172a" : m.border,
                        }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Estado del Trabajo en la Pieza
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: "pendiente",
                          label: "Pendiente",
                          cls: "bg-amber-100 border-amber-400 text-amber-900",
                        },
                        {
                          id: "en_proceso",
                          label: "En Proceso",
                          cls: "bg-sky-100 border-sky-400 text-sky-900",
                        },
                        {
                          id: "completado",
                          label: "Completado",
                          cls: "bg-emerald-100 border-emerald-400 text-emerald-900",
                        },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setDraftStatus(st.id)}
                        className={`py-2 px-2 rounded-xl border text-xs font-extrabold transition-all ${
                          draftStatus === st.id
                            ? `${st.cls} ring-2 ring-slate-900`
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Costo Estimado (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftCost}
                    onChange={(e) => setDraftCost(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Notas Clínicas / Observaciones
                  </label>
                  <textarea
                    rows={2}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value.toUpperCase())}
                    placeholder="Ej: Caries mesial, requiere resina..."
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs uppercase"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-extrabold py-2.5 rounded-xl text-xs shadow-sm"
                  >
                    Guardar / Actualizar Historial
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTooth(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-600">Diagnóstico / Tratamiento:</span>
                  <span
                    className="font-bold px-2.5 py-0.5 rounded-md"
                    style={{
                      color: CONDITION_META[activeRecord.condition].color,
                      backgroundColor: CONDITION_META[activeRecord.condition].bg,
                    }}
                  >
                    {CONDITION_META[activeRecord.condition].label}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-600">Estado:</span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      WORK_STATUS_META[activeRecord.status].badgeClass
                    }`}
                  >
                    {WORK_STATUS_META[activeRecord.status].label}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-600">Costo Estimado:</span>
                  <span className="font-bold text-slate-900">
                    ${activeRecord.estimatedCost.toFixed(2)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 block mb-1 font-medium">
                    Observaciones Clínicas:
                  </span>
                  <p className="text-slate-800 text-xs">
                    {activeRecord.notes || "Sin observaciones clínicas registradas."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

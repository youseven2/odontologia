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
import { AlertCircle, CheckCircle2, Clock, FilePlus2, Info } from "lucide-react";

interface OdontogramProps {
  odontogram: Record<number, ToothRecord>;
  editable?: boolean;
  onUpdateTooth?: (toothNumber: number, patch: Partial<ToothRecord>) => void;
  onGenerateQuoteFromTeeth?: (teeth: ToothRecord[]) => void;
}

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
      className="w-9 h-14 sm:w-10 sm:h-16 transition-transform duration-150 group-hover:scale-105"
    >
      {isUpper ? (
        <>
          {/* Roots pointing up */}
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
          {/* Crown */}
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
          {/* Occlusal detail */}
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
          {/* Crown */}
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
          {/* Occlusal detail */}
          <path
            d="M14 24 Q22 18 30 24"
            fill="none"
            stroke={stroke}
            strokeWidth="1.2"
            opacity="0.55"
          />
          {/* Roots pointing down */}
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

      {/* Extraction X overlay */}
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
  const [selectedTooth, setSelectedTooth] = useState<number>(16);

  const activeRecord: ToothRecord = odontogram[selectedTooth] || {
    toothNumber: selectedTooth,
    condition: "sano",
    status: "completado",
    notes: "",
    estimatedCost: 0,
    updatedAt: "",
  };

  const pendingOrActiveTeeth = Object.values(odontogram).filter(
    (t) => t.condition !== "sano" && t.status !== "completado"
  );

  const allAffectedTeeth = Object.values(odontogram).filter(
    (t) => t.condition !== "sano"
  );

  const renderToothButton = (num: number, isUpper: boolean) => {
    const rec = odontogram[num] || {
      toothNumber: num,
      condition: "sano" as ToothCondition,
      status: "completado" as ToothWorkStatus,
      notes: "",
      estimatedCost: 0,
      updatedAt: "",
    };
    const meta = CONDITION_META[rec.condition];
    const isSelected = selectedTooth === num;

    return (
      <button
        key={num}
        type="button"
        onClick={() => setSelectedTooth(num)}
        title={`Pieza #${num} - ${TOOTH_NAMES[num]} (${meta.label})`}
        className={`group relative flex flex-col items-center p-1 rounded-xl border transition-all ${
          isSelected
            ? "bg-slate-900/5 border-slate-900 ring-2 ring-teal-500/40 shadow-sm"
            : rec.condition !== "sano"
            ? "bg-white border-slate-200 hover:border-teal-400 shadow-xs"
            : "border-transparent hover:bg-slate-100"
        }`}
      >
        {isUpper && (
          <span className="text-[11px] font-bold text-slate-700 mb-0.5">{num}</span>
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
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs"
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
          <span className="text-[11px] font-bold text-slate-700 mt-0.5">{num}</span>
        )}
        <span
          className="text-[9px] font-semibold px-1 rounded mt-0.5"
          style={{ color: meta.color, backgroundColor: meta.bg }}
        >
          {meta.short}
        </span>
      </button>
    );
  };

  const handleConditionChange = (cond: ToothCondition) => {
    if (!editable || !onUpdateTooth) return;
    const defaultPrice = CONDITION_META[cond].defaultPrice;
    onUpdateTooth(selectedTooth, {
      condition: cond,
      status: cond === "sano" ? "completado" : activeRecord.status === "completado" ? "pendiente" : activeRecord.status,
      estimatedCost: cond === "sano" ? 0 : activeRecord.estimatedCost || defaultPrice,
    });
  };

  return (
    <div className="space-y-5">
      {/* Legend & Quick Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(CONDITION_META) as ToothCondition[]).map((key) => {
            const m = CONDITION_META[key];
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md border"
                style={{
                  color: m.color,
                  backgroundColor: m.bg,
                  borderColor: m.border,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: m.color }}
                />
                {m.label}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pendiente
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> En Proceso
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Completado
          </span>
        </div>
      </div>

      {/* Dental Arch Diagram */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs overflow-x-auto">
        <div className="min-w-[680px] space-y-6">
          {/* Upper Arch */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
              <span>Cuadrante I (Sup. Derecho)</span>
              <span>Arcada Superior</span>
              <span>Cuadrante II (Sup. Izquierdo)</span>
            </div>
            <div className="flex items-center justify-center gap-1 sm:gap-1.5">
              <div className="flex gap-1">{UPPER_RIGHT_TEETH.map((n) => renderToothButton(n, true))}</div>
              <div className="w-px h-20 bg-slate-200 mx-1.5" />
              <div className="flex gap-1">{UPPER_LEFT_TEETH.map((n) => renderToothButton(n, true))}</div>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-200" />

          {/* Lower Arch */}
          <div>
            <div className="flex items-center justify-center gap-1 sm:gap-1.5">
              <div className="flex gap-1">{LOWER_RIGHT_TEETH.map((n) => renderToothButton(n, false))}</div>
              <div className="w-px h-20 bg-slate-200 mx-1.5" />
              <div className="flex gap-1">{LOWER_LEFT_TEETH.map((n) => renderToothButton(n, false))}</div>
            </div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mt-2 px-2">
              <span>Cuadrante IV (Inf. Derecho)</span>
              <span>Arcada Inferior</span>
              <span>Cuadrante III (Inf. Izquierdo)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Tooth Inspector + Pieces to Repair List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inspector */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Pieza Dental Seleccionada
              </span>
              <h4 className="text-lg font-bold text-slate-900">
                Pieza #{selectedTooth} — {TOOTH_NAMES[selectedTooth]}
              </h4>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                WORK_STATUS_META[activeRecord.status].badgeClass
              }`}
            >
              {WORK_STATUS_META[activeRecord.status].label}
            </span>
          </div>

          {editable ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Diagnóstico / Tratamiento
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(CONDITION_META) as ToothCondition[]).map((cond) => {
                    const m = CONDITION_META[cond];
                    const active = activeRecord.condition === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => handleConditionChange(cond)}
                        className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                          active
                            ? "ring-2 ring-slate-900 shadow-xs"
                            : "hover:opacity-90"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Estado del Trabajo
                  </label>
                  <select
                    value={activeRecord.status}
                    onChange={(e) =>
                      onUpdateTooth?.(selectedTooth, {
                        status: e.target.value as ToothWorkStatus,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="completado">Completado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Costo Estimado (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={activeRecord.estimatedCost}
                    onChange={(e) =>
                      onUpdateTooth?.(selectedTooth, {
                        estimatedCost: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Notas Clínicas / Observaciones
                </label>
                <textarea
                  rows={2}
                  value={activeRecord.notes}
                  onChange={(e) =>
                    onUpdateTooth?.(selectedTooth, { notes: e.target.value })
                  }
                  placeholder="Ej: Caries mesial, requiere resina A2..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600">Condición / Tratamiento:</span>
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
                <span className="text-slate-600">Costo Estimado:</span>
                <span className="font-bold text-slate-900">
                  ${activeRecord.estimatedCost.toFixed(2)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600 block mb-1 font-medium">
                  Detalle Clínico:
                </span>
                <p className="text-slate-800">
                  {activeRecord.notes || "Pieza sin observaciones clínicas registradas."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Summary of Teeth to Repair / History */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <Info className="w-4 h-4 text-teal-600" />
                Piezas a Reparar e Historial ({allAffectedTeeth.length})
              </h4>
            </div>

            {allAffectedTeeth.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Todas las piezas dentales se encuentran sanas.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {allAffectedTeeth.map((t) => {
                  const m = CONDITION_META[t.condition];
                  return (
                    <button
                      key={t.toothNumber}
                      type="button"
                      onClick={() => setSelectedTooth(t.toothNumber)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                        selectedTooth === t.toothNumber
                          ? "border-teal-500 bg-teal-50/40"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ color: m.color, backgroundColor: m.bg }}
                        >
                          #{t.toothNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {m.label}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {t.notes || TOOTH_NAMES[t.toothNumber]}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-xs font-bold text-slate-800">
                          ${t.estimatedCost.toFixed(0)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500">
                          {t.status === "completado" ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ) : t.status === "en_proceso" ? (
                            <Clock className="w-3 h-3 text-sky-600" />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-amber-500" />
                          )}
                          {WORK_STATUS_META[t.status].label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {editable && onGenerateQuoteFromTeeth && pendingOrActiveTeeth.length > 0 && (
            <button
              type="button"
              onClick={() => onGenerateQuoteFromTeeth(pendingOrActiveTeeth)}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              Generar Presupuesto ({pendingOrActiveTeeth.length} piezas pendientes)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

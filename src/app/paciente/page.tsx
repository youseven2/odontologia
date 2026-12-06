"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Odontogram } from "@/components/Odontogram";
import { useClinic } from "@/context/ClinicContext";
import { DOCTORS, TIME_SLOTS } from "@/lib/dental-constants";
import {
  buildGmailComposeUrl,
  buildGoogleCalendarUrl,
  downloadIcsFile,
  downloadPaymentReceiptPDF,
  downloadQuotePDF,
} from "@/lib/integrations";
import { Patient, PaymentMethod, Quote } from "@/types/dental";
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  LogOut,
  Mail,
  Search,
  Stethoscope,
  UserPlus,
} from "lucide-react";

type PatientTab = "odontograma" | "agendar" | "presupuestos";

function PatientPortalContent() {
  const searchParams = useSearchParams();
  const {
    db,
    findPatientByIdentifier,
    addPatient,
    addAppointment,
    markGmailSynced,
    registerPayment,
  } = useClinic();

  const [identifier, setIdentifier] = useState("");
  const [activePatientId, setActivePatientId] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [showRegister, setShowRegister] = useState(false);

  // Registration form for new patients
  const [regCedula, setRegCedula] = useState("");
  const [regName, setRegName] = useState("");
  const [regGmail, setRegGmail] = useState("");
  const [regPhone, setRegPhone] = useState("");

  const [tab, setTab] = useState<PatientTab>("odontograma");

  // Appointment booking state
  const [todayStr, setTodayStr] = useState("2026-12-06");
  const [aptDate, setAptDate] = useState("2026-12-06");
  useEffect(() => {
    const t = new Date().toISOString().slice(0, 10);
    setTodayStr(t);
    setAptDate(t);
  }, []);
  const [aptTime, setAptTime] = useState("09:00");
  const [aptDoctor, setAptDoctor] = useState(DOCTORS[0]);
  const [aptReason, setAptReason] = useState("");
  const [aptSuccessId, setAptSuccessId] = useState<string | null>(null);

  // Payment modal state
  const [payingQuote, setPayingQuote] = useState<Quote | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Pago Móvil");
  const [payReference, setPayReference] = useState("");
  const [payMsg, setPayMsg] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "agendar" || t === "presupuestos" || t === "odontograma") {
      setTab(t);
    }
  }, [searchParams]);

  const patient: Patient | undefined = useMemo(
    () => db.patients.find((p) => p.id === activePatientId),
    [db.patients, activePatientId]
  );

  const patientAppointments = useMemo(() => {
    if (!patient) return [];
    return db.appointments
      .filter((a) => a.patientId === patient.id)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [db.appointments, patient]);

  const occupiedSlotsOnDate = useMemo(() => {
    return new Set(
      db.appointments
        .filter((a) => a.date === aptDate && a.status !== "cancelada")
        .map((a) => a.time)
    );
  }, [db.appointments, aptDate]);

  const patientQuotes = useMemo(() => {
    if (!patient) return [];
    return db.quotes.filter((q) => q.patientId === patient.id);
  }, [db.quotes, patient]);

  const patientPayments = useMemo(() => {
    if (!patient) return [];
    return db.payments.filter((p) => p.patientId === patient.id);
  }, [db.payments, patient]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    const found = findPatientByIdentifier(identifier);
    if (found) {
      setActivePatientId(found.id);
    } else {
      setLookupError(
        "No encontramos un paciente con esa cédula o Gmail. Puedes registrarte como paciente nuevo abajo."
      );
    }
  };

  const handleQuickDemo = (cedula: string) => {
    const found = findPatientByIdentifier(cedula);
    if (found) {
      setIdentifier(cedula);
      setActivePatientId(found.id);
      setLookupError("");
    }
  };

  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regCedula.trim() || !regName.trim() || !regGmail.trim()) return;
    const created = addPatient(
      {
        cedula: regCedula.trim(),
        fullName: regName.trim(),
        gmail: regGmail.trim(),
        phone: regPhone.trim() || "584120000000",
        birthDate: "",
        address: "",
        allergies: "Por definir en consulta",
        medicalNotes: "Registro en línea desde Portal del Paciente.",
      },
      `Paciente (${regCedula.trim()})`
    );
    setActivePatientId(created.id);
    setShowRegister(false);
  };

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !aptReason.trim()) return;
    if (occupiedSlotsOnDate.has(aptTime)) return;
    const created = addAppointment(
      {
        patientId: patient.id,
        patientName: patient.fullName,
        patientCedula: patient.cedula,
        patientGmail: patient.gmail,
        patientPhone: patient.phone,
        date: aptDate,
        time: aptTime,
        durationMinutes: 45,
        reason: aptReason.trim(),
        doctor: aptDoctor,
        gmailSynced: false,
      },
      `Paciente (C.I. ${patient.cedula})`
    );
    setAptReason("");
    setAptSuccessId(created.id);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingQuote || !patient) return;
    const amount = Number(payAmount);
    if (isNaN(amount) || amount <= 0) return;

    const payment = registerPayment(
      {
        quoteId: payingQuote.id,
        amount,
        method: payMethod,
        reference: payReference.trim() || `REF-${Date.now().toString().slice(-6)}`,
        notes: `Pago desde Portal Paciente (${payingQuote.code})`,
      },
      `Paciente (C.I. ${patient.cedula})`
    );
    if (payment) {
      setPayMsg(
        `Pago registrado con éxito. Recibo ${payment.receiptNumber} listo para descargar en PDF.`
      );
      setPayingQuote(null);
      setPayAmount("");
      setPayReference("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
        {!patient ? (
          <div className="max-w-xl mx-auto mt-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="text-center space-y-2 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Portal del Paciente
                </h1>
                <p className="text-sm text-slate-600">
                  Ingresa tu <strong>número de cédula</strong> o tu{" "}
                  <strong>correo Gmail</strong> para ver tu odontograma, historial
                  clínico, agendar citas y gestionar tus pagos.
                </p>
              </div>

              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Cédula de Identidad o Correo Gmail
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Ej: 25123456 o maria.rojas.dental@gmail.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                {lookupError && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-3">
                    {lookupError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-xs transition-colors"
                >
                  Ingresar a mi Historial
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Pacientes de demostración (clic para probar):
                </p>
                <div className="flex flex-wrap gap-2">
                  {db.patients.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleQuickDemo(p.cedula)}
                      className="text-xs bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                    >
                      C.I. {p.cedula} ({p.fullName.split(" ")[0]})
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => setShowRegister(!showRegister)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
                >
                  <UserPlus className="w-4 h-4" />
                  {showRegister
                    ? "Ocultar registro nuevo"
                    : "¿Primera vez? Regístrate con tu Cédula y Gmail"}
                </button>
              </div>
            </div>

            {showRegister && (
              <form
                onSubmit={handleRegisterPatient}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
              >
                <h2 className="font-bold text-slate-900">Registro de Nuevo Paciente</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Número de Cédula *"
                    value={regCedula}
                    onChange={(e) => setRegCedula(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nombre Completo *"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Correo Gmail *"
                    value={regGmail}
                    onChange={(e) => setRegGmail(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Teléfono WhatsApp (ej: 584121234567)"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  Crear Ficha Clínica y Entrar
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Patient Header Banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 mb-1">
                  <span>HISTORIAL CLÍNICO POR CÉDULA</span>
                  <span>•</span>
                  <span>C.I. {patient.cedula}</span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {patient.fullName}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Gmail: <strong>{patient.gmail}</strong> | WhatsApp:{" "}
                  <strong>+{patient.phone}</strong> | Alergias:{" "}
                  <strong>{patient.allergies || "Ninguna"}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab("odontograma")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    tab === "odontograma"
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Stethoscope className="w-4 h-4" />
                  Odontograma y Piezas
                </button>
                <button
                  type="button"
                  onClick={() => setTab("agendar")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    tab === "agendar"
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Agenda y Gmail ({patientAppointments.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("presupuestos")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    tab === "presupuestos"
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Presupuestos y Pagos ({patientQuotes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActivePatientId(null)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </div>
            </div>

            {/* TAB 1: Odontograma */}
            {tab === "odontograma" && (
              <div className="space-y-4">
                <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 text-xs sm:text-sm text-teal-900">
                  <strong>Tu Mapa Dental Interactivo:</strong> Haz clic en cualquier
                  pieza dental para ver qué tratamiento tiene pendiente, en proceso o
                  completado, junto con las notas del especialista.
                </div>
                <Odontogram odontogram={patient.odontogram} editable={false} />
              </div>
            )}

            {/* TAB 2: Agendar y Sincronizar Gmail */}
            {tab === "agendar" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleBookAppointment}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 h-fit"
                >
                  <h2 className="font-bold text-slate-900 flex items-center gap-2">
                    <CalendarPlus className="w-5 h-5 text-teal-600" />
                    Solicitar Nueva Cita
                  </h2>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Fecha deseada
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      required
                      value={aptDate}
                      onChange={(e) => setAptDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Horarios disponibles (ordenados por hora)
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIME_SLOTS.map((slot) => {
                        const taken = occupiedSlotsOnDate.has(slot);
                        const active = aptTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={taken}
                            onClick={() => setAptTime(slot)}
                            className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                              taken
                                ? "bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed"
                                : active
                                ? "bg-teal-600 text-white border-teal-600"
                                : "bg-white text-slate-700 border-slate-200 hover:border-teal-400"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Especialista
                    </label>
                    <select
                      value={aptDoctor}
                      onChange={(e) => setAptDoctor(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {DOCTORS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Motivo de la consulta / Pieza dental
                    </label>
                    <input
                      type="text"
                      required
                      value={aptReason}
                      onChange={(e) => setAptReason(e.target.value)}
                      placeholder="Ej: Revisión molar 16 o limpieza dental"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm shadow-xs"
                  >
                    Confirmar Solicitud de Cita
                  </button>

                  {aptSuccessId && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ¡Cita solicitada! Puedes sincronizarla con tu Google Calendar o
                      Gmail en la lista de la derecha.
                    </div>
                  )}
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                  <h2 className="font-bold text-slate-900">
                    Mis Citas Programadas (Ordenadas por Hora)
                  </h2>
                  {patientAppointments.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No tienes citas registradas todavía.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {patientAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                                {apt.date} • {apt.time}
                              </span>
                              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                                {apt.status}
                              </span>
                              {apt.gmailSynced && (
                                <span className="text-[11px] text-emerald-700 font-semibold">
                                  ✓ Sincronizada
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-slate-900 mt-1.5">
                              {apt.reason}
                            </p>
                            <p className="text-xs text-slate-500">{apt.doctor}</p>
                          </div>

                          <div className="flex flex-wrap gap-2 shrink-0">
                            <a
                              href={buildGoogleCalendarUrl(apt)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                markGmailSynced(apt.id, `Paciente (C.I. ${patient.cedula})`)
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              Google Calendar
                            </a>
                            <a
                              href={buildGmailComposeUrl(apt)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-lg"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              Gmail
                            </a>
                            <button
                              type="button"
                              onClick={() => downloadIcsFile(apt)}
                              className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg"
                            >
                              .ICS
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Presupuestos y Pagos */}
            {tab === "presupuestos" && (
              <div className="space-y-6">
                {payMsg && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      {payMsg}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPayMsg("")}
                      className="text-xs font-bold underline"
                    >
                      Cerrar
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {patientQuotes.map((q) => {
                    const balance = Math.max(0, q.total - q.paidAmount);
                    return (
                      <div
                        key={q.id}
                        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">
                              {q.code}
                            </span>
                            <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                              {q.status.replace("_", " ")}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 text-lg">
                            {q.title}
                          </h3>
                          <p className="text-xs text-slate-500 mb-3">
                            Emitido: {q.createdAt} • Válido hasta: {q.validUntil}
                          </p>

                          <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                            {q.items.map((it) => (
                              <div
                                key={it.id}
                                className="flex items-center justify-between"
                              >
                                <span className="text-slate-700">
                                  {it.toothNumber ? `[Pieza #${it.toothNumber}] ` : ""}
                                  {it.treatment} (x{it.quantity})
                                </span>
                                <span className="font-semibold text-slate-900">
                                  ${(it.quantity * it.unitPrice).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-slate-200 pt-3 space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Total Presupuesto:</span>
                            <span className="font-bold text-slate-900">
                              ${q.total.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Abonado:</span>
                            <span className="font-bold text-emerald-700">
                              ${q.paidAmount.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Saldo Pendiente:</span>
                            <span
                              className={`font-bold ${
                                balance > 0 ? "text-rose-600" : "text-emerald-700"
                              }`}
                            >
                              ${balance.toFixed(2)}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => downloadQuotePDF(q)}
                              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Descargar Presupuesto PDF
                            </button>
                            {balance > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPayingQuote(q);
                                  setPayAmount(String(balance));
                                }}
                                className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                Pagar / Abonar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Payment Modal */}
                {payingQuote && (
                  <form
                    onSubmit={handleSubmitPayment}
                    className="bg-white border-2 border-teal-500 rounded-2xl p-6 shadow-lg space-y-4 max-w-lg"
                  >
                    <h3 className="font-bold text-slate-900">
                      Registrar Pago para {payingQuote.code}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Monto a Pagar (USD)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          max={payingQuote.total - payingQuote.paidAmount}
                          required
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Método de Pago
                        </label>
                        <select
                          value={payMethod}
                          onChange={(e) =>
                            setPayMethod(e.target.value as PaymentMethod)
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          <option value="Pago Móvil">Pago Móvil</option>
                          <option value="Transferencia">Transferencia</option>
                          <option value="Tarjeta">Tarjeta</option>
                          <option value="Zelle">Zelle</option>
                          <option value="Efectivo">Efectivo</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Número de Referencia / Comprobante
                      </label>
                      <input
                        type="text"
                        value={payReference}
                        onChange={(e) => setPayReference(e.target.value)}
                        placeholder="Ej: 00482910"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-xl text-sm"
                      >
                        Confirmar Pago
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayingQuote(null)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-xl text-sm"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                {/* Receipts List */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                  <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    Mis Recibos de Pago ({patientPayments.length})
                  </h3>
                  {patientPayments.length === 0 ? (
                    <p className="text-xs text-slate-500">No hay recibos emitidos.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {patientPayments.map((pay) => {
                        const q = db.quotes.find((qt) => qt.id === pay.quoteId);
                        return (
                          <div
                            key={pay.id}
                            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                          >
                            <div>
                              <span className="font-bold text-slate-900">
                                {pay.receiptNumber}
                              </span>{" "}
                              <span className="text-slate-500 text-xs">
                                • {pay.date} • {pay.method} (Ref: {pay.reference})
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-emerald-700">
                                ${pay.amount.toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={() => downloadPaymentReceiptPDF(pay, q)}
                                className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Recibo PDF
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function PatientPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando Portal del Paciente...
        </div>
      }
    >
      <PatientPortalContent />
    </Suspense>
  );
}

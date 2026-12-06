"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Odontogram } from "@/components/Odontogram";
import { useClinic } from "@/context/ClinicContext";
import { CONDITION_META, DOCTORS, TIME_SLOTS } from "@/lib/dental-constants";
import {
  buildGoogleCalendarUrl,
  buildWhatsAppReminderUrl,
  downloadPaymentReceiptPDF,
  downloadQuotePDF,
} from "@/lib/integrations";
import {
  AccountingType,
  LogModule,
  PaymentMethod,
  QuoteItem,
  ShowcaseWork,
  ToothRecord,
} from "@/types/dental";
import {
  Activity,
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  Download,
  FilePlus2,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";

type AdminTab =
  | "dashboard"
  | "agenda"
  | "pacientes"
  | "presupuestos"
  | "contabilidad"
  | "web"
  | "logs";

export default function AdminPage() {
  const {
    db,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    addPatient,
    updateTooth,
    addAppointment,
    updateAppointmentStatus,
    markWhatsAppReminded,
    addQuote,
    registerPayment,
    addAccountingEntry,
    addShowcaseWork,
    deleteShowcaseWork,
    resetDemoData,
  } = useClinic();

  // Auth State
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("dashboard");

  // Agenda State
  const [todayStr, setTodayStr] = useState("2026-12-06");
  const [selectedDate, setSelectedDate] = useState("2026-12-06");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2026, 11, 1));
  useEffect(() => {
    const d = new Date();
    const t = d.toISOString().slice(0, 10);
    setTodayStr(t);
    setSelectedDate(t);
    setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  }, []);

  useEffect(() => {
    if (db.patients.length > 0) {
      setNewAptPatientId((prev) => prev || db.patients[0].id);
      setSelectedPatientId((prev) => prev || db.patients[0].id);
      setQuotePatientId((prev) => prev || db.patients[0].id);
    }
  }, [db.patients]);
  const [newAptPatientId, setNewAptPatientId] = useState(db.patients[0]?.id ?? "");
  const [newAptTime, setNewAptTime] = useState("09:00");
  const [newAptDoctor, setNewAptDoctor] = useState(DOCTORS[0]);
  const [newAptReason, setNewAptReason] = useState("");

  // Patients & Odontogram State
  const [patientQuery, setPatientQuery] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState(db.patients[0]?.id ?? "");
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [npCedula, setNpCedula] = useState("");
  const [npName, setNpName] = useState("");
  const [npGmail, setNpGmail] = useState("");
  const [npPhone, setNpPhone] = useState("");
  const [npAllergies, setNpAllergies] = useState("");

  // Quotes Builder State
  const [quotePatientId, setQuotePatientId] = useState(db.patients[0]?.id ?? "");
  const [quoteTitle, setQuoteTitle] = useState("Plan de Tratamiento Odontológico");
  const [quoteDiscount, setQuoteDiscount] = useState(0);
  const [quoteNotes, setQuoteNotes] = useState("");
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([
    {
      id: "qi-init",
      toothNumber: 16,
      treatment: "Evaluación y Limpieza Dental",
      description: "Profilaxis ultrasónica",
      quantity: 1,
      unitPrice: 40,
    },
  ]);

  // Accounting State
  const [accType, setAccType] = useState<AccountingType>("egreso");
  const [accCategory, setAccCategory] = useState("Insumos Dentales");
  const [accDesc, setAccDesc] = useState("");
  const [accAmount, setAccAmount] = useState("");

  // Showcase Web State
  const [workTitle, setWorkTitle] = useState("");
  const [workSpecialty, setWorkSpecialty] =
    useState<ShowcaseWork["specialty"]>("Estética Dental");
  const [workTeeth, setWorkTeeth] = useState("");
  const [workInitials, setWorkInitials] = useState("");
  const [workDuration, setWorkDuration] = useState("");
  const [workSummary, setWorkSummary] = useState("");
  const [workBefore, setWorkBefore] = useState("");
  const [workAfter, setWorkAfter] = useState("");

  // Logs Filter
  const [logModuleFilter, setLogModuleFilter] = useState<string>("Todos");
  const [logSearch, setLogSearch] = useState("");

  // Computed KPIs
  const todayAppointments = useMemo(
    () =>
      db.appointments
        .filter((a) => a.date === todayStr && a.status !== "cancelada")
        .sort((a, b) => a.time.localeCompare(b.time)),
    [db.appointments, todayStr]
  );

  const selectedDayAppointments = useMemo(
    () =>
      db.appointments
        .filter((a) => a.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [db.appointments, selectedDate]
  );

  const financials = useMemo(() => {
    const income = db.accounting
      .filter((e) => e.type === "ingreso")
      .reduce((acc, e) => acc + e.amount, 0);
    const expenses = db.accounting
      .filter((e) => e.type === "egreso")
      .reduce((acc, e) => acc + e.amount, 0);
    const receivable = db.quotes.reduce(
      (acc, q) => acc + Math.max(0, q.total - q.paidAmount),
      0
    );
    return { income, expenses, net: income - expenses, receivable };
  }, [db.accounting, db.quotes]);

  const filteredPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    if (!q) return db.patients;
    return db.patients.filter(
      (p) =>
        p.cedula.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.gmail.toLowerCase().includes(q)
    );
  }, [db.patients, patientQuery]);

  const activePatient =
    db.patients.find((p) => p.id === selectedPatientId) ?? db.patients[0];

  const filteredLogs = useMemo(() => {
    return db.logs.filter((l) => {
      const modOk = logModuleFilter === "Todos" || l.module === logModuleFilter;
      const q = logSearch.trim().toLowerCase();
      const textOk =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q);
      return modOk && textOk;
    });
  }, [db.logs, logModuleFilter, logSearch]);

  // Calendar grid helper
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number } | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      cells.push({ dateStr, dayNum: d });
    }
    return cells;
  }, [calendarMonth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    const res = await loginAdmin(username, password);
    setAuthLoading(false);
    if (!res.ok) {
      setAuthError(res.error || "Credenciales incorrectas");
    }
  };

  const handleGenerateQuoteFromTeeth = (teeth: ToothRecord[]) => {
    if (!activePatient) return;
    const items: QuoteItem[] = teeth.map((t, idx) => ({
      id: `qi-auto-${Date.now()}-${idx}`,
      toothNumber: t.toothNumber,
      treatment: CONDITION_META[t.condition].label,
      description: t.notes || `Tratamiento en pieza #${t.toothNumber}`,
      quantity: 1,
      unitPrice: t.estimatedCost || CONDITION_META[t.condition].defaultPrice,
    }));
    setQuotePatientId(activePatient.id);
    setQuoteTitle(`Plan Dental ${activePatient.fullName} (C.I. ${activePatient.cedula})`);
    setQuoteItems(items);
    setTab("presupuestos");
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = db.patients.find((p) => p.id === newAptPatientId);
    if (!pat || !newAptReason.trim()) return;
    addAppointment({
      patientId: pat.id,
      patientName: pat.fullName,
      patientCedula: pat.cedula,
      patientGmail: pat.gmail,
      patientPhone: pat.phone,
      date: selectedDate,
      time: newAptTime,
      durationMinutes: 45,
      reason: newAptReason.trim(),
      doctor: newAptDoctor,
      status: "confirmada",
    });
    setNewAptReason("");
  };

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = db.patients.find((p) => p.id === quotePatientId);
    if (!pat || quoteItems.length === 0) return;
    const subtotal = quoteItems.reduce(
      (acc, it) => acc + it.quantity * it.unitPrice,
      0
    );
    const total = Math.max(0, subtotal - Number(quoteDiscount || 0));
    addQuote({
      patientId: pat.id,
      patientName: pat.fullName,
      patientCedula: pat.cedula,
      patientGmail: pat.gmail,
      title: quoteTitle,
      items: quoteItems,
      discount: Number(quoteDiscount || 0),
      total,
      notes: quoteNotes,
      validUntil: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    });
    setQuoteNotes("");
  };

  const exportAccountingCSV = () => {
    const header = "Fecha,Tipo,Categoria,Descripcion,Monto\n";
    const rows = db.accounting
      .map(
        (e) =>
          `${e.date},${e.type},"${e.category}","${e.description.replace(/"/g, '""')}",${e.amount.toFixed(
            2
          )}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contabilidad-odontocare-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-5"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Acceso al Consultorio
              </h1>
              <p className="text-xs text-slate-500">
                Ingresa tus credenciales administrativas para gestionar citas,
                odontogramas, presupuestos, contabilidad y logs.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Usuario Administrador
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {authError && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm transition-colors"
            >
              {authLoading ? "Verificando..." : "Iniciar Sesión"}
            </button>
          </form>
        </main>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "dashboard", label: "Resumen", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "agenda", label: "Agenda y Calendario", icon: <CalendarDays className="w-4 h-4" /> },
    { id: "pacientes", label: "Pacientes y Odontograma", icon: <Users className="w-4 h-4" /> },
    { id: "presupuestos", label: "Presupuestos y PDF", icon: <FileText className="w-4 h-4" /> },
    { id: "contabilidad", label: "Contabilidad", icon: <DollarSign className="w-4 h-4" /> },
    { id: "web", label: "Trabajos Web", icon: <Sparkles className="w-4 h-4" /> },
    { id: "logs", label: "Logs", icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1 space-y-6">
        {/* Admin Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  tab === item.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              title="Restaurar datos de demostración"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reiniciar Demo
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir (admin)
            </button>
          </div>
        </div>

        {/* 1. DASHBOARD */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <span className="text-xs font-semibold text-slate-500">Citas para Hoy</span>
                <div className="text-3xl font-extrabold text-slate-900 mt-1">
                  {todayAppointments.length}
                </div>
                <span className="text-xs text-teal-700 font-medium">
                  Ordenadas por hora
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <span className="text-xs font-semibold text-slate-500">Ingresos Totales</span>
                <div className="text-3xl font-extrabold text-emerald-700 mt-1">
                  ${financials.income.toFixed(2)}
                </div>
                <span className="text-xs text-slate-500">Cobros registrados</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <span className="text-xs font-semibold text-slate-500">Utilidad Neta</span>
                <div className="text-3xl font-extrabold text-slate-900 mt-1">
                  ${financials.net.toFixed(2)}
                </div>
                <span className="text-xs text-slate-500">
                  Egresos: ${financials.expenses.toFixed(2)}
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <span className="text-xs font-semibold text-slate-500">
                  Cuentas por Cobrar
                </span>
                <div className="text-3xl font-extrabold text-amber-600 mt-1">
                  ${financials.receivable.toFixed(2)}
                </div>
                <span className="text-xs text-slate-500">
                  {db.patients.length} pacientes activos
                </span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-900">
                  Agenda de Hoy ({todayStr}) — Ordenada por Hora
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("agenda")}
                  className="text-xs font-bold text-teal-700 hover:underline"
                >
                  Ver calendario completo →
                </button>
              </div>
              {todayAppointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No hay citas para hoy.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {todayAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="bg-slate-900 text-white font-bold text-xs px-3 py-1.5 rounded-lg">
                          {apt.time}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {apt.patientName}{" "}
                            <span className="text-xs font-normal text-slate-500">
                              (C.I. {apt.patientCedula})
                            </span>
                          </p>
                          <p className="text-xs text-slate-600">
                            {apt.reason} • {apt.doctor}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={buildWhatsAppReminderUrl(apt)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => markWhatsAppReminded(apt.id)}
                          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {apt.whatsappRemindedAt ? "Reenviar WhatsApp" : "Recordar WhatsApp"}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. AGENDA Y CALENDARIO */}
        {tab === "agenda" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Calendar */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900 capitalize">
                  {calendarMonth.toLocaleDateString("es-ES", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
                {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />;
                  const count = db.appointments.filter(
                    (a) => a.date === cell.dateStr && a.status !== "cancelada"
                  ).length;
                  const isSelected = selectedDate === cell.dateStr;
                  const isToday = todayStr === cell.dateStr;

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedDate(cell.dateStr)}
                      className={`h-12 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-teal-600 text-white border-teal-600 shadow-xs"
                          : isToday
                          ? "bg-teal-50 text-teal-900 border-teal-300"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span>{cell.dayNum}</span>
                      {count > 0 && (
                        <span
                          className={`text-[10px] px-1.5 rounded-full ${
                            isSelected
                              ? "bg-white/25 text-white"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Quick New Appointment */}
              <form
                onSubmit={handleCreateAppointment}
                className="pt-4 border-t border-slate-200 space-y-3"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Agendar Cita para {selectedDate}
                </h3>
                <select
                  value={newAptPatientId}
                  onChange={(e) => setNewAptPatientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {db.patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} (C.I. {p.cedula})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newAptTime}
                    onChange={(e) => setNewAptTime(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newAptDoctor}
                    onChange={(e) => setNewAptDoctor(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {DOCTORS.map((d) => (
                      <option key={d} value={d}>
                        {d.split("(")[0].trim()}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Motivo / Tratamiento"
                  value={newAptReason}
                  onChange={(e) => setNewAptReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs"
                >
                  Agregar Cita al Día
                </button>
              </form>
            </div>

            {/* Day Schedule Ordered by Hour */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  Citas del {selectedDate} (Ordenadas por Hora)
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {selectedDayAppointments.length} cita(s)
                </span>
              </div>

              {selectedDayAppointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-12 text-center">
                  No hay citas programadas para esta fecha.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedDayAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="border border-slate-200 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="bg-slate-900 text-white font-bold text-xs px-2.5 py-1 rounded-lg">
                            {apt.time}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {apt.patientName} — C.I. {apt.patientCedula}
                            </p>
                            <p className="text-xs text-slate-500">
                              {apt.reason} • {apt.doctor}
                            </p>
                          </div>
                        </div>

                        <select
                          value={apt.status}
                          onChange={(e) =>
                            updateAppointmentStatus(
                              apt.id,
                              e.target.value as typeof apt.status
                            )
                          }
                          className="text-xs font-bold rounded-lg border border-slate-300 px-2.5 py-1 bg-slate-50"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="confirmada">Confirmada</option>
                          <option value="completada">Completada</option>
                          <option value="cancelada">Cancelada</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <a
                          href={buildWhatsAppReminderUrl(apt)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => markWhatsAppReminded(apt.id)}
                          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {apt.whatsappRemindedAt
                            ? `Recordado (${apt.whatsappRemindedAt})`
                            : "Enviar Recordatorio WhatsApp"}
                        </a>
                        <a
                          href={buildGoogleCalendarUrl(apt)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          Google Calendar
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. PACIENTES Y ODONTOGRAMA */}
        {tab === "pacientes" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={patientQuery}
                    onChange={(e) => setPatientQuery(e.target.value)}
                    placeholder="Buscar paciente por Cédula, Nombre o Gmail..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewPatient(!showNewPatient)}
                  className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
                >
                  <Plus className="w-4 h-4" />
                  Nuevo Paciente
                </button>
              </div>

              {showNewPatient && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!npCedula || !npName || !npGmail) return;
                    const created = addPatient({
                      cedula: npCedula.trim(),
                      fullName: npName.trim(),
                      gmail: npGmail.trim(),
                      phone: npPhone.trim() || "584120000000",
                      birthDate: "",
                      address: "",
                      allergies: npAllergies || "Ninguna",
                      medicalNotes: "",
                    });
                    setSelectedPatientId(created.id);
                    setShowNewPatient(false);
                    setNpCedula("");
                    setNpName("");
                    setNpGmail("");
                    setNpPhone("");
                    setNpAllergies("");
                  }}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input
                    required
                    placeholder="Cédula *"
                    value={npCedula}
                    onChange={(e) => setNpCedula(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    placeholder="Nombre Completo *"
                    value={npName}
                    onChange={(e) => setNpName(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Correo Gmail *"
                    value={npGmail}
                    onChange={(e) => setNpGmail(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    placeholder="WhatsApp (ej: 584121234567)"
                    value={npPhone}
                    onChange={(e) => setNpPhone(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    placeholder="Alergias"
                    value={npAllergies}
                    onChange={(e) => setNpAllergies(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 text-white font-bold rounded-lg text-sm py-2"
                  >
                    Guardar Paciente
                  </button>
                </form>
              )}

              <div className="flex flex-wrap gap-2">
                {filteredPatients.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPatientId(p.id)}
                    className={`px-3.5 py-2 rounded-xl border text-left text-xs transition-colors ${
                      activePatient?.id === p.id
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="font-bold">{p.fullName}</div>
                    <div className="opacity-80">C.I. {p.cedula}</div>
                  </button>
                ))}
              </div>
            </div>

            {activePatient && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Odontograma Clínico: {activePatient.fullName} (C.I.{" "}
                      {activePatient.cedula})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Gmail: {activePatient.gmail} • WhatsApp: +{activePatient.phone} •
                      Alergias: {activePatient.allergies}
                    </p>
                  </div>
                </div>

                <Odontogram
                  odontogram={activePatient.odontogram}
                  editable={true}
                  onUpdateTooth={(toothNum, patch) =>
                    updateTooth(activePatient.id, toothNum, patch)
                  }
                  onGenerateQuoteFromTeeth={handleGenerateQuoteFromTeeth}
                />
              </div>
            )}
          </div>
        )}

        {/* 4. PRESUPUESTOS, ÓRDENES Y RECIBOS PDF */}
        {tab === "presupuestos" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateQuote}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 h-fit"
            >
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <FilePlus2 className="w-5 h-5 text-teal-600" />
                Nuevo Presupuesto / Orden de Trabajo
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Paciente
                </label>
                <select
                  value={quotePatientId}
                  onChange={(e) => setQuotePatientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {db.patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} (C.I. {p.cedula})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Título del Plan / Orden
                </label>
                <input
                  type="text"
                  required
                  value={quoteTitle}
                  onChange={(e) => setQuoteTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Ítems / Tratamientos
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuoteItems([
                        ...quoteItems,
                        {
                          id: `qi-${Date.now()}`,
                          toothNumber: undefined,
                          treatment: "Tratamiento Dental",
                          description: "",
                          quantity: 1,
                          unitPrice: 50,
                        },
                      ])
                    }
                    className="text-xs font-bold text-teal-700 hover:underline"
                  >
                    + Agregar Ítem
                  </button>
                </div>

                {quoteItems.map((it, idx) => (
                  <div
                    key={it.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Pieza"
                        value={it.toothNumber ?? ""}
                        onChange={(e) => {
                          const copy = [...quoteItems];
                          copy[idx].toothNumber = e.target.value
                            ? Number(e.target.value)
                            : undefined;
                          setQuoteItems(copy);
                        }}
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Tratamiento"
                        value={it.treatment}
                        onChange={(e) => {
                          const copy = [...quoteItems];
                          copy[idx].treatment = e.target.value;
                          setQuoteItems(copy);
                        }}
                        className="flex-1 rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="USD"
                        value={it.unitPrice}
                        onChange={(e) => {
                          const copy = [...quoteItems];
                          copy[idx].unitPrice = Number(e.target.value) || 0;
                          setQuoteItems(copy);
                        }}
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuoteItems(quoteItems.filter((_, i) => i !== idx))
                        }
                        className="text-rose-500 px-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Descuento (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={quoteDiscount}
                    onChange={(e) => setQuoteDiscount(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-col justify-end text-right">
                  <span className="text-xs text-slate-500">Total Neto</span>
                  <span className="text-xl font-extrabold text-teal-700">
                    $
                    {Math.max(
                      0,
                      quoteItems.reduce((a, b) => a + b.quantity * b.unitPrice, 0) -
                        quoteDiscount
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Emitir Presupuesto / Orden
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {db.quotes.map((q) => {
                const balance = Math.max(0, q.total - q.paidAmount);
                const quotePayments = db.payments.filter((p) => p.quoteId === q.id);
                return (
                  <div
                    key={q.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
                          {q.code}
                        </span>
                        <h3 className="font-bold text-slate-900 mt-1">
                          {q.patientName} (C.I. {q.patientCedula})
                        </h3>
                        <p className="text-xs text-slate-500">{q.title}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-extrabold text-slate-900">
                          ${q.total.toFixed(2)}
                        </div>
                        <div className="text-xs font-semibold text-emerald-700">
                          Pagado: ${q.paidAmount.toFixed(2)} | Saldo: $
                          {balance.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => downloadQuotePDF(q)}
                        className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Cotización PDF
                      </button>
                      {balance > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            registerPayment({
                              quoteId: q.id,
                              amount: balance,
                              method: "Efectivo" as PaymentMethod,
                              reference: `CAJA-${Date.now().toString().slice(-4)}`,
                              notes: `Cancelación en consultorio (${q.code})`,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Registrar Pago Total (${balance.toFixed(2)})
                        </button>
                      )}
                      {quotePayments.map((pay) => (
                        <button
                          key={pay.id}
                          type="button"
                          onClick={() => downloadPaymentReceiptPDF(pay, q)}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Recibo {pay.receiptNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. CONTABILIDAD */}
        {tab === "contabilidad" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Ingresos</span>
                  <div className="text-2xl font-extrabold text-emerald-700">
                    ${financials.income.toFixed(2)}
                  </div>
                </div>
                <TrendingUp className="w-8 h-8 text-emerald-500" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Egresos</span>
                  <div className="text-2xl font-extrabold text-rose-600">
                    ${financials.expenses.toFixed(2)}
                  </div>
                </div>
                <TrendingDown className="w-8 h-8 text-rose-500" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Balance Neto Consultorio
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900">
                    ${financials.net.toFixed(2)}
                  </div>
                </div>
                <DollarSign className="w-8 h-8 text-teal-600" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(accAmount);
                  if (!accDesc.trim() || isNaN(amt) || amt <= 0) return;
                  addAccountingEntry({
                    type: accType,
                    category: accCategory,
                    description: accDesc.trim(),
                    amount: amt,
                    date: todayStr,
                    createdBy: "admin",
                  });
                  setAccDesc("");
                  setAccAmount("");
                }}
                className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 h-fit"
              >
                <h3 className="font-bold text-slate-900">Registrar Movimiento</h3>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value as AccountingType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="egreso">Egreso / Gasto</option>
                  <option value="ingreso">Ingreso Adicional</option>
                </select>
                <select
                  value={accCategory}
                  onChange={(e) => setAccCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="Insumos Dentales">Insumos Dentales</option>
                  <option value="Laboratorio Dental">Laboratorio Dental</option>
                  <option value="Nómina y Honorarios">Nómina y Honorarios</option>
                  <option value="Alquiler y Servicios">Alquiler y Servicios</option>
                  <option value="Tratamientos Odontológicos">
                    Tratamientos Odontológicos
                  </option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Descripción del movimiento"
                  value={accDesc}
                  onChange={(e) => setAccDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Monto USD"
                  value={accAmount}
                  onChange={(e) => setAccAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-sm"
                >
                  Guardar Asiento Contable
                </button>
              </form>

              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">Libro Diario de Contabilidad</h3>
                  <button
                    type="button"
                    onClick={exportAccountingCSV}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exportar CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Fecha</th>
                        <th className="py-2.5 px-3">Tipo</th>
                        <th className="py-2.5 px-3">Categoría</th>
                        <th className="py-2.5 px-3">Descripción</th>
                        <th className="py-2.5 px-3 text-right">Monto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.accounting.map((e) => (
                        <tr key={e.id}>
                          <td className="py-2.5 px-3 whitespace-nowrap">{e.date}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold ${
                                e.type === "ingreso"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {e.type.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-medium">{e.category}</td>
                          <td className="py-2.5 px-3 text-slate-600">{e.description}</td>
                          <td
                            className={`py-2.5 px-3 text-right font-bold ${
                              e.type === "ingreso" ? "text-emerald-700" : "text-rose-600"
                            }`}
                          >
                            {e.type === "ingreso" ? "+" : "-"}${e.amount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. TRABAJOS REALIZADOS (WEB PÚBLICA) */}
        {tab === "web" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!workTitle.trim() || !workSummary.trim()) return;
                addShowcaseWork({
                  title: workTitle.trim(),
                  specialty: workSpecialty,
                  teethInvolved: workTeeth || "General",
                  patientInitials: workInitials || "P.D.",
                  duration: workDuration || "2 sesiones",
                  summary: workSummary.trim(),
                  beforeNote: workBefore || "Evaluación clínica inicial.",
                  afterNote: workAfter || "Rehabilitación estética y funcional exitosa.",
                  accentColor: "from-teal-500 to-cyan-600",
                  featured: true,
                });
                setWorkTitle("");
                setWorkSummary("");
                setWorkBefore("");
                setWorkAfter("");
              }}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 h-fit"
            >
              <h3 className="font-bold text-slate-900">
                Publicar Trabajo Realizado en la Web
              </h3>
              <input
                required
                placeholder="Título del caso (ej: Carillas en Porcelana)"
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={workSpecialty}
                onChange={(e) =>
                  setWorkSpecialty(e.target.value as ShowcaseWork["specialty"])
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="Estética Dental">Estética Dental</option>
                <option value="Implantología">Implantología</option>
                <option value="Ortodoncia">Ortodoncia</option>
                <option value="Endodoncia">Endodoncia</option>
                <option value="Rehabilitación Oral">Rehabilitación Oral</option>
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Piezas (ej: 11-21)"
                  value={workTeeth}
                  onChange={(e) => setWorkTeeth(e.target.value)}
                  className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                />
                <input
                  placeholder="Iniciales (A.B.)"
                  value={workInitials}
                  onChange={(e) => setWorkInitials(e.target.value)}
                  className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                />
                <input
                  placeholder="Duración"
                  value={workDuration}
                  onChange={(e) => setWorkDuration(e.target.value)}
                  className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Resumen clínico del trabajo realizado"
                value={workSummary}
                onChange={(e) => setWorkSummary(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                placeholder="Diagnóstico Inicial (Antes)"
                value={workBefore}
                onChange={(e) => setWorkBefore(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                placeholder="Resultado Final (Después)"
                value={workAfter}
                onChange={(e) => setWorkAfter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Publicar en Página Web
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {db.showcaseWorks.map((w) => (
                <div
                  key={w.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                      {w.specialty} • {w.teethInvolved}
                    </span>
                    <h4 className="font-bold text-slate-900 mt-1">{w.title}</h4>
                    <p className="text-xs text-slate-600 mt-1">{w.summary}</p>
                    <p className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {w.afterNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteShowcaseWork(w.id)}
                    className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg shrink-0"
                    title="Eliminar de la web"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. SISTEMA DE LOGS */}
        {tab === "logs" && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                Sistema de Logs y Auditoría ({filteredLogs.length})
              </h2>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  placeholder="Filtrar logs..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                />
                <select
                  value={logModuleFilter}
                  onChange={(e) => setLogModuleFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs bg-white"
                >
                  {[
                    "Todos",
                    "Auth",
                    "Agenda",
                    "Pacientes",
                    "Odontograma",
                    "Presupuestos",
                    "Pagos",
                    "Contabilidad",
                    "WhatsApp",
                    "Gmail",
                    "Web",
                  ].map((m: string) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Fecha / Hora</th>
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3">Módulo</th>
                    <th className="py-2.5 px-3">Acción</th>
                    <th className="py-2.5 px-3">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-slate-500">
                        {new Date(l.timestamp).toLocaleString("es-ES")}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {l.actor}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                          {l.module as LogModule}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-teal-800">
                        {l.action}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{l.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

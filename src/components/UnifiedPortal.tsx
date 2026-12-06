"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Odontogram } from "@/components/Odontogram";
import { DentalMenuButton, DentalIconName } from "@/components/DentalMenuButton";
import { useClinic } from "@/context/ClinicContext";
import { CONDITION_META, DOCTORS, TIME_SLOTS } from "@/lib/dental-constants";
import {
  buildGmailComposeUrl,
  buildGoogleCalendarUrl,
  buildWhatsAppConfirmationUrl,
  buildWhatsAppReminderUrl,
  downloadIcsFile,
  downloadPatientHistoryPDF,
  downloadPaymentReceiptPDF,
  downloadQuotePDF,
  formatPhoneDisplay,
  normalizeVenezuelaWhatsApp,
} from "@/lib/integrations";
import { processFlyerImage } from "@/lib/image-upload";
import {
  AccountingType,
  Appointment,
  LogModule,
  Patient,
  PaymentMethod,
  Quote,
  QuoteItem,
  ShowcaseWork,
  ToothRecord,
} from "@/types/dental";
import {
  Activity,
  ArrowLeft,
  Ban,
  BarChart3,
  Bell,
  Calendar,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  Download,
  FilePlus2,
  FileText,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  PauseCircle,
  Percent,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";

type PatientTab = "menu" | "historia" | "cotizacion" | "pagos" | "agendar";
type AdminTab =
  | "menu"
  | "dashboard"
  | "agenda"
  | "pacientes"
  | "usuarios"
  | "presupuestos"
  | "contabilidad"
  | "web"
  | "logs";

export function UnifiedPortal({ initialTab }: { initialTab?: string }) {
  const {
    db,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    findPatientByIdentifier,
    addPatient,
    updatePatientStatus,
    updatePatientPassword,
    deletePatient,
    updateTooth,
    addAppointment,
    updateAppointmentStatus,
    markWhatsAppReminded,
    markGmailSynced,
    addQuote,
    registerPayment,
    addAccountingEntry,
    addShowcaseWork,
    deleteShowcaseWork,
    addDiscount,
    deleteDiscount,
    resetDemoData,
  } = useClinic();

  // Unified Login State (validates Paciente OR Admin)
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [adminMode, setAdminMode] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [activePatientId, setActivePatientId] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  // New Patient Registration (Un Nombre + Un Apellido)
  const [regCedula, setRegCedula] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regGmail, setRegGmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // Forgot Password Modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [fpCedula, setFpCedula] = useState("");
  const [fpFirstName, setFpFirstName] = useState("");
  const [fpLastName, setFpLastName] = useState("");
  const [fpVerifiedPatient, setFpVerifiedPatient] = useState<Patient | null>(null);
  const [fpNewPass, setFpNewPass] = useState("");
  const [fpConfirmPass, setFpConfirmPass] = useState("");
  const [fpError, setFpError] = useState("");
  const [fpSuccess, setFpSuccess] = useState("");

  // Patient Tabs
  const [patientTab, setPatientTab] = useState<PatientTab>(
    initialTab === "agendar" ? "agendar" : "menu"
  );

  // Admin Tabs
  const [adminTab, setAdminTab] = useState<AdminTab>("menu");
  const [userSearch, setUserSearch] = useState("");
  const [abonoQuoteId, setAbonoQuoteId] = useState<string | null>(null);
  const [abonoAmount, setAbonoAmount] = useState("");
  const [abonoMethod, setAbonoMethod] = useState<PaymentMethod>("Efectivo");
  const [abonoRef, setAbonoRef] = useState("");
  const [createdPatientMsg, setCreatedPatientMsg] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passError, setPassError] = useState("");

  // Dates (SSR-safe)
  const [todayStr, setTodayStr] = useState("2026-12-06");
  const [aptDate, setAptDate] = useState("2026-12-06");
  const [selectedDate, setSelectedDate] = useState("2026-12-06");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2026, 11, 1));

  useEffect(() => {
    const d = new Date();
    const t = d.toISOString().slice(0, 10);
    setTodayStr(t);
    setAptDate(t);
    setSelectedDate(t);
    setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  }, []);

  // Patient Appointment Booking
  const [aptTime, setAptTime] = useState("09:00");
  const [aptDoctor, setAptDoctor] = useState(DOCTORS[0]);
  const [aptReason, setAptReason] = useState("");
  const [aptSuccessId, setAptSuccessId] = useState<string | null>(null);

  // Patient Payment
  const [payingQuote, setPayingQuote] = useState<Quote | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Pago Móvil");
  const [payReference, setPayReference] = useState("");
  const [payMsg, setPayMsg] = useState("");

  // Admin States
  const [newAptPatientId, setNewAptPatientId] = useState("");
  const [newAptTime, setNewAptTime] = useState("09:00");
  const [newAptDoctor, setNewAptDoctor] = useState(DOCTORS[0]);
  const [newAptReason, setNewAptReason] = useState("");
  const [patientQuery, setPatientQuery] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [npCedula, setNpCedula] = useState("");
  const [npFirstName, setNpFirstName] = useState("");
  const [npLastName, setNpLastName] = useState("");
  const [npGmail, setNpGmail] = useState("");
  const [npPhone, setNpPhone] = useState("");
  const [npAllergies, setNpAllergies] = useState("");

  // Quote Builder
  const [quotePatientId, setQuotePatientId] = useState("");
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

  // Accounting
  const [accType, setAccType] = useState<AccountingType>("egreso");
  const [accCategory, setAccCategory] = useState("Insumos Dentales");
  const [accDesc, setAccDesc] = useState("");
  const [accAmount, setAccAmount] = useState("");

  // Web CMS (Trabajos + Descuentos)
  const [workTitle, setWorkTitle] = useState("");
  const [workSpecialty, setWorkSpecialty] =
    useState<ShowcaseWork["specialty"]>("Estética Dental");
  const [workTeeth, setWorkTeeth] = useState("");
  const [workInitials, setWorkInitials] = useState("");
  const [workDuration, setWorkDuration] = useState("");
  const [workSummary, setWorkSummary] = useState("");
  const [workBefore, setWorkBefore] = useState("");
  const [workAfter, setWorkAfter] = useState("");
  const [workImage, setWorkImage] = useState("");

  const [discTitle, setDiscTitle] = useState("");
  const [discBadge, setDiscBadge] = useState("25% OFF");
  const [discSpecialty, setDiscSpecialty] = useState("Estética Dental");
  const [discDesc, setDiscDesc] = useState("");
  const [discValid, setDiscValid] = useState("2026-12-31");
  const [discImage, setDiscImage] = useState("");
  const [imgError, setImgError] = useState("");

  // Logs
  const [logModuleFilter, setLogModuleFilter] = useState("Todos");
  const [logSearch, setLogSearch] = useState("");

  useEffect(() => {
    if (db.patients.length > 0) {
      setNewAptPatientId((p) => p || db.patients[0].id);
      setSelectedPatientId((p) => p || db.patients[0].id);
      setQuotePatientId((p) => p || db.patients[0].id);
    }
  }, [db.patients]);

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

  const occupiedSlotsOnAptDate = useMemo(() => {
    return new Set(
      db.appointments
        .filter((a) => a.date === aptDate && a.status !== "cancelada")
        .map((a) => a.time)
    );
  }, [db.appointments, aptDate]);

  const patientQuotes = useMemo(
    () => (patient ? db.quotes.filter((q) => q.patientId === patient.id) : []),
    [db.quotes, patient]
  );

  const patientPayments = useMemo(
    () => (patient ? db.payments.filter((p) => p.patientId === patient.id) : []),
    [db.payments, patient]
  );

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;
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

  const todayAppointments = useMemo(
    () =>
      db.appointments
        .filter((a) => a.date === todayStr && a.status !== "cancelada")
        .sort((a, b) => a.time.localeCompare(b.time)),
    [db.appointments, todayStr]
  );

  const pendingAppointments = useMemo(
    () =>
      db.appointments
        .filter((a) => a.status === "pendiente")
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [db.appointments]
  );

  const handleConfirmAppointmentAndWhatsApp = (apt: Appointment) => {
    updateAppointmentStatus(apt.id, "confirmada");
    markWhatsAppReminded(apt.id);
    if (typeof window !== "undefined") {
      window.open(buildWhatsAppConfirmationUrl(apt), "_blank", "noopener,noreferrer");
    }
  };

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
    if (!q) return [];
    return db.patients.filter(
      (p) =>
        p.cedula.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q)
    );
  }, [db.patients, patientQuery]);

  const activeAdminPatient =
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

  // Unified Validation Handler (detects Admin vs Patient!)
  const handleUnifiedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const idClean = identifier.trim();
    if (!idClean) return;

    // 1. Check if Administrator login
    if (adminMode || idClean.toLowerCase() === "admin") {
      setAuthLoading(true);
      const res = await loginAdmin(idClean, password);
      setAuthLoading(false);
      if (res.ok) {
        setActivePatientId(null);
        return;
      }
      setAuthError(res.error || "Contraseña de administrador incorrecta.");
      return;
    }

    // 2. Check if Patient (Cédula or Gmail)
    const found = findPatientByIdentifier(idClean);
    if (found) {
      const status = found.accountStatus ?? "activo";
      if (status !== "activo") {
        setAuthError(
          `Tu usuario se encuentra ${status.toUpperCase()}. Comunícate con el consultorio para reactivarlo.`
        );
        return;
      }
      const expectedPass = found.password ?? "123456";
      if (found.mustChangePassword && password !== expectedPass) {
        setAuthError("Ingresa tu clave inicial (123456) para actualizar tu contraseña.");
        return;
      }
      if (!found.mustChangePassword && password && password !== expectedPass) {
        setAuthError("Contraseña incorrecta.");
        return;
      }
      setActivePatientId(found.id);
      setAuthError("");
      return;
    }

    setAuthError(
      "No se encontró un Paciente (Cédula/Gmail) ni credenciales de Administrador válidas."
    );
  };

  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    const fn = regFirstName.trim().split(/\s+/)[0]?.toUpperCase() || "";
    const ln = regLastName.trim().split(/\s+/)[0]?.toUpperCase() || "";
    if (!regCedula.trim() || !fn || !ln || !regGmail.trim() || !regPassword.trim()) return;
    const created = addPatient(
      {
        cedula: regCedula.trim().toUpperCase(),
        fullName: `${fn} ${ln}`,
        gmail: regGmail.trim().toLowerCase(),
        phone: normalizeVenezuelaWhatsApp(regPhone),
        birthDate: "",
        address: "",
        allergies: "POR DEFINIR EN CONSULTA",
        medicalNotes: "REGISTRO EN LÍNEA DESDE PORTAL ÚNICO.",
        password: regPassword,
        mustChangePassword: false,
      },
      `Paciente (${regCedula.trim().toUpperCase()})`
    );
    setActivePatientId(created.id);
    setShowRegister(false);
    setRegPassword("");
    setRegFirstName("");
    setRegLastName("");
  };

  const normalizeText = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();

  const handleVerifyForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setFpError("");
    const ced = fpCedula.trim().toLowerCase();
    const fn = normalizeText(fpFirstName);
    const ln = normalizeText(fpLastName);
    const match = db.patients.find((p) => {
      if (p.cedula.toLowerCase() !== ced) return false;
      const full = normalizeText(p.fullName);
      return fn.length > 0 && ln.length > 0 && full.includes(fn) && full.includes(ln);
    });
    if (!match) {
      setFpError("Los datos ingresados (Cédula, Primer Nombre y Primer Apellido) no coinciden.");
      return;
    }
    setFpVerifiedPatient(match);
  };

  const handleResetForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setFpError("");
    if (!fpVerifiedPatient) return;
    if (fpNewPass.length < 4) {
      setFpError("La contraseña debe tener al menos 4 caracteres.");
      return;
    }
    if (fpNewPass !== fpConfirmPass) {
      setFpError("Las contraseñas no coinciden.");
      return;
    }
    updatePatientPassword(fpVerifiedPatient.id, fpNewPass);
    setFpSuccess("Contraseña actualizada correctamente. Ya puedes iniciar sesión.");
    setFpVerifiedPatient(null);
    setFpNewPass("");
    setFpConfirmPass("");
    setFpCedula("");
    setFpFirstName("");
    setFpLastName("");
  };

  const handleBookPatientApt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !aptReason.trim() || occupiedSlotsOnAptDate.has(aptTime)) return;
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
        `Pago registrado (${payment.receiptNumber}). Ya puedes descargar tu recibo PDF.`
      );
      setPayingQuote(null);
      setPayAmount("");
      setPayReference("");
    }
  };

  const handleGenerateQuoteFromTeeth = (teeth: ToothRecord[]) => {
    if (!activeAdminPatient) return;
    const items: QuoteItem[] = teeth.map((t, idx) => ({
      id: `qi-auto-${Date.now()}-${idx}`,
      toothNumber: t.toothNumber,
      treatment: CONDITION_META[t.condition].label,
      description: t.notes || `Tratamiento en pieza #${t.toothNumber}`,
      quantity: 1,
      unitPrice: t.estimatedCost || CONDITION_META[t.condition].defaultPrice,
    }));
    setQuotePatientId(activeAdminPatient.id);
    setQuoteTitle(
      `Plan Dental ${activeAdminPatient.fullName} (C.I. ${activeAdminPatient.cedula})`
    );
    setQuoteItems(items);
    setAdminTab("presupuestos");
  };

  return (
    <div className="min-h-dvh lg:h-dvh overflow-x-hidden lg:overflow-hidden flex flex-col bg-gradient-to-br from-white via-emerald-50/80 to-teal-100/70">
      <Navbar />

      <main className="flex-1 lg:overflow-hidden max-w-7xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col">
        {/* CASE A: NOT AUTHENTICATED -> UNIFIED VALIDATION SCREEN */}
        {!isAdmin && !patient && (
          <div className="flex-1 flex items-center justify-center overflow-y-auto py-4">
            <div className="w-full max-w-md bg-white/95 border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-lg space-y-5 my-auto">
              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !adminMode;
                    setAdminMode(next);
                    setAuthError("");
                    setIdentifier(next ? "admin" : "");
                    setPassword("");
                  }}
                  title="Portal de Acceso"
                  className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-300 to-pink-300 text-slate-900 flex items-center justify-center mx-auto shadow-xs hover:scale-105 transition-transform cursor-pointer"
                >
                  <KeyRound className="w-6 h-6" />
                </button>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800">
                  {adminMode ? "Acceso Administrativo" : "Portal del Paciente"}
                </h1>
                <p className="text-xs text-slate-600">
                  {adminMode
                    ? "Ingresa tus credenciales de administrador del consultorio."
                    : "Ingresa con tu usuario creado o regístrate abajo para consultar tu historial y agendar tu cita."}
                </p>
              </div>

              <form onSubmit={handleUnifiedLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Usuario
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Ingresa tu usuario"
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-pink-600 mb-1">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    required={adminMode}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu clave"
                    className="w-full rounded-xl border border-pink-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-bold py-2.5 rounded-xl text-sm shadow-xs transition-all"
                >
                  {authLoading ? "Validando..." : "Validar e Ingresar"}
                </button>
              </form>

              {!adminMode && (
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRegister(!showRegister)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-pink-600"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {showRegister ? "Cerrar registro" : "¿Paciente nuevo? Regístrate aquí"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(true);
                      setFpVerifiedPatient(null);
                      setFpError("");
                      setFpSuccess("");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-sky-700"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    ¿Olvidó contraseña?
                  </button>
                </div>
              )}

              {showRegister && !adminMode && (
                <form
                  onSubmit={handleRegisterPatient}
                  className="pt-3 border-t border-blue-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  <input
                    required
                    placeholder="Cédula *"
                    value={regCedula}
                    onChange={(e) => setRegCedula(e.target.value.toUpperCase())}
                    className="rounded-xl border border-blue-200 px-3 py-2 text-xs uppercase"
                  />
                  <input
                    required
                    placeholder="Un Nombre *"
                    value={regFirstName}
                    onChange={(e) =>
                      setRegFirstName(e.target.value.replace(/\s+/g, "").toUpperCase())
                    }
                    className="rounded-xl border border-blue-200 px-3 py-2 text-xs uppercase"
                  />
                  <input
                    required
                    placeholder="Un Apellido *"
                    value={regLastName}
                    onChange={(e) =>
                      setRegLastName(e.target.value.replace(/\s+/g, "").toUpperCase())
                    }
                    className="rounded-xl border border-blue-200 px-3 py-2 text-xs uppercase"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Correo Gmail *"
                    value={regGmail}
                    onChange={(e) => setRegGmail(e.target.value)}
                    className="rounded-xl border border-blue-200 px-3 py-2 text-xs"
                  />
                  <div className="flex items-center rounded-xl border border-blue-200 overflow-hidden bg-white">
                    <span className="px-2.5 py-2 bg-sky-50 text-slate-700 text-xs font-extrabold border-r border-blue-200 select-none">
                      +58
                    </span>
                    <input
                      placeholder="4121234567"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="flex-1 px-2.5 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <input
                    required
                    type="password"
                    minLength={4}
                    placeholder="Crear Contraseña *"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="sm:col-span-2 rounded-xl border border-pink-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-gradient-to-r from-sky-300 to-pink-300 text-slate-900 font-extrabold py-2 rounded-xl text-xs"
                  >
                    Crear Ficha y Entrar
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* CASE B0: PATIENT MUST UPDATE INITIAL PASSWORD (123456) */}
        {patient && !isAdmin && patient.mustChangePassword && (
          <div className="flex-1 flex items-center justify-center overflow-y-auto py-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPassError("");
                if (newPass.length < 4) {
                  setPassError("La nueva clave debe tener al menos 4 caracteres.");
                  return;
                }
                if (newPass === "123456") {
                  setPassError("Por seguridad, elige una clave diferente a 123456.");
                  return;
                }
                if (newPass !== confirmPass) {
                  setPassError("Las contraseñas no coinciden.");
                  return;
                }
                updatePatientPassword(patient.id, newPass);
                setNewPass("");
                setConfirmPass("");
              }}
              className="w-full max-w-md bg-white/95 border border-pink-200 rounded-3xl p-6 sm:p-8 shadow-lg space-y-4"
            >
              <div className="text-center space-y-1.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-300 to-pink-300 text-slate-900 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-800">
                  Actualización de Clave
                </h2>
                <p className="text-xs text-slate-600">
                  Bienvenido/a <strong>{patient.fullName}</strong> (C.I. {patient.cedula}).
                  Por ser tu primer ingreso con la clave temporal <strong>123456</strong>,
                  actualiza tu contraseña para continuar.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nueva Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Escribe tu nueva clave"
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirmar Nueva Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Repite tu nueva clave"
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              {passError && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                  {passError}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-sky-300 to-pink-300 text-slate-900 font-extrabold py-2.5 rounded-xl text-sm"
              >
                Actualizar Clave e Ingresar
              </button>
            </form>
          </div>
        )}

        {/* CASE B: VALIDATED PATIENT VIEW */}
        {patient && !isAdmin && !patient.mustChangePassword && (
          <div className="flex-1 flex flex-col overflow-hidden gap-3">
            {/* Patient Header */}
            <div className="shrink-0 bg-white/95 border border-emerald-100 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-300 to-pink-300 text-slate-900 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-800 text-sm leading-tight">
                    {patient.fullName}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    C.I. {patient.cedula} • {patient.gmail}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {patientTab !== "menu" && (
                  <button
                    type="button"
                    onClick={() => setPatientTab("menu")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-sky-100 hover:bg-sky-200 text-slate-800"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Menú Paciente
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActivePatientId(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </div>
            </div>

            {/* Scrollable Internal Panel */}
            <div className="flex-1 overflow-y-auto pr-1 pb-2 space-y-4">
              {patientTab === "menu" && (
                <div className="bg-white/85 border border-emerald-100 rounded-3xl p-6 sm:p-10 shadow-sm flex flex-col items-center justify-center min-h-[380px] gap-6">
                  <div className="text-center">
                    <h3 className="text-xl font-extrabold text-slate-800">
                      Menú del Paciente
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Selecciona un módulo para abrir su ventana
                    </p>
                  </div>
                  <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DentalMenuButton
                      label="Mi Historia"
                      icon="tooth"
                      gradient="from-pink-400 via-purple-400 to-sky-400"
                      iconColor="text-pink-500"
                      onClick={() => setPatientTab("historia")}
                    />
                    <DentalMenuButton
                      label="Cotización"
                      icon="quote"
                      gradient="from-cyan-400 via-sky-400 to-indigo-400"
                      iconColor="text-cyan-600"
                      onClick={() => setPatientTab("cotizacion")}
                    />
                    <DentalMenuButton
                      label="Métodos de Pago"
                      icon="payment"
                      gradient="from-emerald-400 via-teal-400 to-cyan-400"
                      iconColor="text-emerald-600"
                      onClick={() => setPatientTab("pagos")}
                    />
                    <DentalMenuButton
                      label="Agendar Cita"
                      icon="calendar"
                      gradient="from-rose-400 via-pink-400 to-amber-300"
                      iconColor="text-rose-500"
                      onClick={() => setPatientTab("agendar")}
                    />
                  </div>
                </div>
              )}
              {patientTab === "historia" && (
                <div className="space-y-3">
                  <div className="bg-white border border-blue-100 rounded-xl p-3 text-xs text-blue-900 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Historia Clínica:</strong> {patient.medicalNotes || "Control odontológico."}
                    </span>
                    <span className="bg-pink-50 text-pink-700 px-2.5 py-0.5 rounded-full font-bold">
                      Alergias: {patient.allergies || "Ninguna"}
                    </span>
                  </div>
                  <Odontogram odontogram={patient.odontogram} editable={false} />
                </div>
              )}

              {patientTab === "cotizacion" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {patientQuotes.map((q) => {
                    const balance = Math.max(0, q.total - q.paidAmount);
                    return (
                      <div
                        key={q.id}
                        className="bg-white border border-blue-100 rounded-2xl p-5 shadow-xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">
                            {q.code}
                          </span>
                          <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700">
                            {q.status.replace("_", " ")}
                          </span>
                        </div>
                        <h3 className="font-bold text-blue-950">{q.title}</h3>
                        <div className="space-y-1 text-xs border-t border-slate-100 pt-2">
                          {q.items.map((it) => (
                            <div key={it.id} className="flex justify-between">
                              <span>
                                {it.toothNumber ? `[#${it.toothNumber}] ` : ""}
                                {it.treatment}
                              </span>
                              <span className="font-bold">
                                ${(it.quantity * it.unitPrice).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-slate-100 pt-2 flex items-center justify-between text-sm">
                          <span className="font-bold text-blue-950">
                            Total: ${q.total.toFixed(2)}
                          </span>
                          <span
                            className={`font-bold ${
                              balance > 0 ? "text-rose-600" : "text-emerald-600"
                            }`}
                          >
                            Saldo: ${balance.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => downloadQuotePDF(q)}
                            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Descargar Cotización PDF
                          </button>
                          {balance > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayingQuote(q);
                                setPayAmount(String(balance));
                                setPatientTab("pagos");
                              }}
                              className="inline-flex items-center gap-1.5 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              Ir a Pagar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {patientTab === "pagos" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-6 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs space-y-4">
                    <h3 className="font-bold text-blue-950 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-pink-500" />
                      Métodos de Pago Disponibles
                    </h3>
                    {payMsg && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                        {payMsg}
                      </div>
                    )}
                    <form onSubmit={handleSubmitPayment} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Presupuesto a Pagar
                        </label>
                        <select
                          value={payingQuote?.id ?? ""}
                          onChange={(e) => {
                            const q = patientQuotes.find((qt) => qt.id === e.target.value) ?? null;
                            setPayingQuote(q);
                            if (q) setPayAmount(String(Math.max(0, q.total - q.paidAmount)));
                          }}
                          className="w-full rounded-xl border border-blue-200 px-3 py-2 text-sm bg-white"
                        >
                          <option value="">Selecciona una cotización...</option>
                          {patientQuotes
                            .filter((q) => q.total - q.paidAmount > 0)
                            .map((q) => (
                              <option key={q.id} value={q.id}>
                                {q.code} — Saldo: ${(q.total - q.paidAmount).toFixed(2)}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          required
                          placeholder="Monto USD"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="rounded-xl border border-blue-200 px-3 py-2 text-sm"
                        />
                        <select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                          className="rounded-xl border border-blue-200 px-3 py-2 text-sm bg-white"
                        >
                          <option value="Pago Móvil">Pago Móvil</option>
                          <option value="Transferencia">Transferencia</option>
                          <option value="Tarjeta">Tarjeta</option>
                          <option value="Zelle">Zelle</option>
                          <option value="Efectivo">Efectivo</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Número de Referencia"
                        value={payReference}
                        onChange={(e) => setPayReference(e.target.value)}
                        className="w-full rounded-xl border border-blue-200 px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!payingQuote}
                        className="w-full bg-gradient-to-r from-blue-600 to-pink-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
                      >
                        Registrar Pago
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-6 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs space-y-3">
                    <h3 className="font-bold text-blue-950">
                      Recibos Emitidos ({patientPayments.length})
                    </h3>
                    {patientPayments.map((pay) => {
                      const q = db.quotes.find((qt) => qt.id === pay.quoteId);
                      return (
                        <div
                          key={pay.id}
                          className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-bold text-blue-950">
                              {pay.receiptNumber} • ${pay.amount.toFixed(2)}
                            </div>
                            <div className="text-slate-500">
                              {pay.date} • {pay.method} (Ref: {pay.reference})
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => downloadPaymentReceiptPDF(pay, q)}
                            className="inline-flex items-center gap-1 bg-white border border-blue-200 text-blue-700 font-bold px-3 py-1.5 rounded-lg hover:bg-blue-50"
                          >
                            <Download className="w-3.5 h-3.5" />
                            PDF
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {patientTab === "agendar" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Calendar + Green/Red Availability */}
                  <div className="lg:col-span-7 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-blue-950 capitalize flex items-center gap-2">
                        <CalendarPlus className="w-4 h-4 text-pink-500" />
                        {calendarMonth.toLocaleDateString("es-ES", {
                          month: "long",
                          year: "numeric",
                        })}
                      </h3>
                      <div className="flex items-center gap-3 text-[11px] font-bold">
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <span className="w-3 h-3 rounded bg-emerald-500" /> Disponible
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <span className="w-3 h-3 rounded bg-rose-500" /> No Disponible
                        </span>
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
                            className="p-1 rounded border border-blue-200"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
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
                            className="p-1 rounded border border-blue-200"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
                      {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
                        <div key={d}>{d}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((cell, idx) => {
                        if (!cell) return <div key={`pe-${idx}`} />;
                        const occupiedCount = db.appointments.filter(
                          (a) => a.date === cell.dateStr && a.status !== "cancelada"
                        ).length;
                        const isPast = cell.dateStr < todayStr;
                        const isFull = occupiedCount >= TIME_SLOTS.length || isPast;
                        const isSelected = aptDate === cell.dateStr;

                        return (
                          <button
                            key={cell.dateStr}
                            type="button"
                            disabled={isFull}
                            onClick={() => setAptDate(cell.dateStr)}
                            className={`h-9 rounded-lg border text-xs font-bold transition-all ${
                              isFull
                                ? "bg-rose-100 border-rose-300 text-rose-700 cursor-not-allowed"
                                : isSelected
                                ? "bg-emerald-600 border-emerald-700 text-white ring-2 ring-blue-500"
                                : "bg-emerald-100 border-emerald-300 text-emerald-900 hover:bg-emerald-200"
                            }`}
                          >
                            {cell.dayNum}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hourly Slots: Green = Available, Red = Unavailable */}
                    <div>
                      <p className="text-xs font-bold text-blue-950 mb-1.5">
                        Horario para el {aptDate} (Verde = Disponible / Rojo = Ocupado):
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                        {TIME_SLOTS.map((slot) => {
                          const taken = occupiedSlotsOnAptDate.has(slot);
                          const active = aptTime === slot && !taken;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={taken}
                              onClick={() => setAptTime(slot)}
                              className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                taken
                                  ? "bg-rose-500 border-rose-600 text-white line-through cursor-not-allowed opacity-90"
                                  : active
                                  ? "bg-emerald-600 border-emerald-700 text-white ring-2 ring-blue-500"
                                  : "bg-emerald-100 border-emerald-400 text-emerald-900 hover:bg-emerald-200"
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form onSubmit={handleBookPatientApt} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                      <select
                        value={aptDoctor}
                        onChange={(e) => setAptDoctor(e.target.value)}
                        className="rounded-xl border border-blue-200 px-2.5 py-2 text-xs bg-white"
                      >
                        {DOCTORS.map((d) => (
                          <option key={d} value={d}>
                            {d.split("(")[0].trim()}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        placeholder="Motivo de consulta *"
                        value={aptReason}
                        onChange={(e) => setAptReason(e.target.value.toUpperCase())}
                        className="rounded-xl border border-blue-200 px-3 py-2 text-xs uppercase"
                      />
                      <button
                        type="submit"
                        className="bg-gradient-to-r from-blue-600 to-pink-500 text-white font-bold py-2 rounded-xl text-xs"
                      >
                        Reservar {aptDate} {aptTime}
                      </button>
                    </form>
                    {aptSuccessId && (
                      <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                        ¡Cita agendada! Puedes sincronizarla con Google Calendar o Gmail a la derecha.
                      </div>
                    )}
                  </div>

                  {/* Patient's Scheduled Appointments */}
                  <div className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <h3 className="font-bold text-blue-950">
                      Mis Citas ({patientAppointments.length})
                    </h3>
                    <div className="space-y-2">
                      {patientAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="p-3 rounded-xl border border-blue-100 bg-blue-50/30 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
                              {apt.date} • {apt.time}
                            </span>
                            <span className="font-bold text-pink-600 uppercase">
                              {apt.status}
                            </span>
                          </div>
                          <p className="font-bold text-blue-950">{apt.reason}</p>
                          <div className="flex flex-wrap gap-1.5">
                            <a
                              href={buildGoogleCalendarUrl(apt)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                markGmailSynced(apt.id, `Paciente (C.I. ${patient.cedula})`)
                              }
                              className="bg-blue-600 text-white px-2.5 py-1 rounded-lg font-semibold"
                            >
                              Google Calendar
                            </a>
                            <a
                              href={buildGmailComposeUrl(apt)}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-pink-50 text-pink-700 border border-pink-200 px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1"
                            >
                              <Mail className="w-3 h-3" />
                              Gmail
                            </a>
                            <button
                              type="button"
                              onClick={() => downloadIcsFile(apt)}
                              className="bg-white border border-blue-200 text-blue-800 px-2 py-1 rounded-lg font-semibold"
                            >
                              .ICS
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CASE C: VALIDATED ADMINISTRATOR VIEW */}
        {isAdmin && (
          <div className="flex-1 flex flex-col overflow-hidden gap-3">
            {/* Admin Top Bar */}
            <div className="shrink-0 bg-white/95 border border-emerald-100 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {adminTab !== "menu" && (
                  <button
                    type="button"
                    onClick={() => setAdminTab("menu")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-sky-100 hover:bg-sky-200 text-slate-800"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Menú Principal
                  </button>
                )}
                <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                  Panel Odontológico — Centro Odontológico Emanuel.25
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-pink-700 bg-pink-50 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> admin
                </span>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="p-1.5 rounded-lg border border-sky-200 text-sky-700 hover:bg-sky-50"
                  title="Reiniciar Demo"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </div>
            </div>

            {/* Admin Scrollable Workspace */}
            <div className="flex-1 overflow-y-auto pr-1 pb-2 space-y-4">
              {/* Pending Appointments Alert Banner */}
              {pendingAppointments.length > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs sm:text-sm">
                      <Bell className="w-4 h-4 text-amber-600 animate-pulse" />
                      <span>
                        Aviso: Tienes {pendingAppointments.length} cita(s) reservada(s) pendiente(s) por confirmar
                      </span>
                    </div>
                    {adminTab !== "agenda" && (
                      <button
                        type="button"
                        onClick={() => setAdminTab("agenda")}
                        className="text-xs font-bold text-amber-900 underline"
                      >
                        Ir a Agenda
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {pendingAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="bg-white border border-amber-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-slate-800">
                            {apt.patientName} (C.I. {apt.patientCedula})
                          </span>
                          <span className="block text-[11px] text-slate-600">
                            📅 {apt.date} • ⏰ {apt.time} • {apt.reason}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleConfirmAppointmentAndWhatsApp(apt)}
                          className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-3 py-1.5 rounded-lg text-[11px] shadow-2xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Confirmar y Enviar WhatsApp
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === "menu" && (
                <div className="bg-white/85 border border-emerald-100 rounded-3xl p-6 sm:p-10 shadow-sm flex flex-col items-center justify-center min-h-[400px] gap-6">
                  <div className="text-center">
                    <h2 className="text-xl font-extrabold text-slate-800">
                      Menú del Consultorio
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Haz clic en cualquier botón para abrir la ventana del módulo
                    </p>
                  </div>

                  {/* 4 buttons on top row + 4 buttons on bottom row */}
                  <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {(
                      [
                        {
                          id: "dashboard",
                          label: "Resumen",
                          icon: "mirror",
                          gradient: "from-pink-400 via-purple-400 to-sky-400",
                          iconColor: "text-pink-500",
                        },
                        {
                          id: "agenda",
                          label:
                            pendingAppointments.length > 0
                              ? `Agenda (${pendingAppointments.length})`
                              : "Agenda",
                          icon: "calendar",
                          gradient: "from-cyan-400 via-sky-400 to-indigo-400",
                          iconColor: "text-cyan-600",
                        },
                        {
                          id: "pacientes",
                          label: "Odontograma",
                          icon: "tooth",
                          gradient: "from-rose-400 via-pink-400 to-amber-300",
                          iconColor: "text-rose-500",
                        },
                        {
                          id: "presupuestos",
                          label: "Cotización",
                          icon: "quote",
                          gradient: "from-sky-400 via-blue-400 to-purple-400",
                          iconColor: "text-sky-600",
                        },
                        {
                          id: "contabilidad",
                          label: "Contabilidad",
                          icon: "accounting",
                          gradient: "from-amber-400 via-orange-400 to-rose-400",
                          iconColor: "text-amber-600",
                        },
                        {
                          id: "web",
                          label: "Carrusel Home",
                          icon: "carousel",
                          gradient: "from-pink-400 via-rose-400 to-orange-300",
                          iconColor: "text-pink-600",
                        },
                        {
                          id: "logs",
                          label: "Logs Sistema",
                          icon: "logs",
                          gradient: "from-teal-400 via-emerald-400 to-sky-400",
                          iconColor: "text-teal-600",
                        },
                        {
                          id: "usuarios",
                          label: "Usuarios",
                          icon: "users",
                          gradient: "from-emerald-400 via-teal-400 to-cyan-400",
                          iconColor: "text-emerald-600",
                        },
                      ] as Array<{
                        id: AdminTab;
                        label: string;
                        icon: DentalIconName;
                        gradient: string;
                        iconColor: string;
                      }>
                    ).map((m) => (
                      <DentalMenuButton
                        key={m.id}
                        label={m.label}
                        icon={m.icon}
                        gradient={m.gradient}
                        iconColor={m.iconColor}
                        onClick={() => setAdminTab(m.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {adminTab === "usuarios" && (
                <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-base">
                        Gestión de Usuarios Creados ({db.patients.length})
                      </h3>
                      <p className="text-xs text-slate-500">
                        Verifica el estado de cada usuario, actívalo, páusalo, anúlalo o elimínalo.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Buscar usuario, cédula o Gmail..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-sky-200 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {db.patients
                      .filter((p) => {
                        const q = userSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          p.fullName.toLowerCase().includes(q) ||
                          p.cedula.toLowerCase().includes(q) ||
                          p.gmail.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => {
                        const st = u.accountStatus ?? "activo";
                        return (
                          <div
                            key={u.id}
                            className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-slate-800 text-sm">
                                  {u.fullName}
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                                    st === "activo"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : st === "pausado"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-rose-100 text-rose-800"
                                  }`}
                                >
                                  {st}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600">
                                Usuario / C.I.: <strong>{u.cedula}</strong> • Gmail:{" "}
                                <strong>{u.gmail}</strong> • Tel: {formatPhoneDisplay(u.phone)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => updatePatientStatus(u.id, "activo")}
                                disabled={st === "activo"}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 disabled:opacity-40"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Activar
                              </button>
                              <button
                                type="button"
                                onClick={() => updatePatientStatus(u.id, "pausado")}
                                disabled={st === "pausado"}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 disabled:opacity-40"
                              >
                                <PauseCircle className="w-3.5 h-3.5" />
                                Pausar
                              </button>
                              <button
                                type="button"
                                onClick={() => updatePatientStatus(u.id, "anulado")}
                                disabled={st === "anulado"}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-100 hover:bg-rose-200 text-rose-800 disabled:opacity-40"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                Anular
                              </button>
                              <button
                                type="button"
                                onClick={() => deletePatient(u.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-200 hover:bg-rose-600 hover:text-white text-slate-700 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Eliminar
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {adminTab === "dashboard" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs">
                      <span className="text-xs font-semibold text-slate-500">Citas Hoy</span>
                      <div className="text-2xl font-extrabold text-blue-700">
                        {todayAppointments.length}
                      </div>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs">
                      <span className="text-xs font-semibold text-slate-500">Ingresos</span>
                      <div className="text-2xl font-extrabold text-emerald-600">
                        ${financials.income.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-white border border-pink-100 rounded-2xl p-4 shadow-xs">
                      <span className="text-xs font-semibold text-slate-500">Utilidad Neta</span>
                      <div className="text-2xl font-extrabold text-pink-600">
                        ${financials.net.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs">
                      <span className="text-xs font-semibold text-slate-500">Por Cobrar</span>
                      <div className="text-2xl font-extrabold text-blue-950">
                        ${financials.receivable.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <h3 className="font-bold text-blue-950">
                      Agenda de Hoy ({todayStr}) — Ordenada por Hora
                    </h3>
                    {todayAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-3 rounded-xl border border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="bg-blue-600 text-white font-bold px-2.5 py-1 rounded-lg">
                            {apt.time}
                          </span>
                          <div>
                            <div className="font-bold text-blue-950">
                              {apt.patientName} (C.I. {apt.patientCedula})
                            </div>
                            <div className="text-slate-500">{apt.reason}</div>
                          </div>
                        </div>
                        <a
                          href={buildWhatsAppReminderUrl(apt)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => markWhatsAppReminded(apt.id)}
                          className="inline-flex items-center gap-1 bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Recordar WhatsApp
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === "agenda" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-blue-950 capitalize">
                        {calendarMonth.toLocaleDateString("es-ES", {
                          month: "long",
                          year: "numeric",
                        })}
                      </h3>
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
                          className="p-1 rounded border border-blue-200"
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
                          className="p-1 rounded border border-blue-200"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((cell, idx) => {
                        if (!cell) return <div key={`ae-${idx}`} />;
                        const count = db.appointments.filter(
                          (a) => a.date === cell.dateStr && a.status !== "cancelada"
                        ).length;
                        const isSel = selectedDate === cell.dateStr;
                        return (
                          <button
                            key={cell.dateStr}
                            type="button"
                            onClick={() => setSelectedDate(cell.dateStr)}
                            className={`h-10 rounded-lg border text-xs font-bold flex flex-col items-center justify-center ${
                              isSel
                                ? "bg-pink-500 text-white border-pink-600"
                                : "bg-blue-50/50 text-blue-950 border-blue-100"
                            }`}
                          >
                            <span>{cell.dayNum}</span>
                            {count > 0 && <span className="text-[9px]">{count}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <form
                      onSubmit={(e) => {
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
                      }}
                      className="space-y-2 pt-2 border-t border-slate-100"
                    >
                      <select
                        value={newAptPatientId}
                        onChange={(e) => setNewAptPatientId(e.target.value)}
                        className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs bg-white"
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
                          className="rounded-xl border border-blue-200 px-2 py-1.5 text-xs bg-white"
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
                          className="rounded-xl border border-blue-200 px-2 py-1.5 text-xs bg-white"
                        >
                          {DOCTORS.map((d) => (
                            <option key={d} value={d}>
                              {d.split("(")[0].trim()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        required
                        placeholder="Motivo de cita"
                        value={newAptReason}
                        onChange={(e) => setNewAptReason(e.target.value)}
                        className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-2 rounded-xl text-xs"
                      >
                        Agendar en {selectedDate}
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-7 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <h3 className="font-bold text-blue-950">
                      Citas del {selectedDate} (Ordenadas por Hora)
                    </h3>
                    {selectedDayAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-3 rounded-xl border border-blue-100 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold bg-blue-600 text-white px-2.5 py-0.5 rounded">
                            {apt.time} — {apt.patientName}
                          </span>
                          <select
                            value={apt.status}
                            onChange={(e) => {
                              const next = e.target.value as typeof apt.status;
                              if (next === "confirmada" && apt.status !== "confirmada") {
                                handleConfirmAppointmentAndWhatsApp(apt);
                              } else {
                                updateAppointmentStatus(apt.id, next);
                              }
                            }}
                            className="border border-blue-200 rounded px-2 py-0.5 font-bold"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmada">Confirmada</option>
                            <option value="completada">Completada</option>
                            <option value="cancelada">Cancelada</option>
                          </select>
                        </div>
                        <p className="text-slate-600">
                          {apt.reason} • {apt.doctor}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {apt.status === "pendiente" && (
                            <button
                              type="button"
                              onClick={() => handleConfirmAppointmentAndWhatsApp(apt)}
                              className="bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3 py-1 rounded-lg font-bold inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3 h-3" />
                              Confirmar y Enviar WhatsApp
                            </button>
                          )}
                          <a
                            href={buildWhatsAppReminderUrl(apt)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => markWhatsAppReminded(apt.id)}
                            className="bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            Recordatorio WhatsApp
                          </a>
                          <a
                            href={buildGoogleCalendarUrl(apt)}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg font-bold"
                          >
                            Google Calendar
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === "pacientes" && (
                <div className="space-y-3">
                  <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          value={patientQuery}
                          onChange={(e) => setPatientQuery(e.target.value)}
                          placeholder="Buscar paciente por número de cédula o nombres..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNewPatient(!showNewPatient)}
                        className="inline-flex items-center gap-1 bg-pink-300 hover:bg-pink-400 text-slate-900 text-xs font-bold px-3.5 py-2 rounded-xl"
                      >
                        <Plus className="w-3.5 h-3.5" /> Nuevo Paciente
                      </button>
                    </div>

                    {filteredPatients.length > 0 && (
                      <div className="divide-y divide-slate-100 border border-sky-100 rounded-xl overflow-hidden bg-sky-50/40">
                        {filteredPatients.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPatientId(p.id);
                              setPatientQuery("");
                            }}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-sky-100/70 flex items-center justify-between"
                          >
                            <span className="font-bold text-slate-800">{p.fullName}</span>
                            <span className="text-slate-500">C.I. {p.cedula}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {showNewPatient && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const fn = npFirstName.trim().split(/\s+/)[0]?.toUpperCase() || "";
                          const ln = npLastName.trim().split(/\s+/)[0]?.toUpperCase() || "";
                          if (!npCedula || !fn || !ln || !npGmail) return;
                          const created = addPatient({
                            cedula: npCedula.trim().toUpperCase(),
                            fullName: `${fn} ${ln}`,
                            gmail: npGmail.trim().toLowerCase(),
                            phone: normalizeVenezuelaWhatsApp(npPhone),
                            birthDate: "",
                            address: "",
                            allergies: (npAllergies || "NINGUNA").toUpperCase(),
                            medicalNotes: "",
                            password: "123456",
                            mustChangePassword: true,
                          });
                          setSelectedPatientId(created.id);
                          setShowNewPatient(false);
                          setCreatedPatientMsg(
                            `Usuario creado automáticamente -> Usuario (Cédula): ${created.cedula} | Clave inicial: 123456`
                          );
                          setNpCedula("");
                          setNpFirstName("");
                          setNpLastName("");
                          setNpGmail("");
                          setNpPhone("");
                          setNpAllergies("");
                        }}
                        className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2"
                      >
                        <input
                          required
                          placeholder="Cédula *"
                          value={npCedula}
                          onChange={(e) => setNpCedula(e.target.value.toUpperCase())}
                          className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs uppercase"
                        />
                        <input
                          required
                          placeholder="Un Nombre *"
                          value={npFirstName}
                          onChange={(e) =>
                            setNpFirstName(e.target.value.replace(/\s+/g, "").toUpperCase())
                          }
                          className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs uppercase"
                        />
                        <input
                          required
                          placeholder="Un Apellido *"
                          value={npLastName}
                          onChange={(e) =>
                            setNpLastName(e.target.value.replace(/\s+/g, "").toUpperCase())
                          }
                          className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs uppercase"
                        />
                        <input
                          required
                          type="email"
                          placeholder="Gmail *"
                          value={npGmail}
                          onChange={(e) => setNpGmail(e.target.value)}
                          className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex items-center rounded-lg border border-blue-200 overflow-hidden bg-white">
                          <span className="px-2 py-1.5 bg-sky-50 text-slate-700 text-xs font-extrabold border-r border-blue-200 select-none">
                            +58
                          </span>
                          <input
                            placeholder="4121234567"
                            value={npPhone}
                            onChange={(e) => setNpPhone(e.target.value)}
                            className="flex-1 px-2 py-1.5 text-xs focus:outline-none"
                          />
                        </div>
                        <input
                          placeholder="Alergias"
                          value={npAllergies}
                          onChange={(e) => setNpAllergies(e.target.value.toUpperCase())}
                          className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs uppercase"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-3 bg-sky-300 text-slate-900 font-bold rounded-lg text-xs py-2"
                        >
                          Guardar Paciente
                        </button>
                      </form>
                    )}
                  </div>

                  {createdPatientMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-2">
                      <span className="font-bold">{createdPatientMsg}</span>
                      <button
                        type="button"
                        onClick={() => setCreatedPatientMsg("")}
                        className="font-bold underline"
                      >
                        Cerrar
                      </button>
                    </div>
                  )}

                  {activeAdminPatient && (
                    <>
                      {/* Historia Clínica + Imprimir PDF + Abonos del Paciente */}
                      <div className="bg-white border border-emerald-100 rounded-2xl p-4 shadow-xs space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">
                              Historia Clínica: {activeAdminPatient.fullName} (C.I.{" "}
                              {activeAdminPatient.cedula})
                            </h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                              <strong>Notas médicas:</strong>{" "}
                              {activeAdminPatient.medicalNotes || "Sin observaciones."} •{" "}
                              <strong>Alergias:</strong> {activeAdminPatient.allergies || "Ninguna"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              downloadPatientHistoryPDF(
                                activeAdminPatient,
                                db.quotes.filter((q) => q.patientId === activeAdminPatient.id),
                                db.payments.filter((p) => p.patientId === activeAdminPatient.id)
                              )
                            }
                            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-300 to-pink-300 hover:opacity-95 text-slate-900 font-extrabold text-xs px-3.5 py-2 rounded-xl shadow-xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Imprimir Historia PDF
                          </button>
                        </div>

                        {/* Pending Quotes + Abono option inside Patient History */}
                        {db.quotes
                          .filter(
                            (q) =>
                              q.patientId === activeAdminPatient.id &&
                              q.total - q.paidAmount > 0
                          )
                          .map((q) => {
                            const bal = Math.max(0, q.total - q.paidAmount);
                            return (
                              <div
                                key={q.id}
                                className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <div>
                                  <span className="font-bold text-slate-800">
                                    {q.code} — {q.title}
                                  </span>
                                  <span className="block text-slate-600">
                                    Total: ${q.total.toFixed(2)} | Abonado: $
                                    {q.paidAmount.toFixed(2)} | Saldo: ${bal.toFixed(2)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAbonoQuoteId(q.id);
                                      setAbonoAmount(String(Math.min(bal, Math.round(bal / 2) || bal)));
                                    }}
                                    className="bg-pink-300 hover:bg-pink-400 text-slate-900 font-bold px-3 py-1.5 rounded-lg"
                                  >
                                    Registrar Abono
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => downloadQuotePDF(q)}
                                    className="bg-sky-200 hover:bg-sky-300 text-slate-900 font-bold px-3 py-1.5 rounded-lg"
                                  >
                                    Cotización PDF
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                        {abonoQuoteId &&
                          db.quotes.some(
                            (q) =>
                              q.id === abonoQuoteId &&
                              q.patientId === activeAdminPatient.id
                          ) && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const amt = Number(abonoAmount);
                                if (isNaN(amt) || amt <= 0) return;
                                registerPayment({
                                  quoteId: abonoQuoteId,
                                  amount: amt,
                                  method: abonoMethod,
                                  reference:
                                    abonoRef.trim() ||
                                    `ABONO-${Date.now().toString().slice(-4)}`,
                                  notes: `Abono registrado desde Historia del Paciente`,
                                });
                                setAbonoQuoteId(null);
                                setAbonoAmount("");
                                setAbonoRef("");
                              }}
                              className="p-3 rounded-xl bg-sky-50 border border-sky-200 grid grid-cols-1 sm:grid-cols-4 gap-2"
                            >
                              <input
                                type="number"
                                step="0.01"
                                min="1"
                                required
                                placeholder="Monto Abono USD"
                                value={abonoAmount}
                                onChange={(e) => setAbonoAmount(e.target.value)}
                                className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs bg-white"
                              />
                              <select
                                value={abonoMethod}
                                onChange={(e) =>
                                  setAbonoMethod(e.target.value as PaymentMethod)
                                }
                                className="rounded-lg border border-sky-200 px-2 py-1.5 text-xs bg-white"
                              >
                                <option value="Efectivo">Efectivo</option>
                                <option value="Pago Móvil">Pago Móvil</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Tarjeta">Tarjeta</option>
                                <option value="Zelle">Zelle</option>
                              </select>
                              <input
                                placeholder="Referencia"
                                value={abonoRef}
                                onChange={(e) => setAbonoRef(e.target.value)}
                                className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs bg-white"
                              />
                              <div className="flex gap-1.5">
                                <button
                                  type="submit"
                                  className="flex-1 bg-emerald-500 text-white font-bold rounded-lg text-xs py-1.5"
                                >
                                  Confirmar Abono
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAbonoQuoteId(null)}
                                  className="px-2.5 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                                >
                                  ✕
                                </button>
                              </div>
                            </form>
                          )}
                      </div>

                      <Odontogram
                        odontogram={activeAdminPatient.odontogram}
                        editable={true}
                        onUpdateTooth={(toothNum, patch) =>
                          updateTooth(activeAdminPatient.id, toothNum, patch)
                        }
                        onGenerateQuoteFromTeeth={handleGenerateQuoteFromTeeth}
                      />
                    </>
                  )}
                </div>
              )}

              {adminTab === "presupuestos" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const pat = db.patients.find((p) => p.id === quotePatientId);
                      if (!pat) return;
                      const subtotal = quoteItems.reduce(
                        (a, b) => a + b.quantity * b.unitPrice,
                        0
                      );
                      addQuote({
                        patientId: pat.id,
                        patientName: pat.fullName,
                        patientCedula: pat.cedula,
                        patientGmail: pat.gmail,
                        title: quoteTitle,
                        items: quoteItems,
                        discount: Number(quoteDiscount || 0),
                        total: Math.max(0, subtotal - Number(quoteDiscount || 0)),
                        notes: quoteNotes,
                        validUntil: "2026-12-31",
                      });
                      setQuoteNotes("");
                    }}
                    className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3 h-fit"
                  >
                    <h3 className="font-bold text-blue-950 flex items-center gap-1.5">
                      <FilePlus2 className="w-4 h-4 text-pink-500" />
                      Emitir Presupuesto / Orden
                    </h3>
                    <select
                      value={quotePatientId}
                      onChange={(e) => setQuotePatientId(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-2 text-xs bg-white"
                    >
                      {db.patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.fullName} (C.I. {p.cedula})
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      value={quoteTitle}
                      onChange={(e) => setQuoteTitle(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-2 text-xs"
                    />
                    {quoteItems.map((it, idx) => (
                      <div key={it.id} className="flex gap-1.5">
                        <input
                          placeholder="Pieza"
                          type="number"
                          value={it.toothNumber ?? ""}
                          onChange={(e) => {
                            const c = [...quoteItems];
                            c[idx].toothNumber = e.target.value
                              ? Number(e.target.value)
                              : undefined;
                            setQuoteItems(c);
                          }}
                          className="w-16 rounded-lg border border-blue-200 px-2 py-1 text-xs"
                        />
                        <input
                          required
                          value={it.treatment}
                          onChange={(e) => {
                            const c = [...quoteItems];
                            c[idx].treatment = e.target.value;
                            setQuoteItems(c);
                          }}
                          className="flex-1 rounded-lg border border-blue-200 px-2 py-1 text-xs"
                        />
                        <input
                          required
                          type="number"
                          value={it.unitPrice}
                          onChange={(e) => {
                            const c = [...quoteItems];
                            c[idx].unitPrice = Number(e.target.value) || 0;
                            setQuoteItems(c);
                          }}
                          className="w-16 rounded-lg border border-blue-200 px-2 py-1 text-xs"
                        />
                      </div>
                    ))}
                    <div className="flex justify-between items-center text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setQuoteItems([
                            ...quoteItems,
                            {
                              id: `qi-${Date.now()}`,
                              treatment: "Tratamiento",
                              description: "",
                              quantity: 1,
                              unitPrice: 50,
                            },
                          ])
                        }
                        className="font-bold text-blue-600"
                      >
                        + Agregar ítem
                      </button>
                      <input
                        type="number"
                        placeholder="Desc. USD"
                        value={quoteDiscount}
                        onChange={(e) => setQuoteDiscount(Number(e.target.value) || 0)}
                        className="w-24 rounded-lg border border-blue-200 px-2 py-1 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-600 to-pink-500 text-white font-bold py-2 rounded-xl text-xs"
                    >
                      Guardar Presupuesto
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {db.quotes.map((q) => {
                      const bal = Math.max(0, q.total - q.paidAmount);
                      const pays = db.payments.filter((p) => p.quoteId === q.id);
                      return (
                        <div
                          key={q.id}
                          className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-2 text-xs"
                        >
                          <div className="flex justify-between">
                            <span className="font-bold text-blue-950">
                              {q.code} — {q.patientName}
                            </span>
                            <span className="font-extrabold text-pink-600">
                              ${q.total.toFixed(2)} (Saldo ${bal.toFixed(2)})
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => downloadQuotePDF(q)}
                              className="bg-blue-600 text-white px-3 py-1 rounded-lg font-bold inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> Cotización PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const pat = db.patients.find((p) => p.id === q.patientId);
                                if (pat) {
                                  downloadPatientHistoryPDF(
                                    pat,
                                    db.quotes.filter((qt) => qt.patientId === pat.id),
                                    db.payments.filter((py) => py.patientId === pat.id)
                                  );
                                }
                              }}
                              className="bg-sky-100 hover:bg-sky-200 text-slate-800 px-3 py-1 rounded-lg font-bold inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> Historia PDF
                            </button>
                            {bal > 0 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAbonoQuoteId(q.id);
                                    setAbonoAmount(String(Math.min(bal, Math.round(bal / 2) || bal)));
                                  }}
                                  className="bg-pink-300 hover:bg-pink-400 text-slate-900 px-3 py-1 rounded-lg font-bold"
                                >
                                  Abonar
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    registerPayment({
                                      quoteId: q.id,
                                      amount: bal,
                                      method: "Efectivo",
                                      reference: `CAJA-${Date.now().toString().slice(-4)}`,
                                      notes: `Pago en consultorio (${q.code})`,
                                    })
                                  }
                                  className="bg-emerald-600 text-white px-3 py-1 rounded-lg font-bold"
                                >
                                  Cobrar Saldo (${bal.toFixed(2)})
                                </button>
                              </>
                            )}
                            {pays.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => downloadPaymentReceiptPDF(p, q)}
                                className="bg-pink-50 text-pink-700 border border-pink-200 px-2.5 py-1 rounded-lg font-bold"
                              >
                                Recibo {p.receiptNumber}
                              </button>
                            ))}
                          </div>
                          {abonoQuoteId === q.id && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const amt = Number(abonoAmount);
                                if (isNaN(amt) || amt <= 0) return;
                                registerPayment({
                                  quoteId: q.id,
                                  amount: amt,
                                  method: abonoMethod,
                                  reference:
                                    abonoRef.trim() ||
                                    `ABONO-${Date.now().toString().slice(-4)}`,
                                  notes: `Abono a cotización ${q.code}`,
                                });
                                setAbonoQuoteId(null);
                                setAbonoAmount("");
                                setAbonoRef("");
                              }}
                              className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2"
                            >
                              <input
                                type="number"
                                step="0.01"
                                min="1"
                                max={bal}
                                required
                                placeholder="Monto Abono USD"
                                value={abonoAmount}
                                onChange={(e) => setAbonoAmount(e.target.value)}
                                className="rounded-lg border border-sky-200 px-2.5 py-1 text-xs"
                              />
                              <select
                                value={abonoMethod}
                                onChange={(e) =>
                                  setAbonoMethod(e.target.value as PaymentMethod)
                                }
                                className="rounded-lg border border-sky-200 px-2 py-1 text-xs bg-white"
                              >
                                <option value="Efectivo">Efectivo</option>
                                <option value="Pago Móvil">Pago Móvil</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Tarjeta">Tarjeta</option>
                                <option value="Zelle">Zelle</option>
                              </select>
                              <input
                                placeholder="Referencia"
                                value={abonoRef}
                                onChange={(e) => setAbonoRef(e.target.value)}
                                className="rounded-lg border border-sky-200 px-2.5 py-1 text-xs"
                              />
                              <div className="flex gap-1">
                                <button
                                  type="submit"
                                  className="flex-1 bg-emerald-500 text-white font-bold rounded-lg text-xs py-1"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAbonoQuoteId(null)}
                                  className="px-2 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                                >
                                  ✕
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {adminTab === "contabilidad" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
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
                    className="lg:col-span-4 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-2.5 h-fit"
                  >
                    <h3 className="font-bold text-blue-950">Nuevo Asiento Contable</h3>
                    <select
                      value={accType}
                      onChange={(e) => setAccType(e.target.value as AccountingType)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs bg-white"
                    >
                      <option value="egreso">Egreso / Gasto</option>
                      <option value="ingreso">Ingreso</option>
                    </select>
                    <input
                      required
                      placeholder="Categoría"
                      value={accCategory}
                      onChange={(e) => setAccCategory(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                    />
                    <input
                      required
                      placeholder="Descripción"
                      value={accDesc}
                      onChange={(e) => setAccDesc(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                    />
                    <input
                      required
                      type="number"
                      step="0.01"
                      placeholder="Monto USD"
                      value={accAmount}
                      onChange={(e) => setAccAmount(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white font-bold py-2 rounded-xl text-xs"
                    >
                      Registrar Movimiento
                    </button>
                  </form>

                  <div className="lg:col-span-8 bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-emerald-700 inline-flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" /> Ingresos: ${financials.income.toFixed(2)}
                      </span>
                      <span className="text-rose-600 inline-flex items-center gap-1">
                        <TrendingDown className="w-4 h-4" /> Egresos: ${financials.expenses.toFixed(2)}
                      </span>
                      <span className="text-blue-950">
                        Neto: ${financials.net.toFixed(2)}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 text-xs">
                      {db.accounting.map((e) => (
                        <div key={e.id} className="py-2 flex justify-between">
                          <div>
                            <span className="font-bold">{e.date}</span> • {e.category} —{" "}
                            <span className="text-slate-600">{e.description}</span>
                          </div>
                          <span
                            className={`font-bold ${
                              e.type === "ingreso" ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {e.type === "ingreso" ? "+" : "-"}${e.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {adminTab === "web" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Publish Work */}
                  <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <h3 className="font-bold text-blue-950 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Publicar Trabajo en Carrusel Home
                    </h3>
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
                          beforeNote: workBefore || "Evaluación inicial.",
                          afterNote: workAfter || "Resultado exitoso.",
                          accentColor: "from-blue-600 to-pink-500",
                          imageUrl: workImage || undefined,
                          featured: true,
                        });
                        setWorkTitle("");
                        setWorkSummary("");
                        setWorkImage("");
                      }}
                      className="space-y-2"
                    >
                      <input
                        required
                        placeholder="Título del trabajo *"
                        value={workTitle}
                        onChange={(e) => setWorkTitle(e.target.value)}
                        className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={workSpecialty}
                          onChange={(e) =>
                            setWorkSpecialty(e.target.value as ShowcaseWork["specialty"])
                          }
                          className="rounded-xl border border-blue-200 px-2 py-1.5 text-xs bg-white"
                        >
                          <option value="Estética Dental">Estética Dental</option>
                          <option value="Implantología">Implantología</option>
                          <option value="Ortodoncia">Ortodoncia</option>
                          <option value="Endodoncia">Endodoncia</option>
                          <option value="Rehabilitación Oral">Rehabilitación Oral</option>
                        </select>
                        <input
                          placeholder="Piezas (ej: 11-21)"
                          value={workTeeth}
                          onChange={(e) => setWorkTeeth(e.target.value)}
                          className="rounded-xl border border-blue-200 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <textarea
                        required
                        rows={2}
                        placeholder="Resumen del caso *"
                        value={workSummary}
                        onChange={(e) => setWorkSummary(e.target.value)}
                        className="w-full rounded-xl border border-blue-200 px-3 py-1.5 text-xs"
                      />
                      <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50/50 p-2.5 space-y-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                          <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                          Subir Foto o Flyer (PNG, JPG, JPEG)
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                            className="hidden"
                            onChange={async (e) => {
                              setImgError("");
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await processFlyerImage(file);
                                setWorkImage(url);
                              } catch (err) {
                                setImgError(
                                  err instanceof Error ? err.message : "Error al cargar imagen"
                                );
                              }
                            }}
                          />
                        </label>
                        {workImage && (
                          <div className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={workImage}
                              alt="Vista previa"
                              className="w-16 h-12 object-cover rounded-lg border border-sky-200"
                            />
                            <button
                              type="button"
                              onClick={() => setWorkImage("")}
                              className="text-[11px] font-bold text-rose-600"
                            >
                              Quitar foto
                            </button>
                          </div>
                        )}
                      </div>
                      {imgError && <p className="text-[11px] text-rose-600">{imgError}</p>}
                      <button
                        type="submit"
                        className="w-full bg-sky-300 text-slate-900 font-bold py-2 rounded-xl text-xs"
                      >
                        Publicar Trabajo
                      </button>
                    </form>
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      {db.showcaseWorks.map((w) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between text-xs bg-blue-50/50 p-2 rounded-lg"
                        >
                          <span className="font-semibold truncate">{w.title}</span>
                          <button
                            type="button"
                            onClick={() => deleteShowcaseWork(w.id)}
                            className="text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Publish Discount */}
                  <div className="bg-white border border-pink-100 rounded-2xl p-4 shadow-xs space-y-3">
                    <h3 className="font-bold text-pink-700 flex items-center gap-1.5">
                      <Percent className="w-4 h-4 text-pink-500" />
                      Publicar Descuento en Carrusel Home
                    </h3>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!discTitle.trim() || !discDesc.trim()) return;
                        addDiscount({
                          title: discTitle.trim(),
                          badge: discBadge.trim() || "20% OFF",
                          specialty: discSpecialty,
                          description: discDesc.trim(),
                          validUntil: discValid,
                          imageUrl: discImage || undefined,
                        });
                        setDiscTitle("");
                        setDiscDesc("");
                        setDiscImage("");
                      }}
                      className="space-y-2"
                    >
                      <input
                        required
                        placeholder="Título de la promoción *"
                        value={discTitle}
                        onChange={(e) => setDiscTitle(e.target.value)}
                        className="w-full rounded-xl border border-pink-200 px-3 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          required
                          placeholder="Etiqueta (30% OFF)"
                          value={discBadge}
                          onChange={(e) => setDiscBadge(e.target.value)}
                          className="rounded-xl border border-pink-200 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          placeholder="Especialidad"
                          value={discSpecialty}
                          onChange={(e) => setDiscSpecialty(e.target.value)}
                          className="rounded-xl border border-pink-200 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="date"
                          value={discValid}
                          onChange={(e) => setDiscValid(e.target.value)}
                          className="rounded-xl border border-pink-200 px-2 py-1.5 text-xs"
                        />
                      </div>
                      <textarea
                        required
                        rows={2}
                        placeholder="Descripción del descuento *"
                        value={discDesc}
                        onChange={(e) => setDiscDesc(e.target.value)}
                        className="w-full rounded-xl border border-pink-200 px-3 py-1.5 text-xs"
                      />
                      <div className="rounded-xl border border-dashed border-pink-300 bg-pink-50/50 p-2.5 space-y-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                          <ImageIcon className="w-3.5 h-3.5 text-pink-500" />
                          Subir Flyer de Descuento (PNG, JPG, JPEG)
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                            className="hidden"
                            onChange={async (e) => {
                              setImgError("");
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await processFlyerImage(file);
                                setDiscImage(url);
                              } catch (err) {
                                setImgError(
                                  err instanceof Error ? err.message : "Error al cargar imagen"
                                );
                              }
                            }}
                          />
                        </label>
                        {discImage && (
                          <div className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={discImage}
                              alt="Vista previa flyer"
                              className="w-16 h-12 object-cover rounded-lg border border-pink-200"
                            />
                            <button
                              type="button"
                              onClick={() => setDiscImage("")}
                              className="text-[11px] font-bold text-rose-600"
                            >
                              Quitar flyer
                            </button>
                          </div>
                        )}
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-pink-300 text-slate-900 font-bold py-2 rounded-xl text-xs"
                      >
                        Publicar Descuento
                      </button>
                    </form>
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      {db.discounts.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between text-xs bg-pink-50/60 p-2 rounded-lg"
                        >
                          <span className="font-semibold truncate">
                            [{d.badge}] {d.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteDiscount(d.id)}
                            className="text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {adminTab === "logs" && (
                <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-blue-950">
                      Logs del Sistema ({filteredLogs.length})
                    </h3>
                    <div className="flex gap-2">
                      <input
                        placeholder="Buscar..."
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        className="rounded-lg border border-blue-200 px-2.5 py-1 text-xs"
                      />
                      <select
                        value={logModuleFilter}
                        onChange={(e) => setLogModuleFilter(e.target.value)}
                        className="rounded-lg border border-blue-200 px-2 py-1 text-xs bg-white"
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
                        ].map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    {filteredLogs.map((l) => (
                      <div key={l.id} className="py-2 flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-bold text-blue-700">[{l.module as LogModule}]</span>{" "}
                          <span className="font-bold text-blue-950">{l.action}</span> —{" "}
                          <span className="text-slate-600">{l.details}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {l.actor} • {new Date(l.timestamp).toLocaleString("es-ES")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-sky-200 rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  Recuperar Contraseña
                </h3>
                <p className="text-xs text-slate-500">
                  {fpVerifiedPatient
                    ? `Identidad verificada: ${fpVerifiedPatient.fullName}`
                    : "Ingresa tu número de cédula, primer nombre y primer apellido."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {fpSuccess ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold">
                  {fpSuccess}
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full bg-gradient-to-r from-sky-300 to-pink-300 text-slate-900 font-extrabold py-2.5 rounded-xl text-xs"
                >
                  Ir a Iniciar Sesión
                </button>
              </div>
            ) : !fpVerifiedPatient ? (
              <form onSubmit={handleVerifyForgotPassword} className="space-y-3">
                <input
                  required
                  placeholder="Número de Cédula *"
                  value={fpCedula}
                  onChange={(e) => setFpCedula(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Primer Nombre *"
                  value={fpFirstName}
                  onChange={(e) => setFpFirstName(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Primer Apellido *"
                  value={fpLastName}
                  onChange={(e) => setFpLastName(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-xs"
                />
                {fpError && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    {fpError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-sky-300 to-pink-300 text-slate-900 font-extrabold py-2.5 rounded-xl text-xs"
                >
                  Verificar Datos
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetForgotPassword} className="space-y-3">
                <input
                  required
                  type="password"
                  placeholder="Actualización de Clave (Nueva Contraseña) *"
                  value={fpNewPass}
                  onChange={(e) => setFpNewPass(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-xs"
                />
                <input
                  required
                  type="password"
                  placeholder="Confirmación de Clave *"
                  value={fpConfirmPass}
                  onChange={(e) => setFpConfirmPass(e.target.value)}
                  className="w-full rounded-xl border border-pink-200 px-3.5 py-2 text-xs"
                />
                {fpError && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    {fpError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-sky-300 to-pink-300 text-slate-900 font-extrabold py-2.5 rounded-xl text-xs"
                >
                  Actualizar Contraseña
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

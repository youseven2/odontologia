"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AccountingEntry,
  Appointment,
  AppointmentStatus,
  ClinicDatabase,
  DiscountPromo,
  LogModule,
  Patient,
  PatientAccountStatus,
  Payment,
  PaymentMethod,
  Quote,
  ShowcaseWork,
  SystemLog,
  ToothRecord,
} from "@/types/dental";
import { createSeedDatabase } from "@/lib/seed-data";
import { ALL_TEETH } from "@/lib/dental-constants";

const STORAGE_KEY = "odontocare_db_v1";

interface ClinicContextValue {
  db: ClinicDatabase;
  hydrated: boolean;
  isAdmin: boolean;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  addLog: (actor: string, module: LogModule, action: string, details: string) => void;
  findPatientByIdentifier: (identifier: string) => Patient | undefined;
  addPatient: (
    data: Omit<Patient, "id" | "createdAt" | "odontogram">,
    actor?: string
  ) => Patient;
  updatePatientStatus: (
    patientId: string,
    status: PatientAccountStatus,
    actor?: string
  ) => void;
  updatePatientPassword: (patientId: string, newPassword: string) => void;
  deletePatient: (patientId: string, actor?: string) => void;
  updateTooth: (
    patientId: string,
    toothNumber: number,
    patch: Partial<ToothRecord>,
    actor?: string
  ) => void;
  addAppointment: (
    data: Omit<Appointment, "id" | "createdAt" | "status"> & { status?: AppointmentStatus },
    actor?: string
  ) => Appointment;
  updateAppointmentStatus: (id: string, status: AppointmentStatus, actor?: string) => void;
  markWhatsAppReminded: (id: string, actor?: string) => void;
  markGmailSynced: (id: string, actor?: string) => void;
  addQuote: (
    data: Omit<Quote, "id" | "code" | "createdAt" | "paidAmount" | "status">,
    actor?: string
  ) => Quote;
  registerPayment: (
    params: {
      quoteId: string;
      amount: number;
      method: PaymentMethod;
      reference: string;
      notes: string;
    },
    actor?: string
  ) => Payment | null;
  addAccountingEntry: (
    entry: Omit<AccountingEntry, "id" | "createdAt">,
    actor?: string
  ) => void;
  addShowcaseWork: (
    work: Omit<ShowcaseWork, "id" | "createdAt">,
    actor?: string
  ) => void;
  deleteShowcaseWork: (id: string, actor?: string) => void;
  addDiscount: (
    discount: Omit<DiscountPromo, "id" | "createdAt">,
    actor?: string
  ) => void;
  deleteDiscount: (id: string, actor?: string) => void;
  resetDemoData: () => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

const EMPTY_DB: ClinicDatabase = {
  patients: [],
  appointments: [],
  quotes: [],
  payments: [],
  accounting: [],
  showcaseWorks: [],
  discounts: [],
  logs: [],
};

export function ClinicProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<ClinicDatabase>(EMPTY_DB);
  const [hydrated, setHydrated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.discounts) {
          parsed.discounts = createSeedDatabase().discounts;
        }
        setDb(parsed);
      } else {
        setDb(createSeedDatabase());
      }
      const adminSession = localStorage.getItem("odontocare_admin_session");
      if (adminSession === "active") {
        setIsAdmin(true);
      }
    } catch {
      setDb(createSeedDatabase());
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota errors
    }
  }, [db, hydrated]);

  const makeLog = (
    actor: string,
    module: LogModule,
    action: string,
    details: string
  ): SystemLog => ({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    module,
    action,
    details,
  });

  const addLog = (actor: string, module: LogModule, action: string, details: string) => {
    setDb((prev) => ({
      ...prev,
      logs: [makeLog(actor, module, action, details), ...prev.logs].slice(0, 300),
    }));
  };

  const loginAdmin = async (username: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setIsAdmin(true);
        localStorage.setItem("odontocare_admin_session", "active");
        addLog("admin", "Auth", "Inicio de sesión", "Administrador autenticado en el panel.");
        return { ok: true };
      }
      addLog(
        username || "desconocido",
        "Auth",
        "Intento fallido de acceso",
        "Credenciales inválidas ingresadas en /admin."
      );
      return { ok: false, error: data.error || "Credenciales inválidas" };
    } catch {
      return { ok: false, error: "Error de conexión con el servidor" };
    }
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    localStorage.removeItem("odontocare_admin_session");
    addLog("admin", "Auth", "Cierre de sesión", "Administrador cerró sesión.");
  };

  const findPatientByIdentifier = (identifier: string) => {
    const clean = identifier.trim().toLowerCase();
    if (!clean) return undefined;
    return db.patients.find(
      (p) =>
        p.cedula.toLowerCase() === clean ||
        p.gmail.toLowerCase() === clean
    );
  };

  const addPatient = (
    data: Omit<Patient, "id" | "createdAt" | "odontogram">,
    actor = "admin"
  ): Patient => {
    const now = new Date().toISOString();
    const odontogram: Record<number, ToothRecord> = {};
    for (const num of ALL_TEETH) {
      odontogram[num] = {
        toothNumber: num,
        condition: "sano",
        status: "completado",
        notes: "",
        estimatedCost: 0,
        updatedAt: now,
      };
    }
    const newPatient: Patient = {
      ...data,
      accountStatus: data.accountStatus ?? "activo",
      password: data.password ?? "123456",
      mustChangePassword: data.mustChangePassword ?? false,
      id: `pat-${Date.now()}`,
      createdAt: now,
      odontogram,
    };
    setDb((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
      logs: [
        makeLog(
          actor,
          "Pacientes",
          "Paciente registrado",
          `${newPatient.fullName} (C.I. ${newPatient.cedula}, ${newPatient.gmail})`
        ),
        ...prev.logs,
      ],
    }));
    return newPatient;
  };

  const updatePatientStatus = (
    patientId: string,
    status: PatientAccountStatus,
    actor = "admin"
  ) => {
    setDb((prev) => {
      const target = prev.patients.find((p) => p.id === patientId);
      return {
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId ? { ...p, accountStatus: status } : p
        ),
        logs: [
          makeLog(
            actor,
            "Pacientes",
            `Estado de usuario: ${status}`,
            `${target?.fullName ?? patientId} (C.I. ${target?.cedula ?? "-"}) -> ${status}`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const updatePatientPassword = (patientId: string, newPassword: string) => {
    setDb((prev) => {
      const target = prev.patients.find((p) => p.id === patientId);
      return {
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId
            ? { ...p, password: newPassword, mustChangePassword: false }
            : p
        ),
        logs: [
          makeLog(
            `Paciente (C.I. ${target?.cedula ?? patientId})`,
            "Auth",
            "Actualización de clave",
            `El paciente ${target?.fullName ?? ""} actualizó su contraseña inicial.`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const deletePatient = (patientId: string, actor = "admin") => {
    setDb((prev) => {
      const target = prev.patients.find((p) => p.id === patientId);
      return {
        ...prev,
        patients: prev.patients.filter((p) => p.id !== patientId),
        logs: [
          makeLog(
            actor,
            "Pacientes",
            "Usuario eliminado",
            `${target?.fullName ?? patientId} (C.I. ${target?.cedula ?? "-"}) eliminado del sistema.`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const updateTooth = (
    patientId: string,
    toothNumber: number,
    patch: Partial<ToothRecord>,
    actor = "admin"
  ) => {
    const now = new Date().toISOString();
    setDb((prev) => {
      const target = prev.patients.find((p) => p.id === patientId);
      const updatedPatients = prev.patients.map((p) => {
        if (p.id !== patientId) return p;
        const currentTooth = p.odontogram[toothNumber] || {
          toothNumber,
          condition: "sano" as const,
          status: "completado" as const,
          notes: "",
          estimatedCost: 0,
          updatedAt: now,
        };
        return {
          ...p,
          odontogram: {
            ...p.odontogram,
            [toothNumber]: {
              ...currentTooth,
              ...patch,
              updatedAt: now,
            },
          },
        };
      });

      const logEntry = makeLog(
        actor,
        "Odontograma",
        `Pieza #${toothNumber} actualizada`,
        `Paciente: ${target?.fullName ?? patientId} (C.I. ${target?.cedula ?? "-"}) -> ${
          patch.condition ?? ""
        } [${patch.status ?? ""}]`
      );

      return {
        ...prev,
        patients: updatedPatients,
        logs: [logEntry, ...prev.logs],
      };
    });
  };

  const addAppointment = (
    data: Omit<Appointment, "id" | "createdAt" | "status"> & { status?: AppointmentStatus },
    actor = "admin"
  ): Appointment => {
    const newApt: Appointment = {
      ...data,
      id: `apt-${Date.now()}`,
      status: data.status ?? "pendiente",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({
      ...prev,
      appointments: [...prev.appointments, newApt],
      logs: [
        makeLog(
          actor,
          "Agenda",
          "Cita agendada",
          `${newApt.patientName} (C.I. ${newApt.patientCedula}) para ${newApt.date} a las ${newApt.time} - ${newApt.reason}`
        ),
        ...prev.logs,
      ],
    }));
    return newApt;
  };

  const updateAppointmentStatus = (
    id: string,
    status: AppointmentStatus,
    actor = "admin"
  ) => {
    setDb((prev) => {
      const target = prev.appointments.find((a) => a.id === id);
      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, status } : a
        ),
        logs: [
          makeLog(
            actor,
            "Agenda",
            `Estado de cita: ${status}`,
            `${target?.patientName ?? id} (${target?.date ?? ""} ${target?.time ?? ""})`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const markWhatsAppReminded = (id: string, actor = "admin") => {
    const today = new Date().toISOString().slice(0, 10);
    setDb((prev) => {
      const target = prev.appointments.find((a) => a.id === id);
      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, whatsappRemindedAt: today } : a
        ),
        logs: [
          makeLog(
            actor,
            "WhatsApp",
            "Recordatorio enviado",
            `Recordatorio WhatsApp enviado a ${target?.patientName ?? id} (${target?.patientPhone ?? ""}) para cita ${target?.date} ${target?.time}`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const markGmailSynced = (id: string, actor = "Paciente") => {
    setDb((prev) => {
      const target = prev.appointments.find((a) => a.id === id);
      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, gmailSynced: true } : a
        ),
        logs: [
          makeLog(
            actor,
            "Gmail",
            "Sincronización Google Calendar",
            `Cita ${target?.date} ${target?.time} sincronizada con ${target?.patientGmail}`
          ),
          ...prev.logs,
        ],
      };
    });
  };

  const addQuote = (
    data: Omit<Quote, "id" | "code" | "createdAt" | "paidAmount" | "status">,
    actor = "admin"
  ): Quote => {
    const nextNum = db.quotes.length + 1;
    const code = `PRES-2026-${String(nextNum).padStart(3, "0")}`;
    const newQuote: Quote = {
      ...data,
      id: `quo-${Date.now()}`,
      code,
      paidAmount: 0,
      status: "enviado",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({
      ...prev,
      quotes: [newQuote, ...prev.quotes],
      logs: [
        makeLog(
          actor,
          "Presupuestos",
          "Presupuesto emitido",
          `${code} para ${newQuote.patientName} (C.I. ${newQuote.patientCedula}) por $${newQuote.total.toFixed(2)}`
        ),
        ...prev.logs,
      ],
    }));
    return newQuote;
  };

  const registerPayment = (
    params: {
      quoteId: string;
      amount: number;
      method: PaymentMethod;
      reference: string;
      notes: string;
    },
    actor = "admin"
  ): Payment | null => {
    const quote = db.quotes.find((q) => q.id === params.quoteId);
    if (!quote || params.amount <= 0) return null;

    const today = new Date().toISOString().slice(0, 10);
    const nextRec = db.payments.length + 1;
    const receiptNumber = `REC-2026-${String(nextRec).padStart(3, "0")}`;
    const payment: Payment = {
      id: `pay-${Date.now()}`,
      receiptNumber,
      quoteId: quote.id,
      quoteCode: quote.code,
      patientId: quote.patientId,
      patientName: quote.patientName,
      patientCedula: quote.patientCedula,
      amount: params.amount,
      method: params.method,
      reference: params.reference,
      notes: params.notes,
      date: today,
      createdAt: today,
    };

    const newPaid = quote.paidAmount + params.amount;
    const newStatus = newPaid >= quote.total ? "pagado" : "pagado_parcial";

    const accEntry: AccountingEntry = {
      id: `acc-${Date.now()}`,
      type: "ingreso",
      category: "Tratamientos Odontológicos",
      description: `Recibo ${receiptNumber} - ${quote.patientName} (${quote.code})`,
      amount: params.amount,
      date: today,
      referenceId: payment.id,
      createdBy: actor,
      createdAt: today,
    };

    setDb((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === quote.id ? { ...q, paidAmount: newPaid, status: newStatus } : q
      ),
      payments: [payment, ...prev.payments],
      accounting: [accEntry, ...prev.accounting],
      logs: [
        makeLog(
          actor,
          "Pagos",
          "Pago y recibo registrado",
          `${receiptNumber} por $${params.amount.toFixed(2)} (${params.method}) aplicado a ${quote.code}`
        ),
        ...prev.logs,
      ],
    }));

    return payment;
  };

  const addAccountingEntry = (
    entry: Omit<AccountingEntry, "id" | "createdAt">,
    actor = "admin"
  ) => {
    const newEntry: AccountingEntry = {
      ...entry,
      id: `acc-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({
      ...prev,
      accounting: [newEntry, ...prev.accounting],
      logs: [
        makeLog(
          actor,
          "Contabilidad",
          `${entry.type === "ingreso" ? "Ingreso" : "Egreso"} registrado`,
          `${entry.category}: ${entry.description} ($${entry.amount.toFixed(2)})`
        ),
        ...prev.logs,
      ],
    }));
  };

  const addShowcaseWork = (
    work: Omit<ShowcaseWork, "id" | "createdAt">,
    actor = "admin"
  ) => {
    const newWork: ShowcaseWork = {
      ...work,
      id: `work-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({
      ...prev,
      showcaseWorks: [newWork, ...prev.showcaseWorks],
      logs: [
        makeLog(
          actor,
          "Web",
          "Caso clínico publicado",
          `${newWork.title} (${newWork.specialty})`
        ),
        ...prev.logs,
      ],
    }));
  };

  const deleteShowcaseWork = (id: string, actor = "admin") => {
    setDb((prev) => {
      const target = prev.showcaseWorks.find((w) => w.id === id);
      return {
        ...prev,
        showcaseWorks: prev.showcaseWorks.filter((w) => w.id !== id),
        logs: [
          makeLog(actor, "Web", "Caso clínico eliminado", target?.title ?? id),
          ...prev.logs,
        ],
      };
    });
  };

  const addDiscount = (
    discount: Omit<DiscountPromo, "id" | "createdAt">,
    actor = "admin"
  ) => {
    const newDisc: DiscountPromo = {
      ...discount,
      id: `disc-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({
      ...prev,
      discounts: [newDisc, ...prev.discounts],
      logs: [
        makeLog(
          actor,
          "Web",
          "Descuento publicado",
          `${newDisc.title} (${newDisc.badge})`
        ),
        ...prev.logs,
      ],
    }));
  };

  const deleteDiscount = (id: string, actor = "admin") => {
    setDb((prev) => {
      const target = prev.discounts.find((d) => d.id === id);
      return {
        ...prev,
        discounts: prev.discounts.filter((d) => d.id !== id),
        logs: [
          makeLog(actor, "Web", "Descuento eliminado", target?.title ?? id),
          ...prev.logs,
        ],
      };
    });
  };

  const resetDemoData = () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <ClinicContext.Provider
      value={{
        db,
        hydrated,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        addLog,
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
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error("useClinic must be used within ClinicProvider");
  return ctx;
}

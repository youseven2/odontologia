export type ToothCondition =
  | "sano"
  | "caries"
  | "resina"
  | "endodoncia"
  | "corona"
  | "extraccion"
  | "implante"
  | "ortodoncia"
  | "limpieza"
  | "urgente";

export type ToothWorkStatus = "pendiente" | "en_proceso" | "completado";

export interface ToothRecord {
  toothNumber: number; // FDI: 11-18, 21-28, 31-38, 41-48
  condition: ToothCondition;
  status: ToothWorkStatus;
  notes: string;
  estimatedCost: number;
  updatedAt: string;
}

export type PatientAccountStatus = "activo" | "pausado" | "anulado";

export interface Patient {
  id: string;
  cedula: string;
  fullName: string;
  gmail: string;
  phone: string; // e.g. +584121234567 or +573001234567
  birthDate: string;
  address: string;
  allergies: string;
  medicalNotes: string;
  accountStatus?: PatientAccountStatus;
  password?: string;
  mustChangePassword?: boolean;
  createdAt: string;
  odontogram: Record<number, ToothRecord>;
}

export type AppointmentStatus =
  | "pendiente"
  | "confirmada"
  | "completada"
  | "cancelada";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientCedula: string;
  patientGmail: string;
  patientPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h, e.g. "08:30", "14:00")
  durationMinutes: number;
  reason: string;
  doctor: string;
  status: AppointmentStatus;
  whatsappRemindedAt?: string;
  gmailSynced?: boolean;
  notes?: string;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  toothNumber?: number;
  treatment: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export type QuoteStatus = "borrador" | "enviado" | "aprobado" | "pagado_parcial" | "pagado";

export interface Quote {
  id: string;
  code: string; // e.g. PRES-2026-001
  patientId: string;
  patientName: string;
  patientCedula: string;
  patientGmail: string;
  title: string;
  items: QuoteItem[];
  discount: number;
  total: number;
  paidAmount: number;
  status: QuoteStatus;
  notes: string;
  createdAt: string;
  validUntil: string;
}

export type PaymentMethod = "Efectivo" | "Transferencia" | "Tarjeta" | "Pago Móvil" | "Zelle";

export interface Payment {
  id: string;
  receiptNumber: string; // REC-2026-001
  quoteId: string;
  quoteCode: string;
  patientId: string;
  patientName: string;
  patientCedula: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  notes: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export type AccountingType = "ingreso" | "egreso";

export interface AccountingEntry {
  id: string;
  type: AccountingType;
  category: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  referenceId?: string; // e.g. payment id
  createdBy: string;
  createdAt: string;
}

export interface ShowcaseWork {
  id: string;
  title: string;
  specialty: "Estética Dental" | "Implantología" | "Ortodoncia" | "Endodoncia" | "Rehabilitación Oral";
  teethInvolved: string;
  patientInitials: string;
  duration: string;
  summary: string;
  beforeNote: string;
  afterNote: string;
  accentColor: string;
  imageUrl?: string;
  featured: boolean;
  createdAt: string;
}

export interface DiscountPromo {
  id: string;
  title: string;
  badge: string; // e.g. "25% OFF"
  description: string;
  validUntil: string;
  specialty: string;
  imageUrl?: string;
  createdAt: string;
}

export type LogModule =
  | "Auth"
  | "Agenda"
  | "Pacientes"
  | "Odontograma"
  | "Presupuestos"
  | "Pagos"
  | "Contabilidad"
  | "WhatsApp"
  | "Web"
  | "Gmail";

export interface SystemLog {
  id: string;
  timestamp: string;
  actor: string;
  module: LogModule;
  action: string;
  details: string;
}

export interface ClinicDatabase {
  patients: Patient[];
  appointments: Appointment[];
  quotes: Quote[];
  payments: Payment[];
  accounting: AccountingEntry[];
  showcaseWorks: ShowcaseWork[];
  discounts: DiscountPromo[];
  logs: SystemLog[];
}

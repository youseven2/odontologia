import { ToothCondition, ToothWorkStatus } from "@/types/dental";

export const CLINIC_INFO = {
  name: "Clínica Dental OdontoCare",
  tagline: "Odontología Digital, Estética y Rehabilitación Oral",
  address: "Clínica Venezuela, Avenida Sur 15, Caracas 1011, Distrito Capital",
  mapsUrl:
    "https://www.google.com/maps/place/Cl%C3%ADnica+Venezuela,+Avenida+Sur+15,+Caracas+1011,+Distrito+Capital/@10.5039681,-66.9063044,17z/data=!3m1!4b1!4m6!3m5!1s0x8c2a5ed3323d7f6d:0x68b79425c295ad1!8m2!3d10.5039749!4d-66.903703!16s%2Fg%2F11b8tg4br_?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
  phone: "+58 412 555 0190",
  whatsapp: "584125550190",
  email: "citas@odontocare.clinic",
  rif: "J-40918273-4",
  hours: "Lun - Sáb: 08:00 AM - 06:00 PM",
};

export const DOCTORS = [
  "Dra. Valeria Mendoza (Rehabilitación Oral)",
  "Dr. Carlos Herrera (Implantología y Cirugía)",
  "Dra. Sofía Ramírez (Ortodoncia y Estética)",
  "Dr. Andrés Silva (Endodoncia)",
];

// Strictly ordered by hour
export const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
];

// FDI Adult Teeth Numbering
export const UPPER_RIGHT_TEETH = [18, 17, 16, 15, 14, 13, 12, 11];
export const UPPER_LEFT_TEETH = [21, 22, 23, 24, 25, 26, 27, 28];
export const LOWER_RIGHT_TEETH = [48, 47, 46, 45, 44, 43, 42, 41];
export const LOWER_LEFT_TEETH = [31, 32, 33, 34, 35, 36, 37, 38];

export const ALL_TEETH = [
  ...UPPER_RIGHT_TEETH,
  ...UPPER_LEFT_TEETH,
  ...LOWER_RIGHT_TEETH,
  ...LOWER_LEFT_TEETH,
];

export const TOOTH_NAMES: Record<number, string> = {
  18: "Tercer Molar Sup. Der.",
  17: "Segundo Molar Sup. Der.",
  16: "Primer Molar Sup. Der.",
  15: "Segundo Premolar Sup. Der.",
  14: "Primer Premolar Sup. Der.",
  13: "Canino Sup. Der.",
  12: "Incisivo Lateral Sup. Der.",
  11: "Incisivo Central Sup. Der.",
  21: "Incisivo Central Sup. Izq.",
  22: "Incisivo Lateral Sup. Izq.",
  23: "Canino Sup. Izq.",
  24: "Primer Premolar Sup. Izq.",
  25: "Segundo Premolar Sup. Izq.",
  26: "Primer Molar Sup. Izq.",
  27: "Segundo Molar Sup. Izq.",
  28: "Tercer Molar Sup. Izq.",
  48: "Tercer Molar Inf. Der.",
  47: "Segundo Molar Inf. Der.",
  46: "Primer Molar Inf. Der.",
  45: "Segundo Premolar Inf. Der.",
  44: "Primer Premolar Inf. Der.",
  43: "Canino Inf. Der.",
  42: "Incisivo Lateral Inf. Der.",
  41: "Incisivo Central Inf. Der.",
  31: "Incisivo Central Inf. Izq.",
  32: "Incisivo Lateral Inf. Izq.",
  33: "Canino Inf. Izq.",
  34: "Primer Premolar Inf. Izq.",
  35: "Segundo Premolar Inf. Izq.",
  36: "Primer Molar Inf. Izq.",
  37: "Segundo Molar Inf. Izq.",
  38: "Tercer Molar Inf. Izq.",
};

export const CONDITION_META: Record<
  ToothCondition,
  {
    label: string;
    short: string;
    color: string;
    bg: string;
    border: string;
    defaultPrice: number;
  }
> = {
  sano: {
    label: "Sano",
    short: "OK",
    color: "#0f766e",
    bg: "#f0fdfa",
    border: "#99f6e4",
    defaultPrice: 0,
  },
  caries: {
    label: "Caries Dental",
    short: "CAR",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    defaultPrice: 45,
  },
  resina: {
    label: "Resina / Obturación",
    short: "RES",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    defaultPrice: 60,
  },
  endodoncia: {
    label: "Endodoncia (Conducto)",
    short: "END",
    color: "#9333ea",
    bg: "#faf5ff",
    border: "#e9d5ff",
    defaultPrice: 180,
  },
  corona: {
    label: "Corona / Prótesis",
    short: "COR",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    defaultPrice: 280,
  },
  extraccion: {
    label: "Extracción / Exodoncia",
    short: "EXT",
    color: "#475569",
    bg: "#f1f5f9",
    border: "#cbd5e1",
    defaultPrice: 70,
  },
  implante: {
    label: "Implante Dental",
    short: "IMP",
    color: "#0891b2",
    bg: "#ecfeff",
    border: "#a5f3fc",
    defaultPrice: 650,
  },
  ortodoncia: {
    label: "Ortodoncia / Bracket",
    short: "ORT",
    color: "#4f46e5",
    bg: "#eef2ff",
    border: "#c7d2fe",
    defaultPrice: 120,
  },
  limpieza: {
    label: "Limpieza / Profilaxis",
    short: "LIM",
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    defaultPrice: 40,
  },
  urgente: {
    label: "Reparación Urgente",
    short: "URG",
    color: "#e11d48",
    bg: "#fff1f2",
    border: "#fecdd3",
    defaultPrice: 95,
  },
};

export const WORK_STATUS_META: Record<
  ToothWorkStatus,
  { label: string; badgeClass: string }
> = {
  pendiente: {
    label: "Pendiente",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  en_proceso: {
    label: "En Proceso",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  completado: {
    label: "Completado",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

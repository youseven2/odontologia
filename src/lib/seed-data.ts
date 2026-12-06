import { ClinicDatabase, Patient, ToothRecord } from "@/types/dental";
import { ALL_TEETH } from "./dental-constants";

function formatDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

function buildBaseOdontogram(overrides: Partial<Record<number, Partial<ToothRecord>>> = {}): Record<number, ToothRecord> {
  const now = new Date().toISOString();
  const record: Record<number, ToothRecord> = {};
  for (const num of ALL_TEETH) {
    const ov = overrides[num];
    record[num] = {
      toothNumber: num,
      condition: ov?.condition ?? "sano",
      status: ov?.status ?? "completado",
      notes: ov?.notes ?? "",
      estimatedCost: ov?.estimatedCost ?? 0,
      updatedAt: ov?.updatedAt ?? now,
    };
  }
  return record;
}

export function createSeedDatabase(): ClinicDatabase {
  const today = new Date();
  const todayStr = formatDate(today);
  const tomorrowStr = addDays(today, 1);
  const dayAfterStr = addDays(today, 2);
  const yesterdayStr = addDays(today, -1);
  const nextWeekStr = addDays(today, 5);

  const patients: Patient[] = [
    {
      id: "pat-1",
      cedula: "25123456",
      fullName: "María Fernanda Rojas",
      gmail: "maria.rojas.dental@gmail.com",
      phone: "584129876543",
      birthDate: "1995-04-12",
      address: "Urb. El Rosal, Calle Páez",
      allergies: "Ninguna conocida",
      medicalNotes: "Paciente en plan de rehabilitación estética y endodoncia en molar 16.",
      createdAt: "2026-10-15T10:00:00Z",
      odontogram: buildBaseOdontogram({
        16: {
          condition: "endodoncia",
          status: "en_proceso",
          notes: "Tratamiento de conducto sesión 2/2 pendiente de sellado definitivo.",
          estimatedCost: 180,
        },
        24: {
          condition: "caries",
          status: "pendiente",
          notes: "Caries oclusal moderada. Requiere limpieza y resina compuesta.",
          estimatedCost: 60,
        },
        11: {
          condition: "resina",
          status: "completado",
          notes: "Restauración estética borde incisal completada.",
          estimatedCost: 65,
        },
        36: {
          condition: "corona",
          status: "pendiente",
          notes: "Corona de zirconio recomendada post-endodoncia.",
          estimatedCost: 280,
        },
      }),
    },
    {
      id: "pat-2",
      cedula: "18987654",
      fullName: "Carlos Eduardo Navarro",
      gmail: "carlos.navarro.dev@gmail.com",
      phone: "584145551122",
      birthDate: "1988-09-23",
      address: "Av. Francisco de Miranda, Chacao",
      allergies: "Penicilina",
      medicalNotes: "Control de implante pieza 46 y profilaxis semestral.",
      createdAt: "2026-09-02T14:30:00Z",
      odontogram: buildBaseOdontogram({
        46: {
          condition: "implante",
          status: "completado",
          notes: "Implante osteointegrado con corona cerámica definitiva.",
          estimatedCost: 650,
        },
        14: {
          condition: "urgente",
          status: "pendiente",
          notes: "Fractura de cúspide vestibular. Requiere reconstrucción urgente.",
          estimatedCost: 95,
        },
        21: {
          condition: "limpieza",
          status: "completado",
          notes: "Profilaxis ultrasónica y pulido.",
          estimatedCost: 40,
        },
      }),
    },
    {
      id: "pat-3",
      cedula: "27456789",
      fullName: "Lucía Valentina Méndez",
      gmail: "lucia.mendez98@gmail.com",
      phone: "584243334455",
      birthDate: "1998-11-05",
      address: "Los Palos Grandes, 3ra Transversal",
      allergies: "Ninguna",
      medicalNotes: "Ortodoncia estética superior e inferior.",
      createdAt: "2026-11-10T09:15:00Z",
      odontogram: buildBaseOdontogram({
        13: {
          condition: "ortodoncia",
          status: "en_proceso",
          notes: "Control mensual de arco NiTi 0.016.",
          estimatedCost: 120,
        },
        23: {
          condition: "ortodoncia",
          status: "en_proceso",
          notes: "Control mensual de arco NiTi 0.016.",
          estimatedCost: 120,
        },
        38: {
          condition: "extraccion",
          status: "pendiente",
          notes: "Tercer molar semi-impactado. Programar exodoncia.",
          estimatedCost: 90,
        },
      }),
    },
  ];

  const appointments = [
    {
      id: "apt-1",
      patientId: "pat-1",
      patientName: "María Fernanda Rojas",
      patientCedula: "25123456",
      patientGmail: "maria.rojas.dental@gmail.com",
      patientPhone: "584129876543",
      date: todayStr,
      time: "08:30",
      durationMinutes: 45,
      reason: "Endodoncia pieza 16 (Sesión final)",
      doctor: "Dr. Andrés Silva (Endodoncia)",
      status: "confirmada" as const,
      gmailSynced: true,
      whatsappRemindedAt: yesterdayStr,
      notes: "Traer radiografía periapical previa.",
      createdAt: yesterdayStr,
    },
    {
      id: "apt-2",
      patientId: "pat-2",
      patientName: "Carlos Eduardo Navarro",
      patientCedula: "18987654",
      patientGmail: "carlos.navarro.dev@gmail.com",
      patientPhone: "584145551122",
      date: todayStr,
      time: "10:00",
      durationMinutes: 30,
      reason: "Evaluación fractura pieza 14",
      doctor: "Dra. Valeria Mendoza (Rehabilitación Oral)",
      status: "pendiente" as const,
      gmailSynced: false,
      notes: "Urgencia dental reportada por paciente.",
      createdAt: yesterdayStr,
    },
    {
      id: "apt-3",
      patientId: "pat-3",
      patientName: "Lucía Valentina Méndez",
      patientCedula: "27456789",
      patientGmail: "lucia.mendez98@gmail.com",
      patientPhone: "584243334455",
      date: todayStr,
      time: "14:30",
      durationMinutes: 40,
      reason: "Control mensual de Ortodoncia",
      doctor: "Dra. Sofía Ramírez (Ortodoncia y Estética)",
      status: "confirmada" as const,
      gmailSynced: true,
      notes: "Cambio de ligaduras estéticas.",
      createdAt: yesterdayStr,
    },
    {
      id: "apt-4",
      patientId: "pat-1",
      patientName: "María Fernanda Rojas",
      patientCedula: "25123456",
      patientGmail: "maria.rojas.dental@gmail.com",
      patientPhone: "584129876543",
      date: tomorrowStr,
      time: "09:00",
      durationMinutes: 45,
      reason: "Resina estética pieza 24",
      doctor: "Dra. Valeria Mendoza (Rehabilitación Oral)",
      status: "pendiente" as const,
      gmailSynced: false,
      notes: "",
      createdAt: todayStr,
    },
    {
      id: "apt-5",
      patientId: "pat-3",
      patientName: "Lucía Valentina Méndez",
      patientCedula: "27456789",
      patientGmail: "lucia.mendez98@gmail.com",
      patientPhone: "584243334455",
      date: dayAfterStr,
      time: "11:00",
      durationMinutes: 60,
      reason: "Cirugía tercer molar pieza 38",
      doctor: "Dr. Carlos Herrera (Implantología y Cirugía)",
      status: "confirmada" as const,
      gmailSynced: true,
      notes: "Paciente en ayunas de 4 horas.",
      createdAt: todayStr,
    },
    {
      id: "apt-6",
      patientId: "pat-2",
      patientName: "Carlos Eduardo Navarro",
      patientCedula: "18987654",
      patientGmail: "carlos.navarro.dev@gmail.com",
      patientPhone: "584145551122",
      date: nextWeekStr,
      time: "15:30",
      durationMinutes: 30,
      reason: "Control radiográfico implante 46",
      doctor: "Dr. Carlos Herrera (Implantología y Cirugía)",
      status: "pendiente" as const,
      gmailSynced: false,
      notes: "",
      createdAt: todayStr,
    },
  ];

  const quotes = [
    {
      id: "quo-1",
      code: "PRES-2026-001",
      patientId: "pat-1",
      patientName: "María Fernanda Rojas",
      patientCedula: "25123456",
      patientGmail: "maria.rojas.dental@gmail.com",
      title: "Plan de Rehabilitación Piezas 16, 24 y 36",
      items: [
        {
          id: "qi-1",
          toothNumber: 16,
          treatment: "Endodoncia Molar (Conducto)",
          description: "Instrumentación rotatoria y obturación termoplástica",
          quantity: 1,
          unitPrice: 180,
        },
        {
          id: "qi-2",
          toothNumber: 24,
          treatment: "Resina Compuesta Nanohíbrida",
          description: "Eliminación de caries y restauración estética",
          quantity: 1,
          unitPrice: 60,
        },
        {
          id: "qi-3",
          toothNumber: 36,
          treatment: "Corona de Zirconio Monolítico",
          description: "Tallado, escaneo digital y cementado definitivo",
          quantity: 1,
          unitPrice: 280,
        },
      ],
      discount: 20,
      total: 500,
      paidAmount: 250,
      status: "pagado_parcial" as const,
      notes: "Incluye radiografías de control y garantía de 2 años en corona.",
      createdAt: yesterdayStr,
      validUntil: addDays(today, 30),
    },
    {
      id: "quo-2",
      code: "PRES-2026-002",
      patientId: "pat-2",
      patientName: "Carlos Eduardo Navarro",
      patientCedula: "18987654",
      patientGmail: "carlos.navarro.dev@gmail.com",
      title: "Reconstrucción Urgente Pieza 14 + Profilaxis",
      items: [
        {
          id: "qi-4",
          toothNumber: 14,
          treatment: "Reconstrucción Cuspídea en Resina",
          description: "Reparación de fractura vestibular con fibra",
          quantity: 1,
          unitPrice: 95,
        },
        {
          id: "qi-5",
          toothNumber: 21,
          treatment: "Profilaxis Ultrasónica",
          description: "Limpieza profunda y fluorización",
          quantity: 1,
          unitPrice: 40,
        },
      ],
      discount: 0,
      total: 135,
      paidAmount: 0,
      status: "enviado" as const,
      notes: "Válido por 15 días.",
      createdAt: todayStr,
      validUntil: addDays(today, 15),
    },
    {
      id: "quo-3",
      code: "PRES-2026-003",
      patientId: "pat-3",
      patientName: "Lucía Valentina Méndez",
      patientCedula: "27456789",
      patientGmail: "lucia.mendez98@gmail.com",
      title: "Ortodoncia + Exodoncia Tercer Molar 38",
      items: [
        {
          id: "qi-6",
          toothNumber: 13,
          treatment: "Control Mensual Ortodoncia Estética",
          description: "Ajuste de arcos y ligaduras",
          quantity: 1,
          unitPrice: 120,
        },
        {
          id: "qi-7",
          toothNumber: 38,
          treatment: "Exodoncia Quirúrgica Pieza 38",
          description: "Extracción de tercer molar semi-impactado",
          quantity: 1,
          unitPrice: 90,
        },
      ],
      discount: 10,
      total: 200,
      paidAmount: 200,
      status: "pagado" as const,
      notes: "Pago total cancelado.",
      createdAt: yesterdayStr,
      validUntil: addDays(today, 30),
    },
  ];

  const payments = [
    {
      id: "pay-1",
      receiptNumber: "REC-2026-001",
      quoteId: "quo-1",
      quoteCode: "PRES-2026-001",
      patientId: "pat-1",
      patientName: "María Fernanda Rojas",
      patientCedula: "25123456",
      amount: 250,
      method: "Transferencia" as const,
      reference: "TRF-994821",
      notes: "Abono inicial 50% del presupuesto",
      date: yesterdayStr,
      createdAt: yesterdayStr,
    },
    {
      id: "pay-2",
      receiptNumber: "REC-2026-002",
      quoteId: "quo-3",
      quoteCode: "PRES-2026-003",
      patientId: "pat-3",
      patientName: "Lucía Valentina Méndez",
      patientCedula: "27456789",
      amount: 200,
      method: "Pago Móvil" as const,
      reference: "PM-448120",
      notes: "Pago completo de orden de trabajo",
      date: todayStr,
      createdAt: todayStr,
    },
  ];

  const accounting = [
    {
      id: "acc-1",
      type: "ingreso" as const,
      category: "Tratamientos Odontológicos",
      description: "Recibo REC-2026-001 - María Fernanda Rojas (PRES-2026-001)",
      amount: 250,
      date: yesterdayStr,
      referenceId: "pay-1",
      createdBy: "admin",
      createdAt: yesterdayStr,
    },
    {
      id: "acc-2",
      type: "ingreso" as const,
      category: "Tratamientos Odontológicos",
      description: "Recibo REC-2026-002 - Lucía Valentina Méndez (PRES-2026-003)",
      amount: 200,
      date: todayStr,
      referenceId: "pay-2",
      createdBy: "admin",
      createdAt: todayStr,
    },
    {
      id: "acc-3",
      type: "egreso" as const,
      category: "Insumos Dentales",
      description: "Compra de resinas nanohíbridas, anestesia y guantes",
      amount: 145,
      date: yesterdayStr,
      createdBy: "admin",
      createdAt: yesterdayStr,
    },
    {
      id: "acc-4",
      type: "egreso" as const,
      category: "Laboratorio Dental",
      description: "Confección de corona de zirconio (Lab. ProDent)",
      amount: 110,
      date: todayStr,
      createdBy: "admin",
      createdAt: todayStr,
    },
  ];

  const showcaseWorks = [
    {
      id: "work-1",
      title: "Diseño de Sonrisa con Carillas de Porcelana",
      specialty: "Estética Dental" as const,
      teethInvolved: "Piezas 13 a 23",
      patientInitials: "A.G.",
      duration: "2 semanas (3 sesiones)",
      summary: "Corrección de diastemas, desgaste incisal y tono dental mediante 6 carillas ultrafinas de disilicato de litio.",
      beforeNote: "Desgaste severo en bordes incisales y manchas intrínsecas.",
      afterNote: "Armonía facial completa, tono natural BL3 y oclusión balanceada.",
      accentColor: "from-cyan-500 to-teal-600",
      featured: true,
      createdAt: yesterdayStr,
    },
    {
      id: "work-2",
      title: "Implante Unitario con Carga Inmediata",
      specialty: "Implantología" as const,
      teethInvolved: "Pieza 46",
      patientInitials: "C.N.",
      duration: "12 semanas (Oseointegración)",
      summary: "Reposición de primer molar inferior derecho con implante de titanio grado V y corona cerámica atornillada.",
      beforeNote: "Ausencia dental de molar 46 con pérdida de eficiencia masticatoria.",
      afterNote: "Integración ósea 100% estable y restauración anatómica idéntica al diente natural.",
      accentColor: "from-sky-500 to-indigo-600",
      featured: true,
      createdAt: yesterdayStr,
    },
    {
      id: "work-3",
      title: "Ortodoncia Estética de Zafiro",
      specialty: "Ortodoncia" as const,
      teethInvolved: "Arcada Superior e Inferior",
      patientInitials: "L.M.",
      duration: "14 meses",
      summary: "Alineación dental y corrección de mordida cruzada anterior utilizando brackets de cristal de zafiro imperceptibles.",
      beforeNote: "Apiñamiento anterior moderado y rotación en caninos.",
      afterNote: "Arcadas parabólicas alineadas y línea media centrada.",
      accentColor: "from-violet-500 to-purple-600",
      featured: true,
      createdAt: yesterdayStr,
    },
    {
      id: "work-4",
      title: "Endodoncia Rotatoria y Corona Zirconio",
      specialty: "Rehabilitación Oral" as const,
      teethInvolved: "Pieza 16",
      patientInitials: "M.R.",
      duration: "3 sesiones",
      summary: "Salvamento de molar con pulpitis irreversible mediante microscopía endodóntica y protección cuspídea en zirconio.",
      beforeNote: "Dolor agudo a la percusión y caries profunda cercana a cámara pulpar.",
      afterNote: "Pieza asintomática, sellado hermético y función masticatoria restaurada.",
      accentColor: "from-emerald-500 to-teal-700",
      featured: false,
      createdAt: todayStr,
    },
  ];

  const discounts = [
    {
      id: "disc-1",
      title: "Blanqueamiento LED + Profilaxis Ultrasónica",
      badge: "30% OFF",
      description:
        "Limpieza profunda con ultrasonido más sesión de aclaramiento dental LED de consultorio.",
      validUntil: addDays(today, 20),
      specialty: "Estética Dental",
      createdAt: todayStr,
    },
    {
      id: "disc-2",
      title: "Evaluación de Ortodoncia + Escaneo 3D",
      badge: "2x1",
      description:
        "Consulta especializada con diagnóstico digital y plan de ortodoncia estética sin inicial.",
      validUntil: addDays(today, 30),
      specialty: "Ortodoncia",
      createdAt: todayStr,
    },
    {
      id: "disc-3",
      title: "Pack Familiar: 2 Resinas Estéticas",
      badge: "20% OFF",
      description:
        "Restauraciones libres de metal con resina nanohíbrida de alta durabilidad.",
      validUntil: addDays(today, 15),
      specialty: "Rehabilitación Oral",
      createdAt: todayStr,
    },
  ];

  const logs = [
    {
      id: "log-1",
      timestamp: new Date(today.getTime() - 3600 * 1000 * 5).toISOString(),
      actor: "admin",
      module: "Auth" as const,
      action: "Inicio de sesión",
      details: "Acceso administrativo verificado correctamente.",
    },
    {
      id: "log-2",
      timestamp: new Date(today.getTime() - 3600 * 1000 * 4).toISOString(),
      actor: "admin",
      module: "Presupuestos" as const,
      action: "Presupuesto generado",
      details: "PRES-2026-001 creado para María Fernanda Rojas (C.I. 25123456) por $500.00.",
    },
    {
      id: "log-3",
      timestamp: new Date(today.getTime() - 3600 * 1000 * 3).toISOString(),
      actor: "admin",
      module: "WhatsApp" as const,
      action: "Recordatorio enviado",
      details: "Recordatorio de cita enviado vía WhatsApp a María Fernanda Rojas (+584129876543).",
    },
    {
      id: "log-4",
      timestamp: new Date(today.getTime() - 3600 * 1000 * 2).toISOString(),
      actor: "Paciente (C.I. 27456789)",
      module: "Pagos" as const,
      action: "Pago registrado",
      details: "Recibo REC-2026-002 por $200.00 (Pago Móvil) aplicado a PRES-2026-003.",
    },
  ];

  return {
    patients,
    appointments,
    quotes,
    payments,
    accounting,
    showcaseWorks,
    discounts,
    logs,
  };
}

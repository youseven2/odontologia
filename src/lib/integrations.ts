import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Appointment, Patient, Payment, Quote } from "@/types/dental";
import {
  CLINIC_INFO,
  CONDITION_META,
  LOWER_LEFT_TEETH,
  LOWER_RIGHT_TEETH,
  TOOTH_NAMES,
  UPPER_LEFT_TEETH,
  UPPER_RIGHT_TEETH,
} from "./dental-constants";

export function normalizeVenezuelaWhatsApp(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return "584120000000";
  if (digits.startsWith("58")) {
    digits = digits.slice(2);
  }
  // Remove leading 0 after +58 (e.g. 0412... -> 412...)
  digits = digits.replace(/^0+/, "");
  return `58${digits}`;
}

export function buildWhatsAppReminderUrl(apt: Appointment): string {
  const cleanPhone = normalizeVenezuelaWhatsApp(apt.patientPhone);
  const message =
    `Hola *${apt.patientName}* 👋,\n\n` +
    `Te recordamos tu cita odontológica en *${CLINIC_INFO.name}*:\n` +
    `📅 *Fecha:* ${apt.date}\n` +
    `⏰ *Hora:* ${apt.time}\n` +
    `🦷 *Motivo:* ${apt.reason}\n` +
    `👨‍⚕️ *Especialista:* ${apt.doctor}\n` +
    `📍 *Dirección:* ${CLINIC_INFO.address}\n\n` +
    `Por favor confirma tu asistencia respondiendo a este mensaje. ¡Te esperamos!`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

function toGCalDateTime(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const [hh, mm] = timeStr.split(":");
  return `${y}${m}${d}T${hh}${mm}00`;
}

function addMinutesToTime(dateStr: string, timeStr: string, mins: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const dt = new Date(y, m - 1, d, hh, mm, 0);
  dt.setMinutes(dt.getMinutes() + mins);
  const yy = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, "0");
  const da = String(dt.getDate()).padStart(2, "0");
  const ho = String(dt.getHours()).padStart(2, "0");
  const mi = String(dt.getMinutes()).padStart(2, "0");
  return `${yy}${mo}${da}T${ho}${mi}00`;
}

export function buildGoogleCalendarUrl(apt: Appointment): string {
  const start = toGCalDateTime(apt.date, apt.time);
  const end = addMinutesToTime(apt.date, apt.time, apt.durationMinutes || 45);
  const title = `Cita Odontológica: ${apt.reason} - ${CLINIC_INFO.name}`;
  const details =
    `Paciente: ${apt.patientName} (C.I. ${apt.patientCedula})\n` +
    `Especialista: ${apt.doctor}\n` +
    `Correo Gmail: ${apt.patientGmail}\n` +
    `Notas: ${apt.notes || "Sin notas adicionales"}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details,
    location: CLINIC_INFO.address,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildGmailComposeUrl(apt: Appointment): string {
  const subject = `Confirmación de Cita Odontológica - ${apt.date} ${apt.time}`;
  const body =
    `Estimado(a) ${apt.patientName} (C.I. ${apt.patientCedula}),\n\n` +
    `Su cita en ${CLINIC_INFO.name} ha sido agendada:\n` +
    `- Fecha: ${apt.date}\n` +
    `- Hora: ${apt.time}\n` +
    `- Especialista: ${apt.doctor}\n` +
    `- Motivo: ${apt.reason}\n` +
    `- Dirección: ${CLINIC_INFO.address}\n\n` +
    `Puede agregar este evento directamente a su calendario de Google.\nSaludos cordiales,\n${CLINIC_INFO.name}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    apt.patientGmail
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function downloadIcsFile(apt: Appointment): void {
  const start = toGCalDateTime(apt.date, apt.time);
  const end = addMinutesToTime(apt.date, apt.time, apt.durationMinutes || 45);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//OdontoCare//Sistema Odontologico//ES",
    "BEGIN:VEVENT",
    `UID:${apt.id}@odontocare.clinic`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Cita Dental - ${apt.reason}`,
    `DESCRIPTION:Paciente: ${apt.patientName} (C.I. ${apt.patientCedula}) | Especialista: ${apt.doctor}`,
    `LOCATION:${CLINIC_INFO.address}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cita-${apt.patientCedula}-${apt.date}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function loadClinicLogoDataUrl(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Logo load failed"));
      img.src = "/logo-emanuel25.png";
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 300;
    canvas.height = img.naturalHeight || 100;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function downloadQuotePDF(quote: Quote): Promise<void> {
  const doc = new jsPDF();
  const logoData = await loadClinicLogoDataUrl();

  // Header Banner (white with soft teal/sky accent bar)
  doc.setFillColor(240, 253, 250);
  doc.rect(0, 0, 210, 36, "F");
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 34, 210, 2, "F");

  if (logoData) {
    doc.addImage(logoData, "PNG", 12, 4, 62, 24);
  }

  const textX = logoData ? 80 : 14;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(CLINIC_INFO.name, textX, 13);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`${CLINIC_INFO.tagline} | RIF: ${CLINIC_INFO.rif}`, textX, 19);
  doc.text(`${CLINIC_INFO.address}`, textX, 24.5, { maxWidth: 120 });
  doc.text(`Tel: ${CLINIC_INFO.phone} | ${CLINIC_INFO.email}`, textX, 31);

  // Document Title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`PRESUPUESTO / ORDEN DE TRABAJO: ${quote.code}`, 14, 46);

  // Patient & Meta info
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Paciente: ${quote.patientName}`, 14, 55);
  doc.text(`Cédula de Identidad: ${quote.patientCedula}`, 14, 61);
  doc.text(`Correo Gmail: ${quote.patientGmail}`, 14, 67);

  doc.text(`Fecha de Emisión: ${quote.createdAt}`, 135, 55);
  doc.text(`Válido hasta: ${quote.validUntil}`, 135, 61);
  doc.text(`Estado: ${quote.status.toUpperCase().replace("_", " ")}`, 135, 67);

  doc.setFont("helvetica", "bold");
  doc.text(`Plan: ${quote.title}`, 14, 76);

  const rows = quote.items.map((it) => [
    it.toothNumber ? `#${it.toothNumber}` : "General",
    it.treatment,
    it.description,
    String(it.quantity),
    `$${it.unitPrice.toFixed(2)}`,
    `$${(it.quantity * it.unitPrice).toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 82,
    head: [["Pieza", "Tratamiento", "Descripción", "Cant.", "P. Unit.", "Subtotal"]],
    body: rows,
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: {
      0: { cellWidth: 16, halign: "center" },
      3: { cellWidth: 14, halign: "center" },
      4: { cellWidth: 22, halign: "right" },
      5: { cellWidth: 24, halign: "right" },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  const subtotal = quote.items.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);
  const balance = Math.max(0, quote.total - quote.paidAmount);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 145, finalY);
  doc.text(`Descuento: -$${quote.discount.toFixed(2)}`, 145, finalY + 6);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`TOTAL: $${quote.total.toFixed(2)}`, 145, finalY + 14);
  doc.setFontSize(10);
  doc.setTextColor(22, 163, 74);
  doc.text(`Abonado: $${quote.paidAmount.toFixed(2)}`, 145, finalY + 21);
  doc.setTextColor(balance > 0 ? 220 : 22, balance > 0 ? 38 : 163, balance > 0 ? 38 : 74);
  doc.text(`Saldo Pendiente: $${balance.toFixed(2)}`, 145, finalY + 27);

  if (quote.notes) {
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Observaciones: ${quote.notes}`, 14, finalY + 38, { maxWidth: 180 });
  }

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Documento generado por ${CLINIC_INFO.name} - Sistema Odontológico Integral`,
    14,
    285
  );

  doc.save(`${quote.code}-${quote.patientCedula}.pdf`);
}

export async function downloadPaymentReceiptPDF(payment: Payment, quote?: Quote): Promise<void> {
  const doc = new jsPDF();
  const logoData = await loadClinicLogoDataUrl();

  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 210, 36, "F");
  doc.setFillColor(236, 72, 153);
  doc.rect(0, 34, 210, 2, "F");

  if (logoData) {
    doc.addImage(logoData, "PNG", 12, 4, 62, 24);
  }

  const textX = logoData ? 80 : 14;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(CLINIC_INFO.name, textX, 13);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`COMPROBANTE OFICIAL DE PAGO | RIF: ${CLINIC_INFO.rif}`, textX, 19);
  doc.text(`${CLINIC_INFO.address}`, textX, 24.5, { maxWidth: 120 });
  doc.text(`Tel: ${CLINIC_INFO.phone} | ${CLINIC_INFO.email}`, textX, 31);

  doc.setTextColor(13, 148, 136);
  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.text(`RECIBO N° ${payment.receiptNumber}`, 14, 46);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 52, 182, 48, 3, 3, "FD");

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Paciente: ${payment.patientName}`, 20, 62);
  doc.text(`Cédula: ${payment.patientCedula}`, 20, 69);
  doc.text(`Presupuesto Asociado: ${payment.quoteCode}`, 20, 76);
  doc.text(`Concepto: ${payment.notes || "Abono a tratamiento odontológico"}`, 20, 83);

  doc.text(`Fecha de Pago: ${payment.date}`, 125, 62);
  doc.text(`Método: ${payment.method}`, 125, 69);
  doc.text(`Referencia: ${payment.reference || "N/A"}`, 125, 76);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(22, 163, 74);
  doc.text(`MONTO PAGADO: $${payment.amount.toFixed(2)}`, 125, 92);

  if (quote) {
    const remaining = Math.max(0, quote.total - quote.paidAmount);
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Resumen del Presupuesto (${quote.code}): Total $${quote.total.toFixed(
        2
      )} | Total Abonado $${quote.paidAmount.toFixed(2)} | Saldo Restante $${remaining.toFixed(2)}`,
      14,
      112
    );
  }

  doc.setDrawColor(148, 163, 184);
  doc.line(14, 145, 85, 145);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Firma / Sello del Consultorio", 25, 151);

  doc.line(125, 145, 196, 145);
  doc.text("Firma del Paciente", 145, 151);

  doc.save(`${payment.receiptNumber}-${payment.patientCedula}.pdf`);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 15;
  const g = parseInt(clean.slice(2, 4), 16) || 118;
  const b = parseInt(clean.slice(4, 6), 16) || 110;
  return [r, g, b];
}

export async function downloadPatientHistoryPDF(
  patient: Patient,
  quotes: Quote[],
  payments: Payment[]
): Promise<void> {
  const doc = new jsPDF();
  const logoData = await loadClinicLogoDataUrl();

  // Header
  doc.setFillColor(240, 253, 250);
  doc.rect(0, 0, 210, 36, "F");
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 34, 210, 2, "F");
  if (logoData) {
    doc.addImage(logoData, "PNG", 12, 4, 62, 24);
  }
  const textX = logoData ? 80 : 14;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(CLINIC_INFO.name, textX, 12);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`${CLINIC_INFO.tagline} | RIF: ${CLINIC_INFO.rif}`, textX, 18);
  doc.text(`${CLINIC_INFO.address}`, textX, 23.5, { maxWidth: 120 });
  doc.text(`Tel: ${CLINIC_INFO.phone} | ${CLINIC_INFO.email}`, textX, 30);

  // Title & Patient Data
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("HISTORIA CLÍNICA Y ODONTOGRAMA DEL PACIENTE", 14, 46);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 50, 182, 28, 2, 2, "FD");
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Paciente: ${patient.fullName}`, 18, 57);
  doc.text(`Cédula: ${patient.cedula}`, 125, 57);
  doc.text(`Correo: ${patient.gmail}`, 18, 63);
  doc.text(`Teléfono: +${patient.phone}`, 125, 63);
  doc.text(`Alergias: ${patient.allergies || "Ninguna"}`, 18, 69);
  doc.text(`Notas Médicas: ${patient.medicalNotes || "Control odontológico."}`, 18, 75, {
    maxWidth: 174,
  });

  // Graphical Odontogram (Upper & Lower Arch)
  doc.setFontSize(10.5);
  doc.setFont("helvetica", "bold");
  doc.text("MAPA GRÁFICO DENTAL (Verde = Sano / Color = Pieza a Reparar o Tratada)", 14, 87);

  const drawArchRow = (teeth: number[], yPos: number) => {
    const boxW = 10.5;
    const gap = 0.8;
    const startX = 14;
    teeth.forEach((num, idx) => {
      const rec = patient.odontogram[num];
      const cond = rec?.condition ?? "sano";
      const meta = CONDITION_META[cond];
      const [r, g, b] = hexToRgb(meta.color);
      const x = startX + idx * (boxW + gap) + (idx >= 8 ? 3 : 0);

      doc.setDrawColor(r, g, b);
      doc.setFillColor(cond === "sano" ? 240 : 255, cond === "sano" ? 253 : 245, cond === "sano" ? 250 : 245);
      doc.roundedRect(x, yPos, boxW, 13, 1.5, 1.5, "FD");

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.text(String(num), x + boxW / 2, yPos + 5, { align: "center" });

      doc.setTextColor(r, g, b);
      doc.setFontSize(6.5);
      doc.text(meta.short, x + boxW / 2, yPos + 10.5, { align: "center" });
    });
  };

  drawArchRow([...UPPER_RIGHT_TEETH, ...UPPER_LEFT_TEETH], 91);
  drawArchRow([...LOWER_RIGHT_TEETH, ...LOWER_LEFT_TEETH], 107);

  const allTeeth = Object.values(patient.odontogram);
  const toRepair = allTeeth.filter((t) => t.condition !== "sano");
  const healthy = allTeeth.filter((t) => t.condition === "sano");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(22, 163, 74);
  doc.text(
    `Piezas en perfecto estado (${healthy.length}): ${healthy.map((t) => t.toothNumber).join(", ")}`,
    14,
    126,
    { maxWidth: 182 }
  );

  const repairRows = toRepair.map((t) => [
    `#${t.toothNumber}`,
    TOOTH_NAMES[t.toothNumber] || "",
    CONDITION_META[t.condition].label,
    t.status.toUpperCase().replace("_", " "),
    t.notes || "-",
    `$${t.estimatedCost.toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 133,
    head: [["Pieza", "Nombre", "Diagnóstico / Tratamiento", "Estado", "Observaciones", "Est."]],
    body:
      repairRows.length > 0
        ? repairRows
        : [["-", "Todas las piezas sanas", "Sin reparaciones pendientes", "-", "-", "$0.00"]],
    headStyles: { fillColor: [14, 165, 233], textColor: 255 },
    styles: { fontSize: 8, cellPadding: 2.2 },
  });

  const afterTableY =
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Financial Summary at the bottom
  const totalQuoted = quotes.reduce((acc, q) => acc + q.total, 0);
  const totalPaid = quotes.reduce((acc, q) => acc + q.paidAmount, 0);
  const pendingBalance = Math.max(0, totalQuoted - totalPaid);

  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(14, afterTableY, 182, 26, 2, 2, "FD");

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("RESUMEN DE PRESUPUESTOS Y SALDO POR PAGAR", 18, afterTableY + 7);

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Presupuestos Emitidos: ${quotes.length} | Total Presupuestado: $${totalQuoted.toFixed(2)}`,
    18,
    afterTableY + 14
  );
  doc.text(
    `Pagos Registrados: ${payments.length} | Total Abonado: $${totalPaid.toFixed(2)}`,
    18,
    afterTableY + 20
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(pendingBalance > 0 ? 220 : 22, pendingBalance > 0 ? 38 : 163, pendingBalance > 0 ? 38 : 74);
  doc.text(`MONTO A PAGAR: $${pendingBalance.toFixed(2)}`, 190, afterTableY + 18, {
    align: "right",
  });

  doc.save(`Historia-Clinica-${patient.cedula}.pdf`);
}

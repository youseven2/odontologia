import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Appointment, Payment, Quote } from "@/types/dental";
import { CLINIC_INFO } from "./dental-constants";

export function buildWhatsAppReminderUrl(apt: Appointment): string {
  const cleanPhone = apt.patientPhone.replace(/\D/g, "");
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

export function downloadQuotePDF(quote: Quote): void {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(13, 148, 136); // teal-600
  doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(CLINIC_INFO.name, 14, 15);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`${CLINIC_INFO.tagline} | RIF: ${CLINIC_INFO.rif}`, 14, 22);
  doc.text(`${CLINIC_INFO.address} | Tel: ${CLINIC_INFO.phone}`, 14, 28);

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

export function downloadPaymentReceiptPDF(payment: Payment, quote?: Quote): void {
  const doc = new jsPDF();

  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setFont("helvetica", "bold");
  doc.text(CLINIC_INFO.name, 14, 14);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`COMPROBANTE OFICIAL DE PAGO | RIF: ${CLINIC_INFO.rif}`, 14, 21);
  doc.text(`${CLINIC_INFO.address}`, 14, 27);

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

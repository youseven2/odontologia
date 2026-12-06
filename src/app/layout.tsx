import type { Metadata } from "next";
import "./globals.css";
import { ClinicProvider } from "@/context/ClinicContext";

export const metadata: Metadata = {
  title: "OdontoCare | Sistema Odontológico Integral",
  description:
    "Gestión clínica odontológica, odontograma interactivo, citas con sincronización Gmail/WhatsApp, presupuestos PDF, contabilidad y portal del paciente.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <ClinicProvider>{children}</ClinicProvider>
      </body>
    </html>
  );
}

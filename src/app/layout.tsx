import type { Metadata } from "next";
import "./globals.css";
import { ClinicProvider } from "@/context/ClinicContext";

export const metadata: Metadata = {
  title: "Centro Odontológico Emanuel.25 | Dra. Maria Elena Bello",
  description:
    "Centro Odontológico Emanuel.25 - Dra. Maria Elena Bello. Sistema odontológico integral, odontograma interactivo, citas, presupuestos PDF y portal del paciente.",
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

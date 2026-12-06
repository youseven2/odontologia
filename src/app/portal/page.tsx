import React, { Suspense } from "react";
import { UnifiedPortal } from "@/components/UnifiedPortal";

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="h-dvh flex items-center justify-center bg-white text-sm text-blue-900">
          Cargando Portal Único...
        </div>
      }
    >
      <UnifiedPortal />
    </Suspense>
  );
}

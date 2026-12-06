"use client";

import { useEffect, useState } from "react";

export type DeviceType = "celular" | "tablet" | "computadora" | "televisor";

export function useDeviceType(): DeviceType {
  const [device, setDevice] = useState<DeviceType>("computadora");

  useEffect(() => {
    const detect = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setDevice("celular");
      } else if (w < 1024) {
        setDevice("tablet");
      } else if (w >= 1920) {
        setDevice("televisor");
      } else {
        setDevice("computadora");
      }
    };
    detect();
    window.addEventListener("resize", detect);
    return () => window.removeEventListener("resize", detect);
  }, []);

  return device;
}

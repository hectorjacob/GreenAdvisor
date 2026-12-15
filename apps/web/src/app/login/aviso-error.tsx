"use client";

import { useSearchParams } from "next/navigation";

export function AvisoError() {
  const params = useSearchParams();
  if (!params.get("error")) return null;
  return <p className="error">No se pudo completar el inicio de sesión. Intenta de nuevo.</p>;
}

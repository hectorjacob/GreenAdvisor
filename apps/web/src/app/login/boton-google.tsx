"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

export function BotonGoogle() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function entrar() {
    setCargando(true);
    setError(null);
    const supabase = crearClienteNavegador();
    // Sin "scopes" extra: Supabase pide a Google solo perfil básico y correo.
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError("No se pudo abrir el inicio de sesión de Google. Intenta de nuevo.");
      setCargando(false);
    }
  }

  return (
    <>
      <button className="boton" onClick={entrar} disabled={cargando}>
        {cargando ? "Abriendo Google…" : "Continuar con Google"}
      </button>
      {error && <p className="error">{error}</p>}
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

/** En desarrollo agrega el mensaje real de Supabase, para diagnosticar. */
function conDetalle(mensaje: string, error: { message: string; status?: number }) {
  console.error("Supabase Auth:", error);
  if (process.env.NODE_ENV !== "development") return mensaje;
  return `${mensaje} (${error.status ?? "sin estado"}: ${error.message})`;
}

export function FormularioCodigo() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [paso, setPaso] = useState<"correo" | "codigo">("correo");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pedirCodigo(e: FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    const { error } = await crearClienteNavegador().auth.signInWithOtp({ email: correo.trim() });
    setCargando(false);
    if (error) {
      setError(
        conDetalle(
          error.status === 429
            ? "Se pidieron demasiados códigos. Espera unos minutos e intenta de nuevo."
            : "No se pudo enviar el código. Revisa el correo e intenta de nuevo.",
          error,
        ),
      );
      return;
    }
    setPaso("codigo");
  }

  async function verificar(e: FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    const { error } = await crearClienteNavegador().auth.verifyOtp({
      email: correo.trim(),
      token: codigo.trim(),
      type: "email",
    });
    if (error) {
      setCargando(false);
      setError(conDetalle("El código no es válido o ya venció.", error));
      return;
    }
    router.replace("/");
    router.refresh();
  }

  if (paso === "correo") {
    return (
      <form className="formulario" onSubmit={pedirCodigo}>
        <label htmlFor="correo">Tu correo</label>
        <input
          id="correo"
          type="email"
          autoComplete="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="nombre@correo.com"
        />
        <button className="boton" type="submit" disabled={cargando}>
          {cargando ? "Enviando…" : "Enviar código"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
    );
  }

  return (
    <form className="formulario" onSubmit={verificar}>
      <label htmlFor="codigo">Código enviado a {correo}</label>
      <input
        id="codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
        placeholder="123456"
      />
      <button className="boton" type="submit" disabled={cargando || codigo.length !== 6}>
        {cargando ? "Verificando…" : "Entrar"}
      </button>
      <button
        className="enlace"
        type="button"
        onClick={() => {
          setPaso("correo");
          setCodigo("");
          setError(null);
        }}
      >
        Usar otro correo
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

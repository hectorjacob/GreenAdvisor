import type { Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "./supabase";

type Sesion = {
  sesion: Session | null;
  cargando: boolean;
  /** Envía un código de 6 dígitos al correo. Crea la cuenta si no existe. */
  pedirCodigo: (correo: string) => Promise<void>;
  /** Canjea el código por la sesión. */
  verificarCodigo: (correo: string, codigo: string) => Promise<void>;
  salir: () => Promise<void>;
};

const SesionContext = createContext<Sesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva));
    return () => data.subscription.unsubscribe();
  }, []);

  async function pedirCodigo(correo: string) {
    const { error } = await supabase.auth.signInWithOtp({ email: correo.trim() });
    if (error) throw error;
  }

  async function verificarCodigo(correo: string, codigo: string) {
    const { error } = await supabase.auth.verifyOtp({
      email: correo.trim(),
      token: codigo.trim(),
      type: "email",
    });
    if (error) throw error;
  }

  async function salir() {
    await supabase.auth.signOut();
  }

  return (
    <SesionContext.Provider value={{ sesion, cargando, pedirCodigo, verificarCodigo, salir }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion debe usarse dentro de SesionProvider");
  return valor;
}

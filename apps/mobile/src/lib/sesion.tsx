import type { Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "./supabase";

WebBrowser.maybeCompleteAuthSession();

type Sesion = {
  sesion: Session | null;
  cargando: boolean;
  entrarConGoogle: () => Promise<void>;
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

  async function entrarConGoogle() {
    // greenadvisor://auth/callback en la versión de desarrollo y en la app instalada.
    const redirectTo = Linking.createURL("auth/callback");

    // Sin "scopes" extra: Supabase pide a Google solo perfil básico y correo.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data.url) throw error ?? new Error("Supabase no devolvió la URL de Google");

    const resultado = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (resultado.type !== "success") return; // el usuario cerró el navegador

    const { queryParams } = Linking.parse(resultado.url);
    const codigo = typeof queryParams?.code === "string" ? queryParams.code : null;
    if (!codigo) {
      const detalle = queryParams?.error_description ?? queryParams?.error;
      throw new Error(`Google no devolvió un código${detalle ? `: ${detalle}` : ""}`);
    }

    const { error: errorCanje } = await supabase.auth.exchangeCodeForSession(codigo);
    if (errorCanje) throw errorCanje;
  }

  async function salir() {
    await supabase.auth.signOut();
  }

  return (
    <SesionContext.Provider value={{ sesion, cargando, entrarConGoogle, salir }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion debe usarse dentro de SesionProvider");
  return valor;
}

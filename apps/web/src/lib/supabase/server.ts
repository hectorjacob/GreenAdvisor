import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@greenadvisor/shared";
import { supabaseKey, supabaseUrl } from "./env";

/** Cliente de Supabase para el servidor. Crear uno por solicitud. */
export async function crearClienteServidor() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Llamado desde un Server Component: no puede escribir cookies.
          // El proxy (src/proxy.ts) ya renueva la sesión en cada solicitud.
        }
      },
    },
  });
}

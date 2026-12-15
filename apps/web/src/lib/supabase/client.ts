import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@greenadvisor/shared";
import { supabaseKey, supabaseUrl } from "./env";

/** Cliente de Supabase para componentes que corren en el navegador. */
export function crearClienteNavegador() {
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}

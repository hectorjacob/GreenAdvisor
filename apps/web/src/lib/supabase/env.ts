const urlConfigurada = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

if (!urlConfigurada || !supabaseKey) {
  throw new Error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: copia apps/web/.env.example a apps/web/.env.local.",
  );
}

/**
 * Solo el origen (https://xxxx.supabase.co). Si la URL trae una ruta extra,
 * como /rest/v1 o /auth/v1, las solicitudes terminan en un 404.
 */
export const supabaseUrl = new URL(urlConfigurada).origin;

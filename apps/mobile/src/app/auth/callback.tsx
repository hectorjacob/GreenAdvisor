import { Redirect } from "expo-router";

/**
 * Destino del enlace greenadvisor://auth/callback al volver de Google.
 * El canje del código lo hace entrarConGoogle(); esta pantalla solo vuelve al inicio.
 */
export default function AuthCallback() {
  return <Redirect href="/" />;
}

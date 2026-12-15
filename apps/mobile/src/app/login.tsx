import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colores } from "@/lib/colores";
import { useSesion } from "@/lib/sesion";

/** En desarrollo agrega el mensaje real de Supabase, para diagnosticar. */
function conDetalle(mensaje: string, e: unknown) {
  if (!__DEV__) return mensaje;
  const { status, message } = e as { status?: number; message?: string };
  return `${mensaje} (${status ?? "sin estado"}: ${message ?? String(e)})`;
}

export default function Login() {
  const { pedirCodigo, verificarCodigo } = useSesion();
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [paso, setPaso] = useState<"correo" | "codigo">("correo");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar() {
    setCargando(true);
    setError(null);
    try {
      await pedirCodigo(correo);
      setPaso("codigo");
    } catch (e) {
      console.warn("Error al pedir el código", e);
      const status = (e as { status?: number }).status;
      setError(
        conDetalle(
          status === 429
            ? "Se pidieron demasiados códigos. Espera unos minutos e intenta de nuevo."
            : "No se pudo enviar el código. Revisa el correo y tu conexión.",
          e,
        ),
      );
    } finally {
      setCargando(false);
    }
  }

  async function entrar() {
    setCargando(true);
    setError(null);
    try {
      await verificarCodigo(correo, codigo);
    } catch (e) {
      console.warn("Error al verificar el código", e);
      setError(conDetalle("El código no es válido o ya venció.", e));
      setCargando(false);
    }
  }

  const listo = paso === "correo" ? correo.includes("@") : codigo.length === 6;

  return (
    <SafeAreaView style={estilos.contenedor}>
      <KeyboardAvoidingView behavior="height" style={estilos.centro}>
        <Text style={estilos.titulo}>GreenAdvisor</Text>
        <Text style={estilos.suave}>Diagnóstico y seguimiento de tus plantas.</Text>

        <View style={estilos.formulario}>
          {paso === "correo" ? (
            <>
              <Text style={estilos.etiqueta}>Tu correo</Text>
              <TextInput
                style={estilos.campo}
                value={correo}
                onChangeText={setCorreo}
                placeholder="nombre@correo.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                returnKeyType="send"
                onSubmitEditing={() => listo && enviar()}
              />
            </>
          ) : (
            <>
              <Text style={estilos.etiqueta}>Código enviado a {correo.trim()}</Text>
              <TextInput
                style={[estilos.campo, estilos.campoCodigo]}
                value={codigo}
                onChangeText={(t) => setCodigo(t.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                keyboardType="number-pad"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
              />
            </>
          )}

          <Pressable
            style={[estilos.boton, (!listo || cargando) && { opacity: 0.6 }]}
            onPress={paso === "correo" ? enviar : entrar}
            disabled={!listo || cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={estilos.textoBoton}>{paso === "correo" ? "Enviar código" : "Entrar"}</Text>
            )}
          </Pressable>

          {paso === "codigo" && (
            <Pressable
              onPress={() => {
                setPaso("correo");
                setCodigo("");
                setError(null);
              }}
              hitSlop={8}
            >
              <Text style={estilos.enlace}>Usar otro correo</Text>
            </Pressable>
          )}

          {error && <Text style={estilos.error}>{error}</Text>}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1 },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 },
  titulo: { fontSize: 32, fontWeight: "700", color: colores.texto },
  suave: { color: colores.suave, textAlign: "center" },
  formulario: { width: "100%", maxWidth: 360, gap: 12, marginTop: 8 },
  etiqueta: { color: colores.texto },
  campo: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: colores.texto,
  },
  campoCodigo: { fontSize: 24, letterSpacing: 6, textAlign: "center" },
  boton: { backgroundColor: colores.verde, borderRadius: 999, paddingVertical: 14, alignItems: "center" },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "600" },
  enlace: { color: colores.verde, textAlign: "center" },
  error: { color: colores.error, textAlign: "center" },
});

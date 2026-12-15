import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colores } from "@/lib/colores";
import { useSesion } from "@/lib/sesion";

export default function Login() {
  const { entrarConGoogle } = useSesion();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function entrar() {
    setCargando(true);
    setError(null);
    try {
      await entrarConGoogle();
    } catch (e) {
      console.warn("Error al iniciar sesión", e);
      setError("No se pudo iniciar sesión con Google. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.centro}>
        <Text style={estilos.titulo}>GreenAdvisor</Text>
        <Text style={estilos.suave}>Diagnóstico y seguimiento de tus plantas.</Text>
        <Pressable style={[estilos.boton, cargando && { opacity: 0.6 }]} onPress={entrar} disabled={cargando}>
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Continuar con Google</Text>}
        </Pressable>
        {error && <Text style={estilos.error}>{error}</Text>}
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1 },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 },
  titulo: { fontSize: 32, fontWeight: "700", color: colores.texto },
  suave: { color: colores.suave, textAlign: "center" },
  boton: {
    backgroundColor: colores.verde,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 28,
    minWidth: 220,
    alignItems: "center",
  },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "600" },
  error: { color: colores.error, textAlign: "center" },
});

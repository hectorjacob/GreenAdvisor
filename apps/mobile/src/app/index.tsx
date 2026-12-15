import type { Jardin, Perfil } from "@greenadvisor/shared";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colores } from "@/lib/colores";
import { useSesion } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";

export default function MiJardin() {
  const { salir } = useSesion();
  const [perfil, setPerfil] = useState<Pick<Perfil, "nombre" | "correo"> | null>(null);
  const [jardin, setJardin] = useState<Pick<Jardin, "id" | "nombre"> | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function cargar() {
      const [p, j] = await Promise.all([
        supabase.from("perfiles").select("nombre, correo").maybeSingle(),
        supabase.from("jardines").select("id, nombre").order("creado_en").limit(1).maybeSingle(),
      ]);
      if (p.error || j.error) setError(true);
      setPerfil(p.data);
      setJardin(j.data);
      setCargando(false);
    }
    cargar();
  }, []);

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <View style={{ flex: 1 }}>
          {perfil && <Text style={estilos.suave}>Hola, {perfil.nombre ?? perfil.correo}</Text>}
          <Text style={estilos.titulo}>{jardin?.nombre ?? "Mi jardín"}</Text>
        </View>
        <Pressable onPress={salir} hitSlop={12}>
          <Text style={estilos.enlace}>Cerrar sesión</Text>
        </Pressable>
      </View>

      {cargando ? (
        <ActivityIndicator color={colores.verde} style={{ marginTop: 48 }} />
      ) : error ? (
        <Text style={[estilos.suave, { color: colores.error }]}>No se pudo cargar tu jardín. Revisa tu conexión.</Text>
      ) : (
        <View style={estilos.vacio}>
          <Text style={estilos.textoVacio}>Tu jardín todavía no tiene plantas.</Text>
          <Text style={estilos.suave}>Pronto podrás agregarlas con sus fotos desde aquí.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, paddingHorizontal: 20 },
  cabecera: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingTop: 16, marginBottom: 24 },
  titulo: { fontSize: 28, fontWeight: "700", color: colores.texto },
  suave: { color: colores.suave },
  enlace: { color: colores.verde, fontSize: 15 },
  vacio: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colores.borde,
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    gap: 4,
  },
  textoVacio: { fontSize: 16, color: colores.texto },
});

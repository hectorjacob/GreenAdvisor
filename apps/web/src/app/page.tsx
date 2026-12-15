import { Suspense } from "react";
import { crearClienteServidor } from "@/lib/supabase/server";

export default function InicioPage() {
  return (
    <main className="pagina">
      <Suspense fallback={<p className="suave">Cargando tu jardín…</p>}>
        <MiJardin />
      </Suspense>
    </main>
  );
}

async function MiJardin() {
  const supabase = await crearClienteServidor();
  const [{ data: perfil }, { data: jardin }] = await Promise.all([
    supabase.from("perfiles").select("nombre, correo, foto_url").maybeSingle(),
    supabase.from("jardines").select("id, nombre").order("creado_en").limit(1).maybeSingle(),
  ]);

  return (
    <>
      <header className="cabecera">
        <div>
          <p className="suave">Hola, {perfil?.nombre ?? perfil?.correo}</p>
          <h1>{jardin?.nombre ?? "Mi jardín"}</h1>
        </div>
        <form action="/auth/salir" method="post">
          <button className="enlace" type="submit">
            Cerrar sesión
          </button>
        </form>
      </header>

      <section className="vacio">
        <p>Tu jardín todavía no tiene plantas.</p>
        <p className="suave">Las plantas y sus fotos se registran desde la app del celular.</p>
      </section>
    </>
  );
}

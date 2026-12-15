import { Suspense } from "react";
import { AvisoError } from "./aviso-error";
import { BotonGoogle } from "./boton-google";

export default function LoginPage() {
  return (
    <main className="centro">
      <h1>GreenAdvisor</h1>
      <p className="suave">Diagnóstico y seguimiento de tus plantas.</p>
      <BotonGoogle />
      <Suspense>
        <AvisoError />
      </Suspense>
    </main>
  );
}

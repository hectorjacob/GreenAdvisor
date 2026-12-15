export type { Database, Json } from "./database.types";
import type { Database } from "./database.types";

type Tablas = Database["public"]["Tables"];

/** Perfil de un usuario (datos de su cuenta de Google). */
export type Perfil = Tablas["perfiles"]["Row"];

/** Jardín de un usuario. Hoy cada usuario tiene uno, creado al registrarse. */
export type Jardin = Tablas["jardines"]["Row"];

/** Esquema de la URL de la app de celular, usado para volver del inicio de sesión. */
export const ESQUEMA_APP = "greenadvisor";

# GreenAdvisor

App para diagnosticar plantas a partir de fotos y seguir la evolución de cada una. Primera versión para Héctor y algunos amigos.

- Especificación: `docs/especificacion-funcional.md`
- Plan por etapas: `docs/plan-de-implementacion.md` (trabajar una etapa a la vez; plan antes que código)

## Stack y estructura

Monorepo con npm workspaces, todo en TypeScript.

| Carpeta | Qué es |
| --- | --- |
| `apps/mobile` | App Android con Expo (SDK 58) y Expo Router; rutas en `src/app/` |
| `apps/web` | Web con Next.js 16 (App Router, `src/proxy.ts` en vez de middleware); solo lectura |
| `packages/shared` | Tipos compartidos; `database.types.ts` se genera desde la base |
| `supabase` | Configuración (`config.jsonc`), migraciones y pruebas pgTAP |
| `docs` | Especificación y plan |

Expo y Next.js cambian mucho entre versiones: antes de usar una API, revisar `apps/mobile/AGENTS.md` y `apps/web/AGENTS.md` (Next trae su documentación en `node_modules/next/dist/docs/`). En la app de celular, instalar paquetes con `npx expo install`.

Por ahora solo se soporta **Android**.

## Comandos (desde la raíz)

- `npm run dev:web`: web en http://localhost:3000
- `npm run dev:mobile`: servidor de Expo para la versión de desarrollo en el celular
- `npm run typecheck`: tipos de todos los paquetes
- `npm run lint --workspace @greenadvisor/web`: lint de la web
- `npm run db:start` / `npm run db:reset`: Supabase local (requiere Docker)
- `npm run db:test`: pruebas de reglas de acceso (`supabase/tests/`)
- `npm run db:types`: regenera `packages/shared/src/database.types.ts`

## Reglas fijas

- **La clave de la API de diagnóstico (NVIDIA NIM, Claude) solo vive en el servidor** (secretos de Supabase o `supabase/functions/.env`), nunca en la app, en variables `EXPO_PUBLIC_*`/`NEXT_PUBLIC_*` ni en git.
- **Toda tabla con RLS activado** y políticas por fila; cada tabla nueva lleva pruebas con dos usuarios en `supabase/tests/`.
- **Registro solo desde el celular**: la web no tiene altas ni subidas.
- Todo cambio a la base va como migración en `supabase/migrations/`, nunca a mano en el panel. Al proyecto en la nube se aplican con `npx supabase db push --remote` (sin `--remote` apunta a la base local). Después, `npm run db:types`.
- Nombres de tablas, columnas y textos de la interfaz en español; sin ñ ni tildes en identificadores (`dueno_id`).

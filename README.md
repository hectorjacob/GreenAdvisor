# GreenAdvisor

Diagnóstico y seguimiento de plantas a partir de fotos. App Android (Expo) y web de consulta (Next.js), con Supabase para cuentas, datos y fotos.

Ver `docs/especificacion-funcional.md` y `docs/plan-de-implementacion.md`.

## Configuración inicial (una sola vez)

Se recomienda trabajar contra un proyecto Supabase en la nube desde el principio, porque el celular necesita llegar a Supabase. Supabase local (con Docker) queda para correr las pruebas de la base.

Todos los comandos se corren en una terminal (PowerShell en Windows, Terminal en Mac, o la terminal de VS Code) dentro de la carpeta del repositorio.

### 1. Programas en tu PC

- [Node.js](https://nodejs.org) 22 LTS y Git.
- Opcional: Docker Desktop, para Supabase local y `npm run db:test`.

```bash
git clone https://github.com/hectorjacob/GreenAdvisor.git
cd GreenAdvisor
npm install
```

### 2. Proyecto Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com) (plan gratuito). Guardar la contraseña de la base de datos.
2. Aplicar las migraciones. `TU_PROJECT_REF` es el código que aparece en la dirección del proyecto en el panel (`supabase.com/dashboard/project/TU_PROJECT_REF`):

   ```bash
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push --remote
   ```

3. **Correo con código.** Se entra con un código de 6 dígitos que llega por correo, sin contraseña. En **Authentication > Emails**, en las plantillas **Confirm signup** y **Magic link**, reemplazar el contenido por el de `supabase/templates/codigo.html` y poner como asunto "Tu código para GreenAdvisor". Sin este paso el correo trae un enlace en vez del código.

### 3. Variables de entorno

Con la URL y la *publishable key* de **Project Settings > API** (son públicas; no usar la `service_role` ni la secreta):

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

## Correr la web en el PC

```bash
npm run dev:web
```

Abrir http://localhost:3000, escribir tu correo y luego el código que llega.

## Correr la app en el celular Android

1. Instalar **Expo Go** desde Google Play.
2. Con el PC y el celular en la misma red wifi, desde la raíz del repositorio:

   ```bash
   npm run dev:mobile
   ```

3. En Expo Go, escanear el código QR que aparece en la terminal. Los cambios de código se recargan solos.

Si la red no deja conectarse (wifi de oficina, VPN, firewall de Windows), usar `npx expo start --tunnel` dentro de `apps/mobile`.

Más adelante, cuando la app use notificaciones (etapa 6), se pasará a una versión de desarrollo propia compilada con EAS; `apps/mobile/eas.json` ya tiene el perfil `development`.

## Límites del correo de Supabase

El servidor de correo incluido en Supabase es para pruebas: envía pocos correos por hora y **solo a los correos de los miembros de tu organización en Supabase**. Alcanza para que pruebes tú. Antes de invitar amigos hay que configurar un servidor de correo propio (SMTP, por ejemplo Resend o Brevo, que tienen plan gratuito) en **Project Settings > Authentication > SMTP Settings**.

## Pruebas

```bash
npm run typecheck
```

```bash
npm run db:start
npm run db:test
```

GitHub Actions corre ambas revisiones en cada cambio.

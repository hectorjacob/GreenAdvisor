# GreenAdvisor

Diagnóstico y seguimiento de plantas a partir de fotos. App Android (Expo) y web de consulta (Next.js), con Supabase para cuentas, datos y fotos.

Ver `docs/especificacion-funcional.md` y `docs/plan-de-implementacion.md`.

## Configuración inicial (una sola vez)

Se recomienda trabajar contra un proyecto Supabase en la nube desde el principio: el celular necesita llegar a Supabase, y Google necesita una dirección de retorno pública. Supabase local (con Docker) queda para correr las pruebas de la base.

### 1. Programas en tu PC

- [Node.js](https://nodejs.org) 22 LTS y Git.
- Opcional: Docker Desktop, para Supabase local y `npm run db:test`.

```bash
git clone https://github.com/hectorjacob/GreenAdvisor.git
cd GreenAdvisor
npm install
```

### 2. Proyecto Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com) (plan gratuito).
2. Aplicar las migraciones desde la carpeta del repositorio:

   ```bash
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push
   ```

3. En **Authentication > URL Configuration**:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback` y `greenadvisor://**`

### 3. Inicio de sesión con Google

1. En [Google Cloud Console](https://console.cloud.google.com), crear un proyecto.
2. **Pantalla de consentimiento OAuth** (Google Auth Platform): tipo *Externo*, nombre "GreenAdvisor", permisos solo `openid`, `.../auth/userinfo.email` y `.../auth/userinfo.profile`. Mientras esté en modo de prueba, agregar tu correo y el de cada amigo como **usuarios de prueba**.
3. **Credenciales > Crear ID de cliente OAuth > Aplicación web**, con este URI de redireccionamiento autorizado:
   `https://TU_PROJECT_REF.supabase.co/auth/v1/callback`
4. En Supabase, **Authentication > Sign In / Providers > Google**: activar y pegar el ID de cliente y el secreto.

La app de Android usa el mismo flujo por navegador, así que no hace falta una credencial OAuth de tipo Android.

### 4. Variables de entorno

Con la URL y la *publishable key* de **Project Settings > API** (son públicas; no usar la `service_role` ni la secreta):

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

## Correr la web en el PC

```bash
npm run dev:web
```

Abrir http://localhost:3000 e iniciar sesión con Google.

## Correr la app en el celular Android

La app de pruebas rápida de Expo (Expo Go) no sirve para el inicio de sesión con Google: se instala una **versión de desarrollo** propia, una sola vez (y de nuevo solo si se agregan módulos nativos).

### Opción A: compilar en la nube con EAS (no requiere Android Studio)

1. Crear una cuenta gratuita en [expo.dev](https://expo.dev).
2. Desde `apps/mobile`:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx eas-cli@latest build --profile development --platform android
   ```

   `init` agrega el `projectId` a `app.json` (hay que subir ese cambio). La compilación tarda unos minutos y termina con un enlace y un código QR.
3. Abrir el enlace en el celular, descargar el APK e instalarlo (Android pedirá permitir instalar apps de esa fuente).

### Opción B: compilar en tu PC con el celular por cable

Requiere Android Studio y la depuración USB activada en el celular:

```bash
npm run android --workspace @greenadvisor/mobile
```

### Uso diario

1. Con el PC y el celular en la misma red wifi, desde la raíz:

   ```bash
   npm run dev:mobile
   ```

2. Abrir **GreenAdvisor** en el celular: aparece tu PC en la lista de servidores (o escanear el QR de la terminal). Los cambios de código se recargan solos.
3. Si la red no deja conectarse (wifi de oficina, VPN), usar `npx expo start --tunnel` dentro de `apps/mobile`.

## Pruebas

```bash
npm run typecheck
```

```bash
npm run db:start
npm run db:test
```

Para `db:start` hay que copiar `supabase/.env.example` a `supabase/.env` (sirven valores de relleno si no se va a iniciar sesión en local). GitHub Actions corre ambas revisiones en cada cambio.

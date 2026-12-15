# Plan de implementación: app de plantas

Dec 14, 2026 · @Héctor

## Resumen

La app se construye en 7 etapas, y la primera versión de uso diario queda lista al cerrar la etapa 4: registro, diagnóstico e historial en el celular. Todo parte de la [especificación funcional](https://claude.ai/artifact/Tv6CcGYusQACgPBSyjFNws); lo que no está en ella aparece marcado como **sugerencia**.

- **Registro:** solo desde el celular (alta de plantas y fotos).
- **Consulta:** el jardín y la evolución de cada planta se ven en el celular y en la web.
- **Usuarios:** Héctor y algunos amigos. El costo de la API se mide desde el primer diagnóstico y se optimiza después, si la app se abre a más gente.
- **Primer caso real:** el chanchito blanco de cola larga encontrado el 14 de diciembre de 2026 sirve para probar plagas, historial y recordatorios.

## Stack propuesto

Héctor confirmó este stack el 14 de diciembre de 2026: Expo para el celular, Next.js para la web y Supabase para cuentas, datos y fotos. El prototipo del diagnóstico parte con un modelo de visión de NVIDIA NIM, con la API de Claude como alternativa a comparar. Todo en TypeScript, para compartir tipos entre celular, web y servidor.

| Pieza | Propuesta | Por qué | Alternativas razonables |
| --- | --- | --- | --- |
| Celular | Expo (React Native) | Una sola base de código para iOS y Android; cámara, notificaciones push y compilación en la nube ya resueltas | Flutter (buen rendimiento, otro lenguaje); apps nativas Swift y Kotlin (dos apps, el doble de trabajo) |
| Web | Next.js | Mismo lenguaje y tipos que el celular; al inicio es solo de lectura | Expo para web desde el mismo código (menos trabajo, menos pulido); SvelteKit |
| Cuentas, datos y fotos | Supabase (Postgres, Auth, Storage, Edge Functions) | Base relacional que calza con plantas e historial, fotos y reglas de acceso por fila en un solo servicio | Firebase (documentos, menos natural para historial y permisos); servidor propio con Postgres (más control, más mantención) |
| Diagnóstico | Prototipo con un modelo de visión de NVIDIA NIM; API de Claude como alternativa a comparar; ambos detrás de una interfaz común en el servidor | Lee varias fotos más contexto y devuelve un informe estructurado; se puede cambiar de modelo sin tocar la app | API especializada como Plant.id o PlantNet para la especie, combinable con Claude para el informe; modelo propio (no se justifica a este volumen) |

Una regla vale con cualquier stack: la clave de la API nunca va dentro de la app. El celular sube la foto y es el servidor el que llama al modelo.

## Modelo de datos inicial

Ocho tablas cubren toda la especificación; las cuatro primeras bastan para la primera versión y el resto entra en su etapa.

| Tabla | Campos principales | Etapa |
| --- | --- | --- |
| perfiles | id (el mismo de la cuenta), correo (de Google), nombre, foto (de Google), creado\_en | 1 |
| jardines | id, dueño\_id, nombre, creado\_en | 1 |
| plantas | id, jardin\_id, apodo, especie\_confirmada, especie\_sugerida, interior\_o\_exterior (opcional), estado (sana, en recuperación, archivada), creada\_en | 2 |
| fotos | id, planta\_id, ruta\_en\_storage, tomada\_en, subida\_por | 2 |
| diagnosticos | id, planta\_id, fotos usadas, contexto entregado, resultado (JSON), confianza, proveedor, modelo, versión del prompt, tokens usados, creado\_en | 3 |
| recordatorios | id, planta\_id, motivo, frecuencia, proximo\_en, termina\_en, activo | 6 |
| dispositivos | usuario\_id, token\_push, plataforma | 6 |
| miembros\_jardin | jardin\_id, usuario\_id, permiso, invitado\_en | 7 |

- **Planta como individuo:** cada fila de plantas es una planta concreta, con su propio historial; la especie es un atributo, como pide la especificación.
- **Resultado del diagnóstico:** especie, plagas, enfermedades, causa probable (exceso de riego, falta de sol, exceso de sol, otra o no concluyente), cuidados de riego y sol, y recomendación de lugar. Guardarlo completo junto a la versión del prompt permite comparar diagnósticos en el tiempo (**sugerencia**).
- **Acceso:** toda tabla con reglas por fila: un usuario ve un jardín si es su dueño o, desde la etapa 7, miembro. Las fotos van en un almacenamiento privado y se muestran con enlaces temporales.
- **Jardín como tabla aparte:** aunque hoy cada usuario tiene uno solo, separarlo desde el inicio evita rehacer el modelo cuando se comparta.

## Etapas

Cada etapa termina en algo que Héctor puede usar en su propio jardín. Las etapas 1 a 4 forman la primera versión; 5, 6 y 7 pueden ir en otro orden si conviene.

### Etapa 1: Base y autenticación

- **Entregables:** repositorio con la app de celular, la web, una carpeta de tipos compartidos y las migraciones de Supabase (**sugerencia**: un solo repositorio para todo); proyecto Supabase con perfiles y jardines; inicio de sesión con la cuenta de Google en el celular y en la web; pantalla "Mi jardín" vacía; versión de desarrollo instalada en el celular de Héctor; revisión automática de tipos en cada cambio.
- **Cambio del 15 de diciembre de 2026:** Héctor decidió partir con inicio de sesión por código de 6 dígitos enviado al correo (Supabase Auth, sin contraseña), para no depender de Google Cloud. Google queda como opción para más adelante; los pasos de abajo siguen valiendo si se activa. Solo se soporta Android por ahora.
- **Inicio de sesión con Google:** Supabase Auth hace el inicio de sesión con Google (OAuth) y pide solo los permisos mínimos: perfil básico y correo. La contraseña y su recuperación las maneja Google, así que la app no guarda contraseñas.
- **Qué hay que configurar:**
  1. Un proyecto en Google Cloud con la pantalla de consentimiento (nombre de la app, permisos de perfil y correo).
  2. Credenciales OAuth: una de tipo web, que usan Supabase y la web Next.js, y otras para Android e iOS si se usa el inicio de sesión nativo en el celular.
  3. En Supabase, el proveedor Google activado con esas credenciales y las direcciones de retorno permitidas: la de la web y el enlace profundo de la app Expo.
  4. En Expo, una versión de desarrollo (no la app de pruebas rápida), porque el inicio de sesión necesita volver a la app desde el navegador o usar el módulo nativo de Google.
- **A tener en cuenta:** mientras la app esté en modo de prueba en Google, cada amigo debe agregarse como usuario de prueba en la consola. Si algún día se publica en la App Store, Apple pide ofrecer también una opción equivalente, como Iniciar sesión con Apple.
- **Listo cuando:**
  - [ ] Héctor inicia sesión con el código del correo en el celular y en la web, y ve su jardín vacío.
  - [ ] El correo trae el código de 6 dígitos (no un enlace).
  - [ ] Un segundo usuario de prueba no puede ver el jardín de Héctor (reglas de acceso probadas).

### Etapa 2: Registro de plantas y fotos en el celular

- **Entregables:** alta de planta con apodo e interior o exterior (opcional); fotos con cámara o galería, varias por planta; compresión antes de subir (**sugerencia**); reintento si la señal del patio es mala (**sugerencia**); lista del jardín y ficha de cada planta con sus fotos fechadas.
- **Listo cuando:**
  - [ ] Las plantas con chanchito blanco quedan registradas con tres fotos cada una, tomadas en el patio.
  - [ ] La web no tiene ningún botón de alta ni de subida.

### Etapa 3: Diagnóstico por foto

- **Entregables:** función en el servidor que recibe de una a tres fotos y llama al modelo a través de una interfaz de proveedor intercambiable, con una implementación para NVIDIA NIM y otra para la API de Claude; respuesta validada contra un esquema fijo; informe fijo en la app con especie, plagas, enfermedades, causa probable entre exceso de riego, falta de sol y exceso de sol, cuidados de riego y sol, y si conviene llevarla al interior.
- **Prototipo con NVIDIA NIM:** se usan los endpoints gratuitos de build.nvidia.com, que reciben llamadas en el formato de la API de OpenAI. Candidatos con endpoint gratuito que leen imágenes, según el [catálogo de NVIDIA](https://build.nvidia.com/models?q=vl) al 14 de diciembre de 2026: nemotron-3.5-super-vl-120b-a12b (multimodal, en acceso anticipado), nemotron-3-nano-omni-30b-a3b-reasoning (entiende imágenes, más liviano) y paligemma de Google (de 2024, sirve de referencia).
- **Comparación con Claude:** el set de prueba se corre con el modelo de NIM y con Claude (Sonnet 5.5 y Haiku 5.5), y el proveedor se elige por aciertos, tiempo de respuesta y costo.
- **Aviso cuando se cae el acceso a la API (requisito de Héctor):**
  1. **Detectar:** la interfaz de proveedor clasifica cada falla en autenticación (clave inválida o vencida), límite de uso alcanzado, modelo retirado o no encontrado, y caída o tiempo de espera agotado.
  2. **Avisar al usuario:** la app muestra un mensaje claro de que el diagnóstico no está disponible por ahora; la foto queda guardada en la planta para diagnosticarla después.
  3. **Avisar al desarrollador:** cada falla queda en una tabla de errores con proveedor, modelo, tipo y hora, y una falla de autenticación, de modelo retirado o repetida dispara un aviso a Héctor. **Propuesta:** el aviso por push, correo o un webhook a un canal de mensajes; el canal queda por definir. El aviso se agrupa para no llegar una vez por cada falla.
  4. **Respaldo automático (sugerencia):** si el proveedor principal falla, la interfaz pasa a uno de respaldo, por ejemplo de NIM a Claude, y el informe indica qué proveedor lo generó.
- **Sugerencias de esta etapa:** pedir dos o tres datos cortos junto a la foto (riego, horas de sol, interior o exterior); mostrar "no concluyente" con qué foto tomar cuando la confianza sea baja; un set de 15 a 20 casos con respuesta conocida y un script que lo corre; registrar el costo de cada diagnóstico; un límite diario por usuario.
- **Listo cuando:**
  - [ ] El caso del chanchito blanco de cola larga sale identificado como esa plaga.
  - [ ] El set de prueba pasa sobre la meta que se fije (por ejemplo, especie correcta en 8 de cada 10 casos).
  - [ ] El set se corrió con al menos un modelo de NIM y uno de Claude, con los resultados comparados.
  - [ ] Cambiar de proveedor es un cambio de configuración, sin tocar la app.
  - [ ] Con una clave inválida o un modelo inexistente, la app muestra el mensaje de diagnóstico no disponible y Héctor recibe el aviso.
  - [ ] Todo informe trae nivel de confianza y nunca llega con formato roto.
  - [ ] El costo por diagnóstico está medido.

### Etapa 4: Historial y evolución

- **Entregables:** línea de tiempo por planta con fotos y diagnósticos; comparación de dos fotos lado a lado (**sugerencia**, la forma está por definir); estado de la planta (sana o en recuperación); cada diagnóstico nuevo recibe el anterior para decir si la planta mejora (**sugerencia**).
- **Listo cuando:**
  - [ ] Héctor sigue una planta en recuperación durante dos semanas con al menos tres registros y ve el cambio.
  - [ ] Esta es la primera versión para uso diario.

### Etapa 5: Vista web

- **Entregables:** web con el mismo inicio de sesión; jardín, ficha, línea de tiempo y diagnósticos en solo lectura.
- **Listo cuando:**
  - [ ] Todo lo registrado en el celular se ve en el computador.
  - [ ] Desde el computador no se puede registrar plantas ni subir fotos.

### Etapa 6: Recordatorios para plantas en recuperación

- **Entregables:** notificaciones push en el celular, registro del dispositivo y una tarea programada en el servidor que envía los recordatorios.
- **Propuesta para partir (la especificación lo deja por definir):** el recordatorio se activa al marcar la planta "en recuperación", con la frecuencia que se elija ahí, y termina al marcarla "sana". Una lista de pendientes dentro de la app sirve de respaldo si una notificación no llega.
- **Listo cuando:**
  - [ ] Una planta en recuperación genera el recordatorio a la hora definida en un celular de prueba.
  - [ ] El recordatorio deja de llegar al marcarla sana.

### Etapa 7: Compartir el jardín con amigos

- **Entregables:** invitación a un amigo, tabla de miembros, reglas de acceso para miembros y vista del jardín de otra persona.
- **Por definir en la especificación:** si el amigo solo ve, comenta o edita, y si se comparte el jardín entero o una planta.
- **Listo cuando:**
  - [ ] Un amigo acepta la invitación y ve el jardín de Héctor según el permiso elegido.
  - [ ] Ese amigo no ve nada que no se haya compartido.

## Riesgos y tradeoffs

El riesgo mayor es la precisión del diagnóstico: la app va a dar una buena orientación, no el juicio de un experto, y conviene decirlo en la propia app.

| Riesgo | Qué puede pasar | Cómo se reduce |
| --- | --- | --- |
| Precisión del diagnóstico | Especies comunes y plagas visibles se reconocen bien, pero exceso de riego y exceso de sol dan síntomas parecidos (hojas amarillas, puntas secas); una foto sola muchas veces no basta para separarlos. Los modelos abiertos de visión pueden flaquear en este diagnóstico fino | Varias fotos (planta entera, hoja de cerca, envés), datos cortos de riego y sol, nivel de confianza visible, opción "no concluyente" y el set de prueba de la etapa 3 |
| Acceso gratuito de NVIDIA NIM | Es para desarrollo, con un límite de unas 40 solicitudes por minuto, sin garantía de que siga siendo gratuito ni de que los modelos se mantengan en el catálogo | Interfaz de proveedor intercambiable y set de prueba listo, para pasar a otro modelo o a Claude con un cambio de configuración; revisar sus condiciones antes de abrirlo a los amigos |
| Costo de la API | Si se usa Claude, cada diagnóstico con dos o tres fotos consume tokens de imagen; con pocos usuarios es bajo, pero sin límite un uso intenso lo sube | Comprimir fotos, límite diario por usuario, registrar el costo de cada diagnóstico y probar si un modelo más pequeño alcanza |
| Notificaciones push | No funcionan en la app de pruebas rápida de Expo, requieren permiso del usuario y el sistema puede retrasarlas o silenciarlas | Dejarlas para la etapa 6, probarlas en iPhone y Android, y tener la lista de pendientes dentro de la app como respaldo |
| Instalar la app en los celulares de los amigos | En iPhone se necesita TestFlight, que exige una cuenta pagada de Apple Developer; en Android basta un archivo de instalación o la prueba interna de Google Play | Decidir antes de invitar amigos cuántos usan iPhone y si vale la cuenta |
| Plan gratuito de Supabase | Tiene límites de almacenamiento y pausa proyectos sin actividad | Revisar los límites vigentes cuando entren los amigos y cuánto pesan las fotos |
| Privacidad de las fotos | Las fotos del jardín pueden mostrar la casa | Almacenamiento privado y enlaces temporales; nada público por defecto |
| Alcance que crece | Agregar chat u otras ideas antes de cerrar la primera versión la atrasa | Mantener lo que la especificación deja fuera de alcance hasta terminar la etapa 4 |

## Decisiones técnicas abiertas

Las decisiones que bloqueaban el inicio ya están tomadas: el stack propuesto quedó confirmado, la primera versión es solo para Android y el inicio de sesión es con un código enviado al correo (antes se había elegido Google). Las demás pueden esperar a su etapa.

| Decisión | Opciones | Decidir antes de |
| --- | --- | --- |
| Celulares a soportar | iPhone, Android o ambos, según lo que usan Héctor y sus amigos | Etapa 1 |
| Contexto además de la foto | Ninguno, o dos o tres preguntas cortas de riego, sol e interior o exterior | Etapa 3 |
| Qué hace la app si no está segura | Informe con advertencia, "no concluyente" con qué foto tomar, o ambas | Etapa 3 |
| Cómo se ve la evolución | Línea de tiempo, comparación lado a lado u otra forma | Etapa 4 |
| Detalle de los recordatorios | Canal, frecuencia y cuándo terminan | Etapa 6 |
| Cómo interactúan los usuarios | Invitar por correo de Google o con un código; ver, comentar o editar; jardín entero o una planta | Etapa 7 |
| Límite de uso o de costo | Diagnósticos por día por usuario, o un tope mensual de gasto | Antes de invitar amigos |
| Cómo instalan los amigos la app | TestFlight en iPhone, archivo o prueba interna en Android | Antes de invitar amigos |

## Cómo trabajarlo con Claude Code

Una etapa a la vez, con el plan revisado antes del código y los criterios de listo convertidos en pruebas siempre que se pueda.

1. **CLAUDE.md en la raíz del repositorio:** objetivo de la app, stack, estructura de carpetas, comandos (desarrollo, pruebas, migraciones), enlace a la especificación y las reglas fijas: la clave de la API solo en el servidor, toda tabla con reglas de acceso por fila, y registro solo desde el celular.
2. **Plan antes que código:** al abrir cada etapa, pedir a Claude Code que lea CLAUDE.md y esa etapa de este documento y proponga los cambios en modo plan; Héctor lo aprueba y recién ahí se escribe.
3. **Una etapa, una rama:** uno o varios pull requests por etapa, que se cierra cuando se marcan sus casillas de listo.
4. **Migraciones versionadas:** todo cambio a la base va como migración de Supabase en el repositorio, nunca a mano en el panel.
5. **Pruebas que importan:** reglas de acceso probadas con dos usuarios, el esquema del informe de diagnóstico validado y el set de casos de la etapa 3 corrido antes de cambiar el prompt.
6. **Prompt del diagnóstico como archivo:** versionado en el repositorio; cada cambio se compara contra el set de prueba.
7. **Validación en el celular:** Claude Code no ve la pantalla del teléfono, así que Héctor prueba en su celular y le pasa capturas o mensajes de error.

Primera instrucción sugerida para arrancar:

```
Lee CLAUDE.md y la etapa 1 del plan de implementación. Antes de escribir código, propón la estructura del repositorio, el esquema inicial de Supabase con sus reglas de acceso y los pasos para tener el login funcionando en el celular y en la web.
```

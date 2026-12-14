# App de plantas: especificación funcional

Dec 14, 2026 · @Héctor · Borrador 1

Este documento recoge lo que Héctor definió para la app. Lo que no se ha decidido aparece como **por definir**. Las sugerencias que no vienen de él están aparte, en la sección de propuestas.

## 1. Objetivo

Una app que, a partir de fotos, diagnostique el estado de una planta y entregue sus cuidados, y que permita seguir la evolución de cada planta en el tiempo.

## 2. Usuarios y alcance

- Primera versión para Héctor y algunos amigos.
- El costo de la API de análisis de imágenes se revisa más adelante, si la app se abre a otros usuarios.

## 3. Plataforma

- App de celular, con un entorno web entrelazado.
- En el celular y en la web se puede ver el jardín y la evolución de cada planta.
- El registro (alta de plantas y toma de fotos) se hace solo desde el celular, no desde el computador.

## 4. Funciones

### 4.1 Diagnóstico por foto

A partir de una o más fotos, la app reconoce:

- La especie de la planta.
- Plagas.
- Enfermedades.
- Los cuidados que necesita: frecuencia de riego y cantidad de sol.

El diagnóstico debe distinguir si una patología se debe a:

- Exceso de riego.
- Falta de sol.
- Exceso de sol.

### 4.2 Plantas individuales e historial

- Cada planta se registra como un individuo propio, no solo como especie.
- Cada planta guarda su historial de fotos.
- La app permite seguir la evolución de cada planta a lo largo del tiempo.

### 4.3 Ubicación y recomendación de lugar

- La ubicación no es tan relevante: la planta debe poder identificarse esté dentro o fuera de la casa.
- La app recomienda si conviene dejar la planta en el interior o si las condiciones actuales están bien.

### 4.4 Recordatorios

- Recordatorios para las plantas que estén recuperándose de algo.
- Canal (notificación, correo u otro), frecuencia y cuándo terminan: **por definir**.

### 4.5 Jardín privado y compartido

- Cada usuario tiene su propio jardín privado.
- El jardín se puede abrir a algún amigo si hace falta.
- Qué puede hacer el amigo (solo ver, comentar o editar) y si se comparte el jardín entero o una planta: **por definir**.

### 4.6 Formato del resultado

- La app entrega un informe fijo con su recomendación.
- Por ahora no hay conversación con la app sobre la planta.

### 4.7 Caída del acceso a la API

- Cuando falla el acceso a la API de diagnóstico, la app le avisa al usuario con un mensaje claro: el diagnóstico no está disponible por ahora.
- La app también avisa al desarrollador (Héctor) de la falla.
- Canal del aviso al desarrollador: **por definir**.

## 5. Fuera del alcance por ahora

- Chat o conversación con la app sobre cada planta.
- Modelo de costos y escala para usuarios fuera del grupo de amigos.

## 6. Por definir

- Qué contexto aporta el usuario además de la foto (por ejemplo, cada cuánto riega o cuántas horas de sol recibe la planta), necesario para separar exceso de riego, falta de sol y exceso de sol.
- Qué hace la app cuando no está segura del diagnóstico.
- Cómo se muestra la evolución de una planta (comparación de fotos, línea de tiempo u otra forma).
- Detalle de los recordatorios (sección 4.4).
- Permisos al compartir el jardín (sección 4.5).
- Canal del aviso al desarrollador cuando falla la API (sección 4.7).
- Límite de uso o de costo de la API para el grupo de amigos.

## 7. Caso de prueba real

El 14 de diciembre de 2026 Héctor encontró chanchito blanco de cola larga en hojas de sus plantas. Sirve como primer caso para probar el diagnóstico de plagas y el seguimiento de una planta en recuperación con recordatorios.

## 8. Propuestas (no definidas por Héctor)

Estas ideas son sugerencias para evaluar, no decisiones.

- **Stack sugerido en la conversación de voz:** Expo/React Native para el celular, Next.js para la web, Supabase para datos, cuentas y fotos, y la API de Claude para analizar las fotos.
- **Preguntas de contexto en el diagnóstico:** junto con la foto, pedir dos o tres datos cortos (riego, horas de sol, interior o exterior). Una foto sola a menudo no basta para separar exceso de riego de exceso de sol, porque los síntomas se parecen.

## 9. Próximos pasos

- Hacer un plan con las primeras pantallas y funciones.
- Cerrar los puntos de la sección 6 que bloqueen esa primera versión.

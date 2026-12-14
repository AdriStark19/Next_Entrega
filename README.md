# ALPINE · GAMA Y PRUEBAS

  M7 · Boss Final · Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zod · Vitest · React Testing Library

Continuación de la landing del Alpine A110 GTS de la U5 (Pixel Perfect): aquella era una sola página
estática con un botón «Reserva una prueba» que solo abría el correo. Aquí pasa a ser una app de Next.js
con toda la gama, una ficha por modelo en una ruta dinámica y un API propio que gestiona de verdad las
reservas de pruebas.

**Producción:** _pendiente de desplegar en Vercel_

> Proyecto académico. No está afiliado a Alpine ni a Renault Group.

## Cómo probarlo

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tests de Vitest y React Testing Library
npm run build    # comprueba tipos y genera la versión de producción
npm run lint
```

No hace falta ninguna API externa ni variables de entorno: los modelos salen de `data/modelos.json` y
las reservas las guarda el propio servidor.

**Qué puedes hacer**
- **Gama Alpine** en la portada y una **comparativa** de los modelos en `/modelos`.
- **Ficha de cada modelo** en `/modelos/[slug]` (`/modelos/a110-gts`, `/modelos/a110-r-ultime`…) con datos
  técnicos, galería y botón de reserva.
- **Reservar una prueba** desde la ficha: el formulario valida en el navegador y el servidor vuelve a
  validar. Si el hueco ya está cogido, el API responde 409 y el formulario lo explica.
- **Mis reservas** en `/reservas`: lista las reservas y permite cancelarlas.
- **Tema claro / oscuro** como en la U5: la primera vez usa el del sistema y luego recuerda tu elección.

**Qué probar**
- **Modelo inexistente:** `/modelos/a120` muestra la página «Modelo no encontrado» (`notFound()`).
- **Ruta inexistente:** cualquier otra URL muestra el 404 general.
- **Error en los datos:** cambiar en `data/modelos.json` una potencia por `"cafetera"`. Zod rechaza el
  archivo, la carga lanza un error y aparece `error.tsx` con botón de reintentar en lugar de romper la app.
- **Reserva inválida:** fecha pasada, domingo, fuera de horario o modelo que no existe → error en el
  campo (422 desde el API).
- **Reserva duplicada:** reservar dos veces el mismo modelo, día y hora → 409.
- **API a mano** (con el servidor arrancado):

```bash
curl -i http://localhost:3000/api/reservas
curl -i -X POST http://localhost:3000/api/reservas -H "Content-Type: application/json" -d "{\"modelo\":\"a110-gts\",\"fecha\":\"2027-01-15\",\"hora\":\"10:00\",\"nombre\":\"Ana\",\"email\":\"ana@ejemplo.com\"}"
curl -i -X DELETE http://localhost:3000/api/reservas/ID_DE_LA_RESERVA
```

## Estructura

```
app/
├─ layout.tsx                 cabecera, pie y tema (layout raíz)
├─ page.tsx                   portada con la gama
├─ not-found.tsx              404 general
├─ modelos/
│  ├─ layout.tsx              layout anidado: selector de modelos común a la comparativa y las fichas
│  ├─ page.tsx                comparativa
│  └─ [slug]/                 ruta dinámica
│     ├─ page.tsx             ficha del modelo
│     ├─ loading.tsx
│     ├─ error.tsx
│     └─ not-found.tsx        «Modelo no encontrado»
├─ reservas/page.tsx          mis reservas
└─ api/reservas/
   ├─ route.ts                GET, POST
   └─ [id]/route.ts           GET, DELETE
data/modelos.json             datos de la gama
lib/                          lectura y validación de datos, lógica de reservas (sin React)
components/                   componentes compartidos
```

### Frontera servidor / cliente

Todo es Server Component salvo lo que necesita estado, eventos o APIs del navegador:

| Componente | Por qué es `'use client'` |
|---|---|
| Formulario de reserva | Estado de los campos, validación mientras escribes y `fetch` al API propio |
| Lista de reservas (cancelar) | Botón que llama a `DELETE` y actualiza la lista sin recargar |
| Botón de tema | Lee y guarda en `localStorage` y cambia la clase de `<html>` |
| Carrusel de la ficha | Estado de la foto activa y botones |
| `error.tsx` | Next obliga a que sea de cliente: recibe `reset()` para reintentar |

Las páginas leen los modelos directamente desde `lib/` en el servidor, no llamando a su propio API: Next
desaconseja que un Server Component haga `fetch` a un Route Handler de la misma app (es un viaje de red
innecesario). El API lo consume quien lo necesita de verdad, el navegador (formulario y lista de reservas).

### API de reservas

| Método y ruta | Respuestas |
|---|---|
| `GET /api/reservas` | 200 con la lista |
| `POST /api/reservas` | 201 con la reserva creada · 400 si el cuerpo no es JSON · 422 si los datos no son válidos · 409 si el hueco está ocupado |
| `GET /api/reservas/[id]` | 200 · 404 si no existe |
| `DELETE /api/reservas/[id]` | 204 sin cuerpo · 404 si no existe |

**Limitación conocida:** las reservas se guardan en memoria del servidor. En local duran hasta que se
para `npm run dev`; en Vercel cada instancia tiene su propia memoria y se vacía al reiniciarse, así que
las reservas pueden desaparecer. Para un uso real habría que guardarlas en una base de datos.

## Tests

_Pendiente: se completa en la fase de tests con lo que comprueba cada archivo._

## Uso de IA

Modo elegido: **con agente de código**. He usado **Claude Code** (modelo Claude Opus 5.5) trabajando
directamente en la carpeta del proyecto, con acceso a la terminal para crear el proyecto, instalar
dependencias y ejecutar los tests. Los commits los hago yo al terminar cada fase, después de revisarla.

**Instrucciones que le he dado**
- Le pegué el enunciado completo con la rúbrica y le pedí ayuda con la entrega.
- Elegí las condiciones de partida: temática de una misión anterior, datos propios en JSON (sin API
  externa), los commits los hago yo, y voy a por los tests y el despliegue en Vercel.
- Trabajar **por fases** (proyecto y datos → rutas y páginas → API y formulario → errores → tests →
  README y despliegue) y parar al final de cada una para que la revise antes de hacer el commit.
- Usar **Next 16** y sus APIs actuales: la navegación de App Router (`next/navigation`) en vez de la del
  Pages Router (`next/router`).
- Escribir este README siguiendo la plantilla de mi entrega de la U5.

**Cómo ha trabajado**
- Antes de proponer nada leyó las carpetas de mis misiones anteriores para conocer mis temáticas.
- Antes de escribir código consultó la documentación de Next 16 que viene dentro de
  `node_modules/next/dist/docs` (tipos `PageProps` y `RouteContext`, `params` como promesa, guía de Vitest,
  script de tema sin parpadeo) en lugar de fiarse de lo que recordaba de versiones anteriores.
- `create-next-app` no acepta mayúsculas en el nombre del paquete y la carpeta es `Next_Entrega`: generó
  el proyecto en una subcarpeta y lo subió a la raíz, desactivando el `git init` automático para que el
  repositorio lo cree yo.
- Instaló Vitest siguiendo la guía de Next, que incluye el plugin `vite-tsconfig-paths`. Al ejecutar los
  tests Vite avisó de que ese plugin ya sobra (resuelve los alias del `tsconfig` por sí solo), así que
  lo quitó y usó la opción nativa `resolve.tsconfigPaths`.
- El build avisaba de un `package-lock.json` suelto en mi carpeta de usuario; fijó `turbopack.root` en
  `next.config.ts` en vez de tocar archivos fuera del proyecto.
- Comprobó con el build que `data/modelos.json` se incluye en el paquete del servidor (necesario en
  Vercel, porque se lee con `fs` en tiempo de ejecución).
- Las fotos de cada modelo las busqué yo y las dejé en una carpeta por modelo. Antes de usarlas las
  revisó una a una: todas eran del modelo correcto, pero varias tenían marcas de agua (Autogespot,
  motor.es, rincón del motor), una tenía bandas con el anuncio de un concesionario y otras eran demasiado
  pequeñas (hasta 335 px) o tenían nombres como `images (1).jfif`, que dan problemas en una URL. Con
  `sharp` (viene con Next) recortó las bandas y las marcas que se podían quitar sin cortar el coche, las
  pasó a WebP de 1920 px como máximo con nombres descriptivos y apartó el resto. Los originales se
  conservan en `fotos-originales/`, fuera de `public/` y del repositorio.

## Autopsia

- **Temática:** su primera propuesta fue seguir con Pit Wall (F1 con OpenF1, de la U2 y la U3), que
  sacó de mis carpetas. Se lo rechacé porque depender de una API pública complicaba mucho el proyecto, y
  le pregunté si la rúbrica exigía un CRUD completo. Me aclaró que pide «métodos y códigos de estado
  correctos», no un CRUD entero, y que con GET, POST y DELETE bien justificados es suficiente. Entre los
  coches de la U4 y el Alpine de la U5 elegí Alpine, porque reutiliza la identidad visual y convierte el
  botón de reserva de la U5, que no hacía nada, en una funcionalidad real.
- **Versión de Next:** le recordé que el proyecto es Next 16 y que la navegación va con `next/navigation`;
  a partir de ahí revisó la documentación incluida en el paquete antes de escribir rutas.
- **Gama:** tras revisar los modelos que había propuesto le pedí añadir el más único de la marca, el
  **A110 R Ultime**, edición limitada a 110 unidades. Para mostrarlo se añadió al esquema el campo
  `unidades` (solo en ediciones limitadas), con sus tests.

_Se completa al cerrar cada fase con lo que reviso, corrijo o rechazo._

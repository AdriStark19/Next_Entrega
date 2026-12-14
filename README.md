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

No hace falta ninguna API externa ni variables de entorno: los modelos salen de `src/data/modelos.json` y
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
- **Error en los datos:** cambiar en `src/data/modelos.json` una potencia por `"cafetera"`. Zod rechaza el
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

Sigue la estructura de los apuntes de la U6 (`create-next-app --src-dir`): todo el código bajo `src/`.

```
src/
├─ app/
│  ├─ layout.tsx                cabecera, pie y tema (layout raíz)
│  ├─ page.tsx                  portada con la gama
│  ├─ error.tsx                 error al cargar los datos, con botón de reintentar
│  ├─ not-found.tsx             404 general
│  ├─ modelos/
│  │  ├─ layout.tsx             layout anidado: selector de modelos común a la comparativa y las fichas
│  │  ├─ (listado)/             grupo de rutas: no cambia la URL, que sigue siendo /modelos
│  │  │  ├─ page.tsx            comparativa (orden y filtro por searchParams)
│  │  │  └─ loading.tsx         esqueleto solo del listado
│  │  └─ [slug]/                ruta dinámica
│  │     ├─ page.tsx            ficha: generateStaticParams, generateMetadata, notFound()
│  │     └─ not-found.tsx       «Modelo no encontrado» con enlaces a los que existen
│  ├─ reservas/page.tsx         mis reservas
│  └─ api/reservas/
│     ├─ route.ts               GET, POST
│     └─ [id]/route.ts          GET, DELETE
├─ components/                  componentes compartidos
├─ data/modelos.json            datos de la gama
└─ lib/                         lectura y validación de datos, lógica de reservas (sin React)
```

**Por qué el `loading.tsx` está en `(listado)/` y no en `[slug]/`:** un `loading.tsx` hace que la respuesta
empiece a enviarse con el esqueleto (y estado 200) antes de saber si el modelo existe. Si envolviera a
`[slug]`, `/modelos/a120` mostraría «Modelo no encontrado» pero con un 200 en vez de un 404. Con el
grupo de rutas, el listado tiene su esqueleto y la ficha devuelve un 404 de verdad.

**Por qué `error.tsx` está en la raíz de `app/`:** los datos los lee también el layout de `/modelos`, y un
`error.tsx` no recoge los errores del layout de su misma carpeta, solo los de lo que va dentro. En la raíz
recoge los fallos de la portada, de la comparativa y de las fichas, y la cabecera y el pie siguen visibles.

### Renderizado

Lo muestra `npm run build`:

| Ruta | Cómo se genera | Por qué |
|---|---|---|
| `/` | ○ estática, en el build | Solo lee la gama, que no cambia entre peticiones |
| `/modelos` | ƒ dinámica, en cada petición | Lee `searchParams` (`?orden=peso&tipo=electrico`): cada URL es una vista distinta |
| `/modelos/[slug]` | ● SSG: una página por modelo en el build | `generateStaticParams` da la lista de slugs; uno desconocido se genera al pedirlo y acaba en 404 |

### Frontera servidor / cliente

Todo es Server Component salvo las **hojas** que necesitan estado, eventos o APIs del navegador. La marca
`'use client'` está en el componente más pequeño posible, no en la página ni en el layout que lo contiene:

| Componente | Por qué es `'use client'` |
|---|---|
| `EnlaceActivo` (cabecera y selector) | Necesita la ruta actual con `usePathname()` de `next/navigation`. La cabecera y el layout de `/modelos`, que lo usan, siguen siendo de servidor |
| `BotonTema` | Lee y cambia la clase de `<html>` y guarda la elección en `localStorage`: APIs que solo existen en el navegador |
| `Galeria` (carrusel de la ficha) | Estado de la foto activa (`useState`) y botones. Recibe de la página de servidor solo datos serializables (`src` y `alt`), ninguna función |
| `error.tsx` | Next lo exige: es un error boundary de React y recibe la función `retry()` |
| Formulario de reserva | _Fase 3:_ estado de los campos, validación mientras escribes y `fetch` al API propio |
| Lista de reservas | _Fase 3:_ botón que llama a `DELETE` y actualiza la lista sin recargar |

La comparativa ordena y filtra **sin un solo componente de cliente**: los botones son `<Link>` a URLs con
`searchParams` y el servidor devuelve la tabla ya ordenada.

Las páginas leen los modelos directamente desde `lib/` en el servidor, no llamando a su propio API: Next
desaconseja que un Server Component haga `fetch` a un Route Handler de la misma app (es un viaje de red
innecesario). El API lo consume quien lo necesita de verdad, el navegador (formulario y lista de reservas).

**¿Por qué un Route Handler y no una Server Action?** Las Server Actions son para mutaciones internas de
la propia app; los Route Handlers, para APIs con URL pública. Las reservas son un recurso que debe poder
usarse fuera de la web (con `curl`, una app móvil o el sistema del concesionario), con métodos HTTP y
códigos de estado propios (201, 204, 404, 409, 422), así que encaja un Route Handler. Para no duplicar
lógica, no hay también una Server Action que haga lo mismo.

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
- Comprobó con el build que `src/data/modelos.json` se incluye en el paquete del servidor (necesario en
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
  **A110 R Ultime**.
- **Dato impreciso del Ultime:** al añadirlo, Claude lo presentó como «edición limitada a 110
  unidades», con un campo `unidades` en el esquema y la frase «solo se fabrican 110 unidades» en la ficha.
  Lo detecté al revisar la ficha: 110 eran las unidades previstas, pero las vendidas fueron bastantes
  menos (unas 58, según lo que yo sabía), así que la cifra no es precisa. Le pedí quitar el dato: se
  eliminaron el campo, sus tests y las menciones en el eslogan y la descripción.
- **Fichas técnicas contrastadas con la web oficial:** vi en
  [alpinecars.es/gama](https://www.alpinecars.es/gama.html) que el A110 R Ultime marca 280 km/h, no los
  285 que había puesto Claude, y le pasé el enlace para que contrastara toda la gama. Al principio me
  pareció raro que el Ultime, con más potencia, corriera menos que el R, y pensé que podía ser un error
  de Alpine; el dato es coherente con su aerodinámica de más carga (alerón y carrocería ensanchada) y es
  «velocidad máxima en circuito», así que se queda el oficial. La comparación sacó más errores suyos:
  - Ultime: 280 km/h y 1.100 kg (había puesto 285 km/h y 1.129 kg; 285 es la cifra del R).
  - GTS: 1.108 kg (no 1.180, que venía de mi U5). La web da 260 km/h de serie y 275 con el kit aero;
    Claude lo cambió a 260, pero el GTS de las fotos lleva el kit aero, así que le pedí dejar 275 con una
    nota que explica que sin el kit son 260.
  - A110 R: 1.084 kg (había 1.082). Alpine ya lo vende como A110 R70, pero lo mantengo como A110 R
    porque las fotos mezclan el R anterior y el R70. Le pedí que la ficha englobe todas las versiones R
    (R, R Le Mans, R Fernando Alonso, R70…): el eslogan y la descripción las nombran y una nota aclara
    que las cifras son las del R70, la versión actual.
  - A390: 824 Nm de par (había 808).
  - Eléctricos: Alpine no publica peso ni velocidad máxima por versión, ni la batería del A290, y la
    autonomía que da no es de la versión GTS. Claude había rellenado esas cifras sin fuente. Decidí
    mostrar solo lo verificado: esos campos pasan a `null` en el JSON, la ficha muestra «—» y las
    condiciones de cada dato (kit aero, gasolina RON102, autonomía WLTP de otra versión) van como notas
    al pie en un campo nuevo `notas`.
- **Estructura de carpetas de los apuntes:** le pregunté si seguía la estructura de mis apuntes de la
  U6 y no lo hacía. Había creado el proyecto sin carpeta `src/` (`--no-src-dir`), cuando los apuntes usan
  `create-next-app --src-dir`; lo movió todo a `src/` (`app`, `lib`, `data`) y ajustó el alias `@/*`, las
  rutas de lectura del JSON y el `next.config.ts`. Al leer los apuntes vio además que su plan tenía un
  `loading.tsx` dentro de `modelos/[slug]/`, que hace que una ficha inexistente responda con estado 200
  en lugar de 404; el esqueleto pasa a un grupo de rutas `modelos/(listado)/`, como indican los apuntes.
- **Tarjetas clicables enteras:** al probar la portada vi que en cada tarjeta de modelo solo era clicable
  el nombre. Para una persona es poco intuitivo: lo natural es pulsar en cualquier parte de la tarjeta.
  Le pedí que el enlace envolviera la tarjeta completa, con un contorno visible al navegar con teclado,
  y que siga ese criterio en todas las tarjetas de modelo de la app.
- **El Ultime, primero:** al ver la portada de la fase 2, la gama empezaba por el A110 básico amarillo.
  Le pedí poner en ese sitio el A110 R Ultime, que tiene mucha más presencia como primera imagen. Pasa
  a ser el primero de la gama; el resto mantiene su orden. Como la portada, el selector de modelos y el
  «orden de la gama» de la comparativa salen todos del orden del JSON, el cambio es uno solo y se ve
  igual en toda la app.
- **`error.tsx` con `retry()` en vez de `reset()`:** mis apuntes usan `reset()`. Al leer la documentación
  de Next 16.5 que viene en el paquete, Claude vio que desde la 16.3 la opción recomendada es `retry()`:
  vuelve a pedir los datos al servidor, mientras que `reset()` solo repinta lo que ya había, así que con
  un fallo de lectura de datos el error volvería a salir. Además lo puso en la raíz de `app/`, porque un
  `error.tsx` no recoge los errores del layout de su misma carpeta y el layout de `/modelos` también lee
  los datos.
- **Título del 404 de un modelo:** intentó que `/modelos/a120` tuviera el título «Modelo no encontrado»,
  primero desde `generateMetadata` y luego con un `<title>` de React dentro de `not-found.tsx`. Al
  comprobar el HTML con `curl` vio que ninguno de los dos llegaba al `<head>`: un `not-found.tsx` anidado
  no admite metadatos (solo el de la raíz). Quitó el truco que no funcionaba. Lo importante sí está
  comprobado: la respuesta es un 404 de verdad y Next añade `noindex`.

_Se completa al cerrar cada fase con lo que reviso, corrijo o rechazo._

# ALPINE · GAMA Y PRUEBAS

  M6 · Boss Final (U7) · Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zod · Vitest · React Testing Library

Continuación de la landing del Alpine A110 GTS de la U5 (Pixel Perfect): aquella era una sola página
estática con un botón «Reserva una prueba» que solo abría el correo. Aquí pasa a ser una app de Next.js
con toda la gama, una ficha por modelo en una ruta dinámica y un API propio que gestiona de verdad las
reservas de pruebas.

**Producción:** https://next-entrega.vercel.app (Vercel)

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
- **Gama Alpine** en la portada, con el A110 R Ultime en cabeza.
- **Comparativa** en `/modelos`: ordenar por potencia, aceleración, peso o peso/potencia y filtrar
  combustión / eléctricos. El orden y el filtro van en la URL, así que cada vista se puede compartir.
- **Ficha de cada modelo** en `/modelos/[slug]` (`/modelos/a110-gts`, `/modelos/a110-r-ultime`…) con
  galería, ficha técnica, notas al pie y formulario de reserva.
- **Reservar una prueba** desde la ficha: el formulario envía la reserva al API propio y muestra la
  confirmación o, si algo falla, el error debajo del campo que corresponde.
- **Tema claro / oscuro** como en la U5: la primera vez usa el del sistema y luego recuerda tu elección.

**Qué probar**
- **Modelo inexistente:** `/modelos/a120` muestra «Modelo no encontrado» con un 404 real (`notFound()`).
- **Ruta inexistente:** cualquier otra URL muestra el 404 general.
- **Error en los datos:** con `npm run dev`, cambiar en `src/data/modelos.json` una potencia por
  `"cafetera"` y recargar: Zod rechaza el archivo y aparece `error.tsx`. Al deshacer el cambio,
  «Reintentar» recupera la página sin recargar.
- **Reserva inválida:** hoy o una fecha pasada, un domingo o el formulario vacío → error en cada campo
  (422 del API).
- **Reserva duplicada:** reservar dos veces el mismo modelo, día y hora → «Ya hay una prueba de este
  modelo a esa hora» (409).
- **API a mano** (con `npm run dev`; contra producción, cambiar `http://localhost:3000` por
  `https://next-entrega.vercel.app`):

```bash
curl -i http://localhost:3000/api/reservas
curl -i "http://localhost:3000/api/reservas?modelo=a110-gts"
curl -i -X POST http://localhost:3000/api/reservas -H "Content-Type: application/json" -d "{\"modelo\":\"a110-gts\",\"fecha\":\"2030-01-15\",\"hora\":\"10:00\",\"nombre\":\"Ana\",\"email\":\"ana@ejemplo.com\"}"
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
│  └─ api/reservas/route.ts     Route Handler: GET y POST
├─ components/                  componentes (las hojas de cliente llevan 'use client' arriba)
├─ data/modelos.json            datos de la gama
└─ lib/                         sin React: lectura y validación de la gama, reglas de las reservas,
                                almacén de reservas, orden de la comparativa, formato de cifras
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
| `/api/reservas` | ƒ dinámica | Un Route Handler responde a cada petición con el estado actual de las reservas |

### Frontera servidor / cliente

Todo es Server Component salvo las **hojas** que necesitan estado, eventos o APIs del navegador. La marca
`'use client'` está en el componente más pequeño posible, no en la página ni en el layout que lo contiene:

| Componente | Por qué es `'use client'` |
|---|---|
| `EnlaceActivo` (cabecera y selector) | Necesita la ruta actual con `usePathname()` de `next/navigation`. La cabecera y el layout de `/modelos`, que lo usan, siguen siendo de servidor |
| `BotonTema` | Lee y cambia la clase de `<html>` y guarda la elección en `localStorage`: APIs que solo existen en el navegador |
| `Galeria` (carrusel de la ficha) | Estado de la foto activa (`useState`) y botones. Recibe de la página de servidor solo datos serializables (`src` y `alt`), ninguna función |
| `error.tsx` | Next lo exige: es un error boundary de React y recibe la función `retry()` |
| `FormularioReserva` (en la ficha) | Estado del envío (enviando, errores, confirmación), evento `onSubmit` y `fetch` al API propio. La ficha que lo contiene sigue siendo estática y de servidor; le pasa solo el slug y el nombre del modelo |

La comparativa ordena y filtra **sin un solo componente de cliente**: los botones son `<Link>` a URLs con
`searchParams` y el servidor devuelve la tabla ya ordenada.

Las páginas leen los modelos directamente desde `lib/` en el servidor, no llamando a su propio API: Next
desaconseja que un Server Component haga `fetch` a un Route Handler de la misma app (es un viaje de red
innecesario). El API lo consume quien lo necesita de verdad: el navegador, desde el formulario.

**¿Por qué un Route Handler y no una Server Action?** Las Server Actions son para mutaciones internas de
la propia app; los Route Handlers, para APIs con URL pública. Las reservas son un recurso que se puede
usar fuera de la web (con `curl`, una app móvil o el sistema del concesionario), con métodos HTTP y
códigos de estado propios, así que encaja un Route Handler. Para no duplicar lógica, no hay también una
Server Action que haga lo mismo.

### API de reservas (`src/app/api/reservas/route.ts`)

| Método | Respuestas |
|---|---|
| `GET /api/reservas` | **200** con los huecos ocupados (`modelo`, `fecha`, `hora`). Admite `?modelo=a110-gts` |
| `POST /api/reservas` | **201** con la reserva creada · **400** si el cuerpo no es JSON · **422** si los datos no cumplen las reglas, con el error de cada campo · **409** si ese modelo ya tiene prueba ese día a esa hora |
| Cualquier otro (`DELETE`, `PUT`…) | **405** Method Not Allowed: Next lo responde solo para los métodos que el archivo no exporta |

- **400 frente a 422:** 400 es una petición que ni se puede leer (JSON roto); 422, una que se entiende
  pero cuyos datos no valen (fecha pasada, email mal escrito, modelo inexistente).
- **422 frente a 409:** 422 depende solo de los datos enviados; 409 es un conflicto con el estado del
  servidor (los mismos datos serían válidos si ese hueco estuviera libre).
- **Reglas de una reserva** (`src/lib/reservas.ts`): modelo de la gama, fecha a partir de mañana y que
  exista (no vale 30 de febrero), nunca en domingo, una de las horas de prueba, nombre de 2 a 60
  caracteres y email válido. «Mañana» se calcula con la hora de España, aunque el servidor de Vercel
  trabaje en UTC.
- **Privacidad:** el GET es público, así que solo publica los huecos ocupados. El nombre y el email solo
  se devuelven en el 201, a quien acaba de hacer la reserva.

**Limitación conocida:** las reservas se guardan en memoria del servidor, en `globalThis` (como indican
los apuntes: Next empaqueta por separado páginas y Route Handlers y un array de módulo no se compartiría).
En local duran hasta que se para el servidor; en Vercel cada instancia tiene su propia memoria y se vacía
al reiniciarse, así que las reservas pueden desaparecer. Para un uso real harían falta una base de datos
y una forma de cancelar (`DELETE`), que se dejó fuera para no sobredimensionar la app.

## Tests

Con **Vitest** y **React Testing Library**: `npm test` (o `npm run test:watch` mientras se programa).
93 tests en 9 archivos, en tres niveles:

| Archivo | Tests | Qué comprueba |
|---|---|---|
| **Lógica (`src/lib/__tests__/`)** | | Funciones puras, sin React ni Next |
| `esquema-modelo.test.ts` | 14 | Zod acepta el `modelos.json` real y rechaza datos malos (potencia negativa, slug repetido, batería en un coche de gasolina…) |
| `formato.test.ts` | 12 | Cifras en español («1.102 kg», «4,2 s»), relación peso/potencia y «—» cuando falta el dato |
| `comparativa.test.ts` | 17 | Orden y filtro de la comparativa; los datos sin publicar van al final; parámetros de URL inventados vuelven al valor por defecto |
| `navegacion.test.ts` | 6 | Cuándo un enlace del menú está activo (`/modelos/a110-r` no se marca en `/modelos/a110-r-ultime`) |
| `reservas.test.ts` | 15 | Reglas de una reserva con una fecha fija: mañana sí y hoy no, domingos, 30 de febrero, horas, email; «hoy» con la hora de España |
| **API (`src/app/api/reservas/__tests__/`)** | | |
| `route.test.ts` | 10 | Llama al Route Handler con un `Request`, sin arrancar el servidor: 201, 400, 422, 409 y 200; el GET no publica nombres ni correos |
| **Componentes de cliente (`src/components/__tests__/`)** | | RTL: se prueba lo que ve y hace el usuario |
| `FormularioReserva.test.tsx` | 8 | Con `fetch` simulado: envía un POST al API, muestra la confirmación con un 201, pinta cada error bajo su campo con un 422 o 409, avisa con un 500 o sin conexión y desactiva el botón mientras envía |
| `Galeria.test.tsx` | 6 | Siguiente y anterior dan la vuelta, los indicadores saltan a una foto, sin controles con una sola foto y aviso sin fotos |
| `EnlaceActivo.test.tsx` | 5 | `aria-current="page"` según la ruta, con `usePathname` simulado |

Los Server Components (páginas y layouts) no se prueban con RTL, porque son asíncronos y RTL no los
sabe pintar. Su lógica está en `src/lib/` y tiene tests; el resultado se comprobó con `npm run build` y
`curl` (estados 200 y 404, orden de la comparativa).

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
- Escribir este README siguiendo la plantilla de mi entrega de la U5, solo con hechos reales en «Uso de
  IA» y «Autopsia».
- No sobredimensionar la app: la defensa es escrita y cada pieza tiene que poder explicarla.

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
- Cerró cada fase con tests, `tsc`, lint y `npm run build`, y comprobó con `curl` contra el servidor de
  producción los códigos de estado de las páginas y del API.
- El despliegue en Vercel lo hice yo con mi cuenta, importando el repo de GitHub. Después Claude
  comprobó la web publicada con `curl`: las páginas dan 200, `/modelos/a120` y una ruta inventada dan
  404, y el API responde 200, 400, 422 y 405 igual que en local.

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
- **Tamaño del API (no sobredimensionar):** el plan inicial de Claude para las reservas tenía dos Route
  Handlers (`/api/reservas` y `/api/reservas/[id]` con GET y DELETE), una página `/reservas` con la lista y
  un botón de cancelar. Le recordé que la defensa es escrita y que la app no debe crecer más de lo que
  pide la misión. Nos quedamos con la versión mínima: un solo `route.ts` con GET y POST y un formulario en
  la ficha. Cumple «Route Handler propio consumido desde la propia app» con códigos de estado que tienen
  sentido (200, 201, 400, 409, 422), y son tres archivos que puedo explicar enteros.
- **¿El JSON no era ya un API?** Le pregunté si `modelos.json` no servía ya como API, como el `db.json`
  de la U4. Me aclaró la diferencia: en la U4 lo servía json-server por HTTP; aquí es un archivo que el
  servidor lee con `fs`, sin URL. Convertirlo en un `GET /api/modelos` de solo lectura cumpliría poco
  (un solo método) y obligaría a inventar un consumidor, porque las páginas ya leen los datos en el
  servidor y llamar a su propio API es un antipatrón. Por eso el API son las reservas.
- **GET sin datos personales:** al escribir el GET, Claude decidió no devolver nombres ni correos,
  solo los huecos ocupados: el GET es una URL pública y cualquiera podría leerla. Lo comprobó con los
  tests y con `curl` contra el servidor de producción.
- **Tests que pasaban con un error de tipos:** en la fase 3, Claude escribió un test que pasaba con
  `npm test`, pero `npm run build` falló: la hora del objeto de prueba era un `string` cualquiera y no
  una de las horas válidas. Vitest no comprueba los tipos, solo ejecuta; el build sí. Lo corrigió tipando
  el objeto, y desde entonces cada fase se cierra con tests, `tsc`, lint y build, no solo con los tests.
- **Tests de componentes, solo los que tienen comportamiento:** siguiendo el criterio de no
  sobredimensionar, solo se prueban con RTL las tres hojas de cliente con lógica (formulario, galería y
  enlace activo). `BotonTema` no se prueba: su lógica es leer y escribir `localStorage`, y un test solo
  comprobaría que jsdom imita al navegador.

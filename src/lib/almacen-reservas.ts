import 'server-only'
import { mismoHueco, type DatosReserva, type HuecoOcupado, type Reserva } from './reservas'

// Almacén en memoria del servidor (hace de base de datos).
// Va en globalThis y no en un `const reservas = []` del módulo, como indican los apuntes de la U6:
// Next empaqueta por separado páginas y Route Handlers y cada paquete tendría su propia copia del
// módulo. En globalThis además sobrevive a las recargas en caliente de `npm run dev`.
// Limitación: en Vercel cada instancia tiene su propia memoria y se vacía al reiniciarse.
const almacen = globalThis as typeof globalThis & { __reservasAlpine?: Reserva[] }
const reservas = (almacen.__reservasAlpine ??= [])

/** Huecos ocupados, opcionalmente de un solo modelo. Sin nombre ni email: el GET es público. */
export function listarHuecos(modelo?: string): HuecoOcupado[] {
  return reservas
    .filter((reserva) => modelo === undefined || reserva.modelo === modelo)
    .map(({ modelo, fecha, hora }) => ({ modelo, fecha, hora }))
}

export function crearReserva(datos: DatosReserva): { ok: true; reserva: Reserva } | { ok: false } {
  if (reservas.some((reserva) => mismoHueco(reserva, datos))) return { ok: false }

  const reserva: Reserva = { ...datos, id: crypto.randomUUID(), creada: new Date().toISOString() }
  reservas.push(reserva)
  return { ok: true, reserva }
}

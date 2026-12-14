import { z } from 'zod'

// Reglas de una reserva de prueba. Sin estado ni React: las usa el Route Handler y se prueban solas.

/** Horas en las que empieza una prueba (de lunes a sábado). */
export const horasPrueba = ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00'] as const

export type DatosReserva = {
  modelo: string
  fecha: string // AAAA-MM-DD
  hora: (typeof horasPrueba)[number]
  nombre: string
  email: string
}

export type Reserva = DatosReserva & { id: string; creada: string }

/** Lo que el GET publica de cada reserva: el hueco ocupado, sin datos personales. */
export type HuecoOcupado = Pick<Reserva, 'modelo' | 'fecha' | 'hora'>

export type ResultadoValidacion =
  | { ok: true; datos: DatosReserva }
  | { ok: false; errores: Partial<Record<keyof DatosReserva, string>> }

/** Fecha de hoy en España como AAAA-MM-DD (el servidor de Vercel funciona en UTC). */
export function fechaDeHoy(ahora: Date = new Date()): string {
  // en-CA formatea como AAAA-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora)
}

/** true si "AAAA-MM-DD" es una fecha que existe (rechaza 2027-02-30). */
function esFechaReal(fecha: string): boolean {
  const dia = new Date(`${fecha}T00:00:00Z`)
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha
}

function esDomingo(fecha: string): boolean {
  return new Date(`${fecha}T00:00:00Z`).getUTCDay() === 0
}

/**
 * Valida el cuerpo de un POST. `hoy` y `modelos` se reciben como parámetros (no se calculan dentro)
 * para que los tests puedan fijar la fecha y la gama.
 */
export function validarReserva(
  cuerpo: unknown,
  { hoy, modelos }: { hoy: string; modelos: readonly string[] },
): ResultadoValidacion {
  const esquema = z.object({
    modelo: z.string().refine((slug) => modelos.includes(slug), 'Ese modelo no está en la gama'),
    fecha: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Elige una fecha')
      .refine(esFechaReal, 'Esa fecha no existe')
      // Comparar como texto funciona porque AAAA-MM-DD ordena igual que las fechas.
      .refine((fecha) => fecha > hoy, 'La prueba tiene que ser a partir de mañana')
      .refine((fecha) => !esDomingo(fecha), 'Los domingos no hay pruebas'),
    hora: z.enum(horasPrueba, 'Elige una de las horas disponibles'),
    nombre: z.string().trim().min(2, 'Escribe tu nombre').max(60, 'Máximo 60 caracteres'),
    email: z.string().trim().pipe(z.email('Escribe un correo válido')),
  })

  const resultado = esquema.safeParse(cuerpo)
  if (resultado.success) return { ok: true, datos: resultado.data }

  // Un mensaje por campo (el primero que falle) para pintarlo debajo de cada input.
  const errores: Partial<Record<keyof DatosReserva, string>> = {}
  for (const issue of resultado.error.issues) {
    const campo = issue.path[0] as keyof DatosReserva | undefined
    if (campo && !errores[campo]) errores[campo] = issue.message
  }
  // Si el cuerpo no es ni siquiera un objeto, el error no tiene campo: se marcan todos.
  if (Object.keys(errores).length === 0) errores.modelo = 'Faltan los datos de la reserva'
  return { ok: false, errores }
}

/** Dos reservas chocan si son del mismo modelo, el mismo día y a la misma hora. */
export function mismoHueco(a: HuecoOcupado, b: HuecoOcupado): boolean {
  return a.modelo === b.modelo && a.fecha === b.fecha && a.hora === b.hora
}

import { z } from 'zod'

// Validación de src/data/modelos.json. Está separada de la lectura del archivo para poder
// usarla en tests y en el navegador (el formulario de reserva solo necesita los tipos).

const esquemaFoto = z.object({
  src: z.string().startsWith('/', 'La ruta de la foto debe empezar por / (carpeta public)'),
  alt: z.string().min(1, 'Cada foto necesita un texto alternativo'),
})

export const esquemaModelo = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug no válido'),
    nombre: z.string().min(1),
    eslogan: z.string().min(1),
    propulsion: z.enum(['combustion', 'electrico']),
    carroceria: z.string().min(1),
    plazas: z.int().min(1).max(9),
    motor: z.string().min(1),
    cambio: z.string().min(1),
    potenciaCv: z.number().positive(),
    parNm: z.number().positive(),
    aceleracionS: z.number().positive(),
    // null = Alpine no publica el dato (la ficha muestra «—» en vez de inventarlo).
    velocidadMaxKmh: z.number().positive().nullable(),
    pesoKg: z.number().positive().nullable(),
    bateriaKwh: z.number().positive().nullable(),
    autonomiaKm: z.number().positive().nullable(),
    descripcion: z.string().min(1),
    /** Notas al pie de la ficha (condiciones de medida, versión a la que se refiere un dato…). */
    notas: z.array(z.string().min(1, 'Nota vacía')),
    galeria: z.array(esquemaFoto),
  })
  // Un eléctrico puede no tener publicados batería o autonomía; uno de combustión no puede tenerlas.
  .refine((m) => m.propulsion === 'electrico' || m.bateriaKwh === null, {
    message: 'Un modelo de combustión no tiene batería',
    path: ['bateriaKwh'],
  })
  .refine((m) => m.propulsion === 'electrico' || m.autonomiaKm === null, {
    message: 'Un modelo de combustión no tiene autonomía eléctrica',
    path: ['autonomiaKm'],
  })

export type Modelo = z.infer<typeof esquemaModelo>

export const esquemaModelos = z
  .array(esquemaModelo)
  .refine((modelos) => new Set(modelos.map((m) => m.slug)).size === modelos.length, {
    message: 'Hay dos modelos con el mismo slug',
  })

/** Valida el contenido del JSON. Lanza un error legible si algo no cuadra. */
export function validarModelos(datos: unknown): Modelo[] {
  const resultado = esquemaModelos.safeParse(datos)
  if (!resultado.success) {
    const detalle = resultado.error.issues
      .map((issue) => `${issue.path.join('.') || '(raíz)'}: ${issue.message}`)
      .join('; ')
    throw new Error(`src/data/modelos.json no es válido → ${detalle}`)
  }
  return resultado.data
}

import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import { validarModelos, type Modelo } from './esquema-modelo'

const RUTA_DATOS = path.join(process.cwd(), 'src', 'data', 'modelos.json')

/**
 * Lee y valida la gama en el servidor. Hace de "base de datos" de la app: es asíncrona como lo sería
 * una consulta real y, si el archivo falta o está corrupto, lanza un error que recoge error.tsx.
 * cache() evita leer el archivo dos veces en la misma petición (layout y página lo piden a la vez).
 */
export const obtenerModelos = cache(async (): Promise<Modelo[]> => {
  const texto = await readFile(RUTA_DATOS, 'utf8')
  return validarModelos(JSON.parse(texto))
})

/** Devuelve el modelo o null si no existe; la página decide si eso es un notFound(). */
export async function obtenerModelo(slug: string): Promise<Modelo | null> {
  const modelos = await obtenerModelos()
  return modelos.find((modelo) => modelo.slug === slug) ?? null
}

import type { Modelo } from './esquema-modelo'
import { relacionPesoPotencia } from './formato'

// Orden y filtro de la comparativa. Llegan por la URL (?orden=peso&tipo=electrico), así que cada
// vista se puede enlazar o compartir y no hace falta JavaScript en el navegador para cambiarla.

export const criteriosOrden = ['gama', 'potencia', 'aceleracion', 'peso', 'pesoPotencia'] as const
export type CriterioOrden = (typeof criteriosOrden)[number]

export const etiquetasOrden: Record<CriterioOrden, string> = {
  gama: 'Orden de la gama',
  potencia: 'Más potentes',
  aceleracion: 'Más rápidos de 0 a 100',
  peso: 'Más ligeros',
  pesoPotencia: 'Mejor relación peso/potencia',
}

export const filtrosPropulsion = ['todos', 'combustion', 'electrico'] as const
export type FiltroPropulsion = (typeof filtrosPropulsion)[number]

export const etiquetasPropulsion: Record<FiltroPropulsion, string> = {
  todos: 'Todos',
  combustion: 'Combustión',
  electrico: 'Eléctricos',
}

/**
 * Lee un parámetro de searchParams. Si falta, viene repetido (?orden=a&orden=b) o no es un valor
 * permitido, devuelve el valor por defecto en vez de fallar: una URL mal escrita sigue funcionando.
 */
export function leerParametro<T extends string>(
  valor: string | string[] | undefined,
  permitidos: readonly T[],
  porDefecto: T,
): T {
  const unico = Array.isArray(valor) ? valor[0] : valor
  return permitidos.find((permitido) => permitido === unico) ?? porDefecto
}

/** Valor por el que se ordena (menor = antes). null = dato no publicado. */
function claveOrden(modelo: Modelo, criterio: Exclude<CriterioOrden, 'gama'>): number | null {
  switch (criterio) {
    case 'potencia':
      return -modelo.potenciaCv // de más a menos potencia
    case 'aceleracion':
      return modelo.aceleracionS
    case 'peso':
      return modelo.pesoKg
    case 'pesoPotencia':
      return modelo.pesoKg === null ? null : relacionPesoPotencia(modelo.pesoKg, modelo.potenciaCv)
  }
}

/**
 * Ordena sin modificar la lista original. Los modelos sin el dato van siempre al final (no se
 * pueden comparar) y los empates conservan el orden de la gama.
 */
export function ordenarModelos(modelos: readonly Modelo[], criterio: CriterioOrden): Modelo[] {
  if (criterio === 'gama') return [...modelos]

  return modelos
    .map((modelo, indice) => ({ modelo, indice, clave: claveOrden(modelo, criterio) }))
    .toSorted((a, b) => {
      if (a.clave === null && b.clave === null) return a.indice - b.indice
      if (a.clave === null) return 1
      if (b.clave === null) return -1
      return a.clave - b.clave || a.indice - b.indice
    })
    .map(({ modelo }) => modelo)
}

export function filtrarPorPropulsion(modelos: readonly Modelo[], filtro: FiltroPropulsion): Modelo[] {
  return filtro === 'todos' ? [...modelos] : modelos.filter((modelo) => modelo.propulsion === filtro)
}

/** URL de la comparativa sin los parámetros que tienen el valor por defecto. */
export function hrefComparativa({ orden, tipo }: { orden: CriterioOrden; tipo: FiltroPropulsion }): string {
  const parametros = new URLSearchParams()
  if (orden !== 'gama') parametros.set('orden', orden)
  if (tipo !== 'todos') parametros.set('tipo', tipo)
  const consulta = parametros.toString()
  return consulta ? `/modelos?${consulta}` : '/modelos'
}

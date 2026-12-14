// Formateo de cifras para la ficha y la comparativa (es-ES).

// En es-ES, Intl no agrupa los números de 4 cifras por defecto (escribe "1180"), pero la U5 y las
// fichas de Alpine usan "1.180 kg". useGrouping: 'always' fuerza el punto de miles también ahí.
const entero = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 })
const unDecimal = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function formatearEntero(valor: number): string {
  return entero.format(valor)
}

/** 4.2 → "4,2 s" */
export function formatearSegundos(segundos: number): string {
  return `${unDecimal.format(segundos)} s`
}

/** Kilos que mueve cada CV: cuanto más bajo, más ágil. 1180 kg / 300 CV → 3.93 */
export function relacionPesoPotencia(pesoKg: number, potenciaCv: number): number {
  if (!(pesoKg > 0) || !(potenciaCv > 0)) {
    throw new RangeError('Peso y potencia deben ser números positivos')
  }
  return Math.round((pesoKg / potenciaCv) * 100) / 100
}

/**
 * Cifra con unidad, o null si Alpine no publica el dato (la interfaz muestra entonces «—»).
 * 1108, 'kg' → "1.108 kg"
 */
export function formatearCifra(valor: number | null, unidad: string): string | null {
  return valor === null ? null : `${formatearEntero(valor)} ${unidad}`
}

/** 3.93 → "3,93 kg/CV" */
export function formatearPesoPotencia(pesoKg: number, potenciaCv: number): string {
  const relacion = relacionPesoPotencia(pesoKg, potenciaCv)
  return `${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(relacion)} kg/CV`
}

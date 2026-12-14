import { describe, expect, it } from 'vitest'
import {
  formatearCifra,
  formatearEntero,
  formatearPesoPotencia,
  formatearSegundos,
  relacionPesoPotencia,
} from '../formato'

describe('formatearEntero', () => {
  it('pone punto de miles también en números de 4 cifras', () => {
    expect(formatearEntero(1180)).toBe('1.180')
  })

  it('no pone separador en números de 3 cifras o menos', () => {
    expect(formatearEntero(300)).toBe('300')
    expect(formatearEntero(0)).toBe('0')
  })

  it('redondea los decimales', () => {
    expect(formatearEntero(2124.6)).toBe('2.125')
  })
})

describe('formatearSegundos', () => {
  it('usa coma decimal y siempre un decimal', () => {
    expect(formatearSegundos(4.2)).toBe('4,2 s')
    expect(formatearSegundos(4)).toBe('4,0 s')
  })

  it('redondea a un decimal', () => {
    expect(formatearSegundos(3.86)).toBe('3,9 s')
  })
})

describe('relacionPesoPotencia', () => {
  it('divide el peso entre la potencia con dos decimales', () => {
    expect(relacionPesoPotencia(1180, 300)).toBe(3.93)
    expect(relacionPesoPotencia(1082, 300)).toBe(3.61)
  })

  it('el más ligero con la misma potencia sale más bajo (más ágil)', () => {
    expect(relacionPesoPotencia(1082, 300)).toBeLessThan(relacionPesoPotencia(1180, 300))
  })

  it('rechaza potencia o peso cero, negativos o NaN en lugar de devolver Infinity', () => {
    expect(() => relacionPesoPotencia(1180, 0)).toThrow(RangeError)
    expect(() => relacionPesoPotencia(-1, 300)).toThrow(RangeError)
    expect(() => relacionPesoPotencia(Number.NaN, 300)).toThrow(RangeError)
  })
})

describe('formatearCifra', () => {
  it('añade la unidad y el punto de miles', () => {
    expect(formatearCifra(1108, 'kg')).toBe('1.108 kg')
    expect(formatearCifra(345, 'CV')).toBe('345 CV')
  })

  it('devuelve null si el dato no está publicado, para que la interfaz pinte «—»', () => {
    expect(formatearCifra(null, 'kg')).toBeNull()
  })

  it('el cero es un dato, no un hueco', () => {
    expect(formatearCifra(0, 'kWh')).toBe('0 kWh')
  })
})

describe('formatearPesoPotencia', () => {
  it('formatea con coma y dos decimales', () => {
    expect(formatearPesoPotencia(1180, 300)).toBe('3,93 kg/CV')
    expect(formatearPesoPotencia(1200, 300)).toBe('4,00 kg/CV')
  })
})

import { describe, expect, it } from 'vitest'
import {
  criteriosOrden,
  filtrarPorPropulsion,
  hrefComparativa,
  leerParametro,
  ordenarModelos,
} from '../comparativa'
import type { Modelo } from '../esquema-modelo'

// Modelo mínimo: solo importan los campos que usa la comparativa.
function modelo(slug: string, datos: Partial<Modelo>): Modelo {
  return {
    slug,
    nombre: slug.toUpperCase(),
    eslogan: '',
    propulsion: 'combustion',
    carroceria: '',
    plazas: 2,
    motor: '',
    cambio: '',
    potenciaCv: 300,
    parNm: 340,
    aceleracionS: 4,
    velocidadMaxKmh: 250,
    pesoKg: 1100,
    bateriaKwh: null,
    autonomiaKm: null,
    descripcion: '',
    notas: [],
    galeria: [],
    ...datos,
  }
}

const ligero = modelo('ligero', { pesoKg: 1000, potenciaCv: 250, aceleracionS: 4.5 })
const potente = modelo('potente', { pesoKg: 1100, potenciaCv: 345, aceleracionS: 3.8 })
const electrico = modelo('electrico', { propulsion: 'electrico', pesoKg: null, potenciaCv: 470, aceleracionS: 3.9, bateriaKwh: 89 })
const gama = [ligero, potente, electrico]
const slugs = (lista: Modelo[]) => lista.map((m) => m.slug)

describe('ordenarModelos', () => {
  it('"gama" respeta el orden del JSON', () => {
    expect(slugs(ordenarModelos(gama, 'gama'))).toEqual(['ligero', 'potente', 'electrico'])
  })

  it('potencia ordena de más a menos', () => {
    expect(slugs(ordenarModelos(gama, 'potencia'))).toEqual(['electrico', 'potente', 'ligero'])
  })

  it('aceleración ordena del tiempo más bajo al más alto', () => {
    expect(slugs(ordenarModelos(gama, 'aceleracion'))).toEqual(['potente', 'electrico', 'ligero'])
  })

  it('los modelos sin peso publicado van al final al ordenar por peso, no al principio', () => {
    expect(slugs(ordenarModelos(gama, 'peso'))).toEqual(['ligero', 'potente', 'electrico'])
  })

  it('peso/potencia: menos kg por CV va antes y sin peso va al final', () => {
    // potente: 1100/345 = 3,19 · ligero: 1000/250 = 4,00
    expect(slugs(ordenarModelos(gama, 'pesoPotencia'))).toEqual(['potente', 'ligero', 'electrico'])
  })

  it('en un empate mantiene el orden de la gama', () => {
    const a = modelo('a', { pesoKg: 1100 })
    const b = modelo('b', { pesoKg: 1100 })
    expect(slugs(ordenarModelos([a, b], 'peso'))).toEqual(['a', 'b'])
    expect(slugs(ordenarModelos([b, a], 'peso'))).toEqual(['b', 'a'])
  })

  it('varios sin dato quedan al final en el orden de la gama', () => {
    const sinPeso1 = modelo('s1', { pesoKg: null })
    const sinPeso2 = modelo('s2', { pesoKg: null })
    expect(slugs(ordenarModelos([sinPeso1, ligero, sinPeso2], 'peso'))).toEqual(['ligero', 's1', 's2'])
  })

  it('no modifica la lista original con ningún criterio', () => {
    const copia = [...gama]
    for (const criterio of criteriosOrden) ordenarModelos(gama, criterio)
    expect(gama).toEqual(copia)
  })

  it('una lista vacía devuelve una lista vacía', () => {
    expect(ordenarModelos([], 'potencia')).toEqual([])
  })
})

describe('filtrarPorPropulsion', () => {
  it('filtra eléctricos y combustión', () => {
    expect(slugs(filtrarPorPropulsion(gama, 'electrico'))).toEqual(['electrico'])
    expect(slugs(filtrarPorPropulsion(gama, 'combustion'))).toEqual(['ligero', 'potente'])
  })

  it('"todos" devuelve una copia con todos', () => {
    const todos = filtrarPorPropulsion(gama, 'todos')
    expect(todos).toEqual(gama)
    expect(todos).not.toBe(gama)
  })
})

describe('leerParametro', () => {
  const permitidos = ['gama', 'peso'] as const

  it('devuelve el valor si está permitido', () => {
    expect(leerParametro('peso', permitidos, 'gama')).toBe('peso')
  })

  it('usa el valor por defecto si falta, está vacío o no se reconoce', () => {
    expect(leerParametro(undefined, permitidos, 'gama')).toBe('gama')
    expect(leerParametro('', permitidos, 'gama')).toBe('gama')
    expect(leerParametro('cafetera', permitidos, 'gama')).toBe('gama')
  })

  it('distingue mayúsculas: "PESO" no es "peso"', () => {
    expect(leerParametro('PESO', permitidos, 'gama')).toBe('gama')
  })

  it('con el parámetro repetido (?orden=peso&orden=gama) usa el primero', () => {
    expect(leerParametro(['peso', 'gama'], permitidos, 'gama')).toBe('peso')
  })
})

describe('hrefComparativa', () => {
  it('sin parámetros cuando todo tiene el valor por defecto', () => {
    expect(hrefComparativa({ orden: 'gama', tipo: 'todos' })).toBe('/modelos')
  })

  it('incluye solo lo que cambia', () => {
    expect(hrefComparativa({ orden: 'peso', tipo: 'todos' })).toBe('/modelos?orden=peso')
    expect(hrefComparativa({ orden: 'gama', tipo: 'electrico' })).toBe('/modelos?tipo=electrico')
    expect(hrefComparativa({ orden: 'potencia', tipo: 'combustion' })).toBe('/modelos?orden=potencia&tipo=combustion')
  })
})

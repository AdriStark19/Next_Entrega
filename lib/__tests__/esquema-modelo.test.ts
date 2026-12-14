import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import datosReales from '@/data/modelos.json'
import { validarModelos } from '../esquema-modelo'

const gts = {
  slug: 'a110-gts',
  nombre: 'A110 GTS',
  eslogan: 'Gran turismo',
  propulsion: 'combustion',
  carroceria: 'Coupé biplaza',
  plazas: 2,
  motor: '1.8 turbo',
  cambio: 'Doble embrague de 7 marchas',
  potenciaCv: 300,
  parNm: 340,
  aceleracionS: 4.2,
  velocidadMaxKmh: 275,
  pesoKg: 1180,
  bateriaKwh: null,
  autonomiaKm: null,
  unidades: null,
  descripcion: 'Texto',
  galeria: [{ src: '/modelos/a110-gts/perfil.jpg', alt: 'De perfil' }],
}

const electrico = { ...gts, slug: 'a290', propulsion: 'electrico', bateriaKwh: 52, autonomiaKm: 364 }

describe('validarModelos', () => {
  it('acepta el data/modelos.json del proyecto', () => {
    const modelos = validarModelos(datosReales)
    expect(modelos.map((m) => m.slug)).toEqual([
      'a110',
      'a110-gts',
      'a110-r',
      'a110-r-ultime',
      'a290',
      'a390',
    ])
  })

  it('todas las fotos del JSON existen en public/ (no hay rutas rotas)', () => {
    const fotos = validarModelos(datosReales).flatMap((m) => m.galeria.map((f) => f.src))
    const faltan = fotos.filter((src) => !existsSync(path.join(process.cwd(), 'public', src)))
    expect(faltan).toEqual([])
  })

  it('acepta una edición limitada con número de unidades', () => {
    expect(validarModelos([{ ...gts, unidades: 110 }])[0].unidades).toBe(110)
  })

  it('rechaza un número de unidades decimal, cero o negativo', () => {
    for (const unidades of [110.5, 0, -1]) {
      expect(() => validarModelos([{ ...gts, unidades }]), String(unidades)).toThrow(/unidades/)
    }
  })

  it('acepta un modelo de combustión y uno eléctrico bien formados', () => {
    expect(validarModelos([gts, electrico])).toHaveLength(2)
  })

  it('acepta una gama vacía', () => {
    expect(validarModelos([])).toEqual([])
  })

  it('rechaza una potencia que no es un número e indica el campo', () => {
    expect(() => validarModelos([{ ...gts, potenciaCv: 'cafetera' }])).toThrow(/0\.potenciaCv/)
  })

  it('rechaza cifras de cero o negativas', () => {
    expect(() => validarModelos([{ ...gts, pesoKg: 0 }])).toThrow(/pesoKg/)
    expect(() => validarModelos([{ ...gts, aceleracionS: -4.2 }])).toThrow(/aceleracionS/)
  })

  it('rechaza un eléctrico sin batería ni autonomía', () => {
    expect(() => validarModelos([{ ...electrico, bateriaKwh: null }])).toThrow(/bateriaKwh/)
    expect(() => validarModelos([{ ...electrico, autonomiaKm: null }])).toThrow(/autonomiaKm/)
  })

  it('rechaza un modelo de combustión con batería', () => {
    expect(() => validarModelos([{ ...gts, bateriaKwh: 52 }])).toThrow(/bateriaKwh/)
  })

  it('rechaza slugs con mayúsculas, espacios o guiones sobrantes', () => {
    for (const slug of ['A110', 'a110 gts', '-a110', 'a110-', 'a110--gts']) {
      expect(() => validarModelos([{ ...gts, slug }]), slug).toThrow(/slug/)
    }
  })

  it('rechaza dos modelos con el mismo slug', () => {
    expect(() => validarModelos([gts, { ...gts }])).toThrow(/mismo slug/)
  })

  it('rechaza fotos sin texto alternativo o con ruta relativa', () => {
    expect(() => validarModelos([{ ...gts, galeria: [{ src: '/foto.jpg', alt: '' }] }])).toThrow(/alt/)
    expect(() => validarModelos([{ ...gts, galeria: [{ src: 'foto.jpg', alt: 'Foto' }] }])).toThrow(/src/)
  })

  it('rechaza algo que no es una lista', () => {
    expect(() => validarModelos({ modelos: [] })).toThrow(/no es válido/)
    expect(() => validarModelos(null)).toThrow(/no es válido/)
  })
})

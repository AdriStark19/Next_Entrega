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
  velocidadMaxKmh: 260,
  pesoKg: 1108,
  bateriaKwh: null,
  autonomiaKm: null,
  descripcion: 'Texto',
  notas: [],
  galeria: [{ src: '/modelos/a110-gts/perfil.jpg', alt: 'De perfil' }],
}

const electrico = { ...gts, slug: 'a390', propulsion: 'electrico', bateriaKwh: 89, autonomiaKm: 557 }

describe('validarModelos', () => {
  it('acepta el data/modelos.json del proyecto', () => {
    const modelos = validarModelos(datosReales)
    expect(modelos.map((m) => m.slug)).toEqual([
      'a110-r-ultime',
      'a110',
      'a110-gts',
      'a110-r',
      'a290',
      'a390',
    ])
  })

  it('todas las fotos del JSON existen en public/ (no hay rutas rotas)', () => {
    const fotos = validarModelos(datosReales).flatMap((m) => m.galeria.map((f) => f.src))
    const faltan = fotos.filter((src) => !existsSync(path.join(process.cwd(), 'public', src)))
    expect(faltan).toEqual([])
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

  it('acepta datos sin publicar (null) en lugar de obligar a inventarlos', () => {
    const [sinDatos] = validarModelos([
      { ...electrico, pesoKg: null, velocidadMaxKmh: null, bateriaKwh: null, autonomiaKm: null },
    ])
    expect(sinDatos.pesoKg).toBeNull()
    expect(sinDatos.velocidadMaxKmh).toBeNull()
  })

  it('no acepta undefined donde falta un dato: hay que poner null a propósito', () => {
    const sinCampo: Partial<typeof gts> = { ...gts }
    delete sinCampo.pesoKg
    expect(() => validarModelos([sinCampo])).toThrow(/pesoKg/)
  })

  it('rechaza un modelo de combustión con batería o autonomía eléctrica', () => {
    expect(() => validarModelos([{ ...gts, bateriaKwh: 52 }])).toThrow(/bateriaKwh/)
    expect(() => validarModelos([{ ...gts, autonomiaKm: 380 }])).toThrow(/autonomiaKm/)
  })

  it('rechaza notas vacías', () => {
    expect(() => validarModelos([{ ...gts, notas: ['Con kit aero', ''] }])).toThrow(/notas\.1/)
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

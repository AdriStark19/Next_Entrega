import { describe, expect, it } from 'vitest'
import { estaActivo } from '../navegacion'

describe('estaActivo', () => {
  it('marca la misma página', () => {
    expect(estaActivo('/modelos', '/modelos')).toBe(true)
  })

  it('una sección sigue activa en sus subpáginas', () => {
    expect(estaActivo('/modelos/a110-gts', '/modelos')).toBe(true)
  })

  it('en modo exacto, la comparativa no se marca dentro de una ficha', () => {
    expect(estaActivo('/modelos/a110-gts', '/modelos', true)).toBe(false)
    expect(estaActivo('/modelos/a110-gts', '/modelos/a110-gts', true)).toBe(true)
  })

  it('no confunde rutas que solo empiezan igual', () => {
    expect(estaActivo('/modelos-antiguos', '/modelos')).toBe(false)
    expect(estaActivo('/modelos/a110-r-ultime', '/modelos/a110-r', true)).toBe(false)
    expect(estaActivo('/modelos/a110-r-ultime', '/modelos/a110-r')).toBe(false)
  })

  it('ignora la barra final', () => {
    expect(estaActivo('/modelos/', '/modelos', true)).toBe(true)
  })

  it('la portada solo está activa en la portada, aunque no sea exacto', () => {
    expect(estaActivo('/', '/')).toBe(true)
    expect(estaActivo('/modelos', '/')).toBe(false)
  })
})

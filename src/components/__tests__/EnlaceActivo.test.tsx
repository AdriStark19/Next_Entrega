import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import EnlaceActivo from '../EnlaceActivo'

// usePathname solo funciona dentro de Next: en el test se simula la ruta actual.
const ruta = vi.hoisted(() => ({ actual: '/' }))
vi.mock('next/navigation', () => ({ usePathname: () => ruta.actual }))

function pintar(href: string, exacto?: boolean) {
  render(
    <EnlaceActivo href={href} exacto={exacto}>
      Enlace
    </EnlaceActivo>,
  )
  return screen.getByRole('link', { name: 'Enlace' })
}

describe('EnlaceActivo', () => {
  it('marca aria-current="page" en la página actual', () => {
    ruta.actual = '/modelos'
    expect(pintar('/modelos')).toHaveAttribute('aria-current', 'page')
  })

  it('«Gama» sigue marcado dentro de una ficha', () => {
    ruta.actual = '/modelos/a110-gts'
    expect(pintar('/modelos')).toHaveAttribute('aria-current', 'page')
  })

  it('«Comparativa» (exacto) no se marca dentro de una ficha', () => {
    ruta.actual = '/modelos/a110-gts'
    expect(pintar('/modelos', true)).not.toHaveAttribute('aria-current')
  })

  it('el A110 R no se marca en la ficha del A110 R Ultime', () => {
    ruta.actual = '/modelos/a110-r-ultime'
    expect(pintar('/modelos/a110-r', true)).not.toHaveAttribute('aria-current')
  })

  it('enlaza a su destino', () => {
    ruta.actual = '/'
    expect(pintar('/modelos/a390')).toHaveAttribute('href', '/modelos/a390')
  })
})

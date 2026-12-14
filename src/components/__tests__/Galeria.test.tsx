import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Galeria from '../Galeria'

const fotos = [
  { src: '/modelos/a/1.webp', alt: 'De frente' },
  { src: '/modelos/a/2.webp', alt: 'Desde atrás' },
  { src: '/modelos/a/3.webp', alt: 'De perfil' },
]

// Las diapositivas ocultas llevan aria-hidden, así que getByRole solo encuentra la que se ve.
const fotoVisible = () => screen.getByRole('group')

describe('Galeria', () => {
  it('empieza en la primera foto', () => {
    render(<Galeria fotos={fotos} nombre="A110" />)
    expect(fotoVisible()).toHaveAccessibleName('1 de 3')
    expect(screen.getByRole('img', { name: 'De frente' })).toBeInTheDocument()
  })

  it('«Foto siguiente» avanza y desde la última vuelve a la primera', async () => {
    const usuario = userEvent.setup()
    render(<Galeria fotos={fotos} nombre="A110" />)
    const siguiente = screen.getByRole('button', { name: 'Foto siguiente' })

    await usuario.click(siguiente)
    expect(fotoVisible()).toHaveAccessibleName('2 de 3')
    await usuario.click(siguiente)
    await usuario.click(siguiente)
    expect(fotoVisible()).toHaveAccessibleName('1 de 3')
  })

  it('«Foto anterior» desde la primera salta a la última', async () => {
    const usuario = userEvent.setup()
    render(<Galeria fotos={fotos} nombre="A110" />)
    await usuario.click(screen.getByRole('button', { name: 'Foto anterior' }))
    expect(fotoVisible()).toHaveAccessibleName('3 de 3')
  })

  it('los indicadores llevan a una foto concreta y marcan cuál se ve', async () => {
    const usuario = userEvent.setup()
    render(<Galeria fotos={fotos} nombre="A110" />)
    const tercera = screen.getByRole('button', { name: 'Ir a la foto 3' })

    await usuario.click(tercera)

    expect(fotoVisible()).toHaveAccessibleName('3 de 3')
    expect(tercera).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'Ir a la foto 1' })).not.toHaveAttribute('aria-current')
  })

  it('con una sola foto no muestra controles', () => {
    render(<Galeria fotos={fotos.slice(0, 1)} nombre="A110" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('sin fotos muestra un aviso en lugar de una galería vacía', () => {
    render(<Galeria fotos={[]} nombre="A110" />)
    expect(screen.getByText('Sin fotos de este modelo todavía')).toBeInTheDocument()
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })
})

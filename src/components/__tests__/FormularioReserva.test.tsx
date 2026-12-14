import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FormularioReserva from '../FormularioReserva'

// fetch simulado: el test decide qué responde el API sin arrancar ningún servidor.
function simularApi(respuesta: Response | Promise<Response> | Error) {
  const fetchFalso = vi.fn(() => (respuesta instanceof Error ? Promise.reject(respuesta) : Promise.resolve(respuesta)))
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

afterEach(() => {
  vi.unstubAllGlobals()
})

// Rellena el formulario como lo haría una persona.
async function rellenar() {
  const usuario = userEvent.setup()
  render(<FormularioReserva modelo="a110-gts" nombreModelo="A110 GTS" />)
  // jsdom no permite teclear en un <input type="date">: se cambia el valor directamente.
  fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2030-01-15' } })
  await usuario.selectOptions(screen.getByLabelText('Hora'), '10:00')
  await usuario.type(screen.getByLabelText('Nombre'), 'Ana')
  await usuario.type(screen.getByLabelText('Correo'), 'ana@ejemplo.com')
  return usuario
}

const reservaCreada = {
  id: 'r1',
  creada: '2030-01-01T10:00:00.000Z',
  modelo: 'a110-gts',
  fecha: '2030-01-15',
  hora: '10:00',
  nombre: 'Ana',
  email: 'ana@ejemplo.com',
}

describe('FormularioReserva', () => {
  it('envía los datos y el modelo al API propio con un POST', async () => {
    const fetchFalso = simularApi(Response.json(reservaCreada, { status: 201 }))
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    expect(fetchFalso).toHaveBeenCalledTimes(1)
    const [url, opciones] = fetchFalso.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/reservas')
    expect(opciones.method).toBe('POST')
    expect(JSON.parse(opciones.body as string)).toEqual({
      modelo: 'a110-gts',
      fecha: '2030-01-15',
      hora: '10:00',
      nombre: 'Ana',
      email: 'ana@ejemplo.com',
    })
  })

  it('con un 201 muestra la confirmación con el día, la hora y el modelo', async () => {
    simularApi(Response.json(reservaCreada, { status: 201 }))
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    const confirmacion = await screen.findByRole('status')
    expect(confirmacion).toHaveTextContent('Reserva confirmada')
    expect(confirmacion).toHaveTextContent('martes, 15 de enero a las 10:00 para probar el A110 GTS')
    expect(screen.queryByRole('button', { name: 'Reservar prueba' })).not.toBeInTheDocument()
  })

  it('mientras espera la respuesta, el botón se desactiva para no enviar dos veces', async () => {
    let responder!: (respuesta: Response) => void
    simularApi(new Promise<Response>((resolve) => (responder = resolve)))
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))
    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled()

    responder(Response.json(reservaCreada, { status: 201 }))
    expect(await screen.findByRole('status')).toBeInTheDocument()
  })

  it('con un 422 pinta cada error debajo de su campo y conserva lo escrito', async () => {
    simularApi(
      Response.json(
        { error: 'Revisa los datos de la reserva', errores: { fecha: 'Los domingos no hay pruebas', email: 'Escribe un correo válido' } },
        { status: 422 },
      ),
    )
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    const fecha = await screen.findByLabelText('Fecha')
    expect(fecha).toHaveAttribute('aria-invalid', 'true')
    expect(fecha).toHaveAccessibleDescription('Los domingos no hay pruebas')
    expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Escribe un correo válido')
    expect(screen.getByLabelText('Nombre')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
    expect(screen.getByRole('alert')).toHaveTextContent('Revisa los datos de la reserva')
  })

  it('con un 409 avisa en la hora de que el hueco está ocupado', async () => {
    simularApi(
      Response.json(
        { error: 'Ese hueco ya está reservado', errores: { hora: 'Ya hay una prueba de este modelo a esa hora. Elige otra.' } },
        { status: 409 },
      ),
    )
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    expect(await screen.findByLabelText('Hora')).toHaveAccessibleDescription(/Elige otra/)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('si el servidor falla con un 500 muestra un aviso general', async () => {
    simularApi(Response.json({ error: 'Internal Server Error' }, { status: 500 }))
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido guardar la reserva')
    expect(screen.getByRole('button', { name: 'Reservar prueba' })).toBeEnabled()
  })

  it('sin conexión muestra un aviso y deja volver a intentarlo', async () => {
    simularApi(new TypeError('Failed to fetch'))
    const usuario = await rellenar()

    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión con el servidor')
    expect(screen.getByRole('button', { name: 'Reservar prueba' })).toBeEnabled()
  })

  it('«Hacer otra reserva» vuelve al formulario vacío', async () => {
    simularApi(Response.json(reservaCreada, { status: 201 }))
    const usuario = await rellenar()
    await usuario.click(screen.getByRole('button', { name: 'Reservar prueba' }))

    await usuario.click(await screen.findByRole('button', { name: 'Hacer otra reserva' }))

    expect(screen.getByLabelText('Nombre')).toHaveValue('')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

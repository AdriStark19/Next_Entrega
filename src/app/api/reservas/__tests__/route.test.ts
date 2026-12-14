import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// 'server-only' lanza un error fuera de Next; en los tests se sustituye por un módulo vacío.
vi.mock('server-only', () => ({}))

// Se llama al Route Handler como lo haría Next: con un Request y mirando la Response.
// Lee el src/data/modelos.json real, así que los slugs son los de la gama.
async function cargarApi() {
  vi.resetModules() // módulos nuevos en cada test…
  delete (globalThis as { __reservasAlpine?: unknown }).__reservasAlpine // …y almacén vacío
  return import('../route')
}

const URL_API = 'http://localhost/api/reservas'

function post(cuerpo: unknown) {
  return new Request(URL_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  })
}

// Un martes lejano: siempre futuro y nunca domingo.
const reserva = { modelo: 'a110-gts', fecha: '2030-01-15', hora: '10:00', nombre: 'Ana', email: 'ana@ejemplo.com' }

let api: Awaited<ReturnType<typeof cargarApi>>
beforeEach(async () => {
  api = await cargarApi()
})

describe('POST /api/reservas', () => {
  it('201 y devuelve la reserva creada con id', async () => {
    const respuesta = await api.POST(post(reserva))
    expect(respuesta.status).toBe(201)
    const cuerpo = await respuesta.json()
    expect(cuerpo).toMatchObject(reserva)
    expect(cuerpo.id).toEqual(expect.any(String))
  })

  it('400 si el cuerpo no es JSON', async () => {
    const respuesta = await api.POST(post('{esto no es json'))
    expect(respuesta.status).toBe(400)
    expect((await respuesta.json()).error).toMatch(/JSON/)
  })

  it('422 con el error de cada campo si los datos no son válidos', async () => {
    const respuesta = await api.POST(post({ ...reserva, fecha: '2020-01-14', email: 'ana@' }))
    expect(respuesta.status).toBe(422)
    const { errores } = await respuesta.json()
    expect(Object.keys(errores).sort()).toEqual(['email', 'fecha'])
  })

  it('422 si el modelo no existe en data/modelos.json', async () => {
    const respuesta = await api.POST(post({ ...reserva, modelo: 'a120' }))
    expect(respuesta.status).toBe(422)
    expect((await respuesta.json()).errores.modelo).toMatch(/no está en la gama/)
  })

  it('409 al reservar el mismo modelo, día y hora dos veces; el primero no se pierde', async () => {
    expect((await api.POST(post(reserva))).status).toBe(201)
    const repetida = await api.POST(post({ ...reserva, nombre: 'Luis', email: 'luis@ejemplo.com' }))
    expect(repetida.status).toBe(409)
    expect((await repetida.json()).errores.hora).toMatch(/Elige otra/)

    const { huecos } = await (await api.GET(new NextRequest(URL_API))).json()
    expect(huecos).toHaveLength(1)
  })

  it('el mismo hueco con otro modelo u otra hora sí se puede reservar', async () => {
    expect((await api.POST(post(reserva))).status).toBe(201)
    expect((await api.POST(post({ ...reserva, modelo: 'a110' }))).status).toBe(201)
    expect((await api.POST(post({ ...reserva, hora: '11:00' }))).status).toBe(201)
  })

  it('una reserva rechazada (422) no ocupa el hueco', async () => {
    await api.POST(post({ ...reserva, email: 'mal' }))
    expect((await api.POST(post(reserva))).status).toBe(201)
  })
})

describe('GET /api/reservas', () => {
  it('200 con lista vacía al principio', async () => {
    const respuesta = await api.GET(new NextRequest(URL_API))
    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toEqual({ huecos: [] })
  })

  it('publica los huecos ocupados sin nombre ni email', async () => {
    await api.POST(post(reserva))
    const { huecos } = await (await api.GET(new NextRequest(URL_API))).json()
    expect(huecos).toEqual([{ modelo: 'a110-gts', fecha: '2030-01-15', hora: '10:00' }])
    expect(JSON.stringify(huecos)).not.toMatch(/Ana|ejemplo\.com/)
  })

  it('?modelo= filtra por modelo', async () => {
    await api.POST(post(reserva))
    await api.POST(post({ ...reserva, modelo: 'a110' }))
    const { huecos } = await (await api.GET(new NextRequest(`${URL_API}?modelo=a110`))).json()
    expect(huecos).toEqual([{ modelo: 'a110', fecha: '2030-01-15', hora: '10:00' }])
  })
})

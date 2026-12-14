import { NextResponse, type NextRequest } from 'next/server'
import { crearReserva, listarHuecos } from '@/lib/almacen-reservas'
import { obtenerModelos } from '@/lib/modelos'
import { fechaDeHoy, validarReserva } from '@/lib/reservas'

// API propia de reservas de prueba. La consume el formulario de la ficha (POST) y se puede usar desde
// fuera con curl. Es un Route Handler y no una Server Action porque es un recurso con URL pública,
// métodos HTTP y códigos de estado propios.

// GET /api/reservas[?modelo=a110-gts] → 200 con los huecos ocupados (sin datos personales)
export async function GET(request: NextRequest) {
  const modelo = request.nextUrl.searchParams.get('modelo') ?? undefined
  return NextResponse.json({ huecos: listarHuecos(modelo) })
}

// POST /api/reservas → 201 creada · 400 cuerpo que no es JSON · 422 datos no válidos · 409 hueco ocupado
export async function POST(request: Request) {
  let cuerpo: unknown
  try {
    cuerpo = await request.json()
  } catch {
    // 400: la petición está mal formada; ni siquiera se puede leer.
    return NextResponse.json({ error: 'El cuerpo de la petición debe ser JSON válido' }, { status: 400 })
  }

  const modelos = (await obtenerModelos()).map((modelo) => modelo.slug)
  const validacion = validarReserva(cuerpo, { hoy: fechaDeHoy(), modelos })
  if (!validacion.ok) {
    // 422: el JSON se entiende, pero los datos incumplen las reglas (fecha pasada, email mal…).
    return NextResponse.json(
      { error: 'Revisa los datos de la reserva', errores: validacion.errores },
      { status: 422 },
    )
  }

  const resultado = crearReserva(validacion.datos)
  if (!resultado.ok) {
    // 409: los datos son válidos, pero chocan con el estado actual (otra reserva en ese hueco).
    return NextResponse.json(
      { error: 'Ese hueco ya está reservado', errores: { hora: 'Ya hay una prueba de este modelo a esa hora. Elige otra.' } },
      { status: 409 },
    )
  }

  // 201: recurso creado. Se devuelve entero a quien lo ha creado (con su nombre y email).
  return NextResponse.json(resultado.reserva, { status: 201 })
}

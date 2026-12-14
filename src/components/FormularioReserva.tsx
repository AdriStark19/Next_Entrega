'use client'
// Cliente porque responde al envío, guarda el estado (enviando, errores, confirmación) y llama con
// fetch al API propio /api/reservas. La ficha que lo contiene sigue siendo de servidor.

import { useState, type FormEvent, type ReactNode } from 'react'
import { horasPrueba, type DatosReserva, type Reserva } from '@/lib/reservas'

type Props = { modelo: string; nombreModelo: string }

type Errores = Partial<Record<keyof DatosReserva, string>>

type Estado =
  | { tipo: 'editando'; errores: Errores; general?: string }
  | { tipo: 'enviando' }
  | { tipo: 'confirmada'; reserva: Reserva }

const formatoFecha = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

export default function FormularioReserva({ modelo, nombreModelo }: Props) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'editando', errores: {} })

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = Object.fromEntries(new FormData(evento.currentTarget))
    setEstado({ tipo: 'enviando' })

    try {
      const respuesta = await fetch('/api/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...datos, modelo }),
      })
      const cuerpo = await respuesta.json()

      if (respuesta.status === 201) {
        setEstado({ tipo: 'confirmada', reserva: cuerpo })
      } else if (respuesta.status === 422 || respuesta.status === 409) {
        // El servidor dice qué campo falla: se pinta debajo de ese campo.
        setEstado({ tipo: 'editando', errores: cuerpo.errores ?? {}, general: cuerpo.error })
      } else {
        setEstado({ tipo: 'editando', errores: {}, general: 'No se ha podido guardar la reserva. Inténtalo de nuevo.' })
      }
    } catch {
      setEstado({ tipo: 'editando', errores: {}, general: 'Sin conexión con el servidor. Inténtalo de nuevo.' })
    }
  }

  if (estado.tipo === 'confirmada') {
    const { reserva } = estado
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <p className="font-marca text-sm tracking-marca uppercase">Reserva confirmada</p>
        <p>
          {reserva.nombre}, te esperamos el {formatoFecha.format(new Date(`${reserva.fecha}T00:00:00Z`))} a las{' '}
          {reserva.hora} para probar el {nombreModelo}. Te escribiremos a {reserva.email}.
        </p>
        <button type="button" onClick={() => setEstado({ tipo: 'editando', errores: {} })} className="boton-cta-rosa">
          Hacer otra reserva
        </button>
      </div>
    )
  }

  const enviando = estado.tipo === 'enviando'
  const errores = estado.tipo === 'editando' ? estado.errores : {}
  const general = estado.tipo === 'editando' ? estado.general : undefined

  return (
    // noValidate: los errores los da el API (una sola fuente de reglas) y se pintan igual en todos
    // los navegadores, en vez de los globos nativos de cada uno.
    <form onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
      <Campo id="fecha" etiqueta="Fecha" error={errores.fecha}>
        <input id="fecha" name="fecha" type="date" required {...propsError('fecha', errores.fecha)} className={claseInput} />
      </Campo>

      <Campo id="hora" etiqueta="Hora" error={errores.hora}>
        <select id="hora" name="hora" required defaultValue="" {...propsError('hora', errores.hora)} className={claseInput}>
          <option value="" disabled>
            Elige una hora
          </option>
          {horasPrueba.map((hora) => (
            <option key={hora} value={hora}>
              {hora}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id="nombre" etiqueta="Nombre" error={errores.nombre}>
        <input id="nombre" name="nombre" autoComplete="name" required {...propsError('nombre', errores.nombre)} className={claseInput} />
      </Campo>

      <Campo id="email" etiqueta="Correo" error={errores.email}>
        <input id="email" name="email" type="email" autoComplete="email" required {...propsError('email', errores.email)} className={claseInput} />
      </Campo>

      <div className="flex flex-col items-start gap-2 sm:col-span-2">
        {general && (
          <p role="alert" className="text-sm font-semibold">
            {general}
          </p>
        )}
        {errores.modelo && (
          <p role="alert" className="text-sm font-semibold">
            {errores.modelo}
          </p>
        )}
        <button type="submit" disabled={enviando} className="boton-cta-rosa disabled:opacity-60">
          {enviando ? 'Enviando…' : 'Reservar prueba'}
        </button>
      </div>
    </form>
  )
}

const claseInput =
  'w-full rounded-pieza border-2 border-acento bg-fondo px-3 py-2 text-texto aria-invalid:border-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento'

function propsError(id: string, error: string | undefined) {
  return error ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-error` } : {}
}

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm">
          {error}
        </p>
      )}
    </div>
  )
}

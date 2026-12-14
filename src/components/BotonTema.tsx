'use client'
// Cliente porque usa APIs del navegador (document, localStorage) y responde a un clic.

import { useSyncExternalStore } from 'react'

// El tema inicial lo pone el script del <head> del layout raíz antes de pintar (preferencia guardada
// o, si no hay, la del sistema). Este botón solo lo lee y lo cambia.
// useSyncExternalStore lee la clase de <html> como fuente de verdad: en el servidor no existe
// document, así que allí se asume «claro» y React corrige el icono al hidratar, sin errores.

function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar)
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observador.disconnect()
}

const leerOscuro = () => document.documentElement.classList.contains('dark')
const enServidor = () => false

export default function BotonTema() {
  const oscuro = useSyncExternalStore(suscribir, leerOscuro, enServidor)

  const cambiarTema = () => {
    const nuevo = !oscuro
    document.documentElement.classList.toggle('dark', nuevo)
    try {
      localStorage.setItem('tema', nuevo ? 'oscuro' : 'claro')
    } catch {
      // Sin localStorage el tema cambia igual, solo que no se recuerda.
    }
  }

  return (
    <button
      type="button"
      onClick={cambiarTema}
      aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      className="boton-contorno grid size-10 shrink-0 place-items-center"
    >
      <svg
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {oscuro ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  )
}

'use client'
// Cliente porque guarda qué foto se ve (useState) y responde a los botones.
// Las fotos le llegan como props desde la página, que es de servidor: solo datos serializables
// (src y alt), ninguna función.

import Image from 'next/image'
import { useState } from 'react'
import type { Modelo } from '@/lib/esquema-modelo'
import LogoAlpine from './LogoAlpine'

type Props = { fotos: Modelo['galeria']; nombre: string }

// Carrusel de la U5 adaptado: next/image en lugar de <img> y sin el barrido inicial.
export default function Galeria({ fotos, nombre }: Props) {
  const [actual, setActual] = useState(0)
  const total = fotos.length

  if (total === 0) {
    return (
      <div className="grid aspect-video place-items-center rounded-pieza bg-superficie text-sobre-superficie/50 shadow-lg shadow-sombra/30">
        <div className="flex flex-col items-center gap-2">
          <LogoAlpine className="w-28" />
          <p className="text-sm">Sin fotos de este modelo todavía</p>
        </div>
      </div>
    )
  }

  const anterior = () => setActual((i) => (i - 1 + total) % total)
  const siguiente = () => setActual((i) => (i + 1) % total)

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={`Fotos del Alpine ${nombre}`}>
      <div className="overflow-hidden rounded-pieza shadow-lg shadow-sombra/30">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${actual * 100}%)` }}
        >
          {fotos.map((foto, i) => (
            <div
              key={foto.src}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}`}
              aria-hidden={i !== actual}
              className="relative aspect-video w-full shrink-0 bg-titulo-tarjeta"
            >
              <Image
                src={foto.src}
                alt={foto.alt}
                fill
                preload={i === 0}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {total > 1 && (
        <div className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <button type="button" onClick={anterior} aria-label="Foto anterior" className="boton-solido">
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {fotos.map((foto, i) => (
              <button
                key={foto.src}
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ir a la foto ${i + 1}`}
                aria-current={i === actual ? 'true' : undefined}
                className="py-2"
              >
                <span
                  className={`block h-1.5 rounded-xs transition-all duration-300 ${
                    i === actual ? 'w-10 bg-superficie' : 'w-6 bg-superficie/35'
                  }`}
                />
              </button>
            ))}
          </div>

          <button type="button" onClick={siguiente} aria-label="Foto siguiente" className="boton-solido">
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}

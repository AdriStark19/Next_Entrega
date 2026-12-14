'use client'
// error.tsx SIEMPRE es un Client Component: es un error boundary de React, que vive en el navegador
// y recibe una función (retry) para volver a intentarlo.

import Link from 'next/link'
import { useEffect } from 'react'

// Está en la raíz de app/ porque así recoge los errores de todo lo que va dentro del layout raíz,
// incluido el layout de /modelos (que también lee los datos): la cabecera y el pie siguen visibles.
export default function ErrorDeCarga({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // En producción Next oculta el mensaje real; el digest permite encontrarlo en los logs del servidor.
    console.error(error)
  }, [error])

  return (
    <section role="alert" className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-4 py-20 md:px-8">
      <p className="font-marca text-5xl tracking-marca text-titulo-tarjeta" aria-hidden="true">
        !
      </p>
      <h1 className="font-marca text-xl tracking-marca uppercase">No se han podido cargar los datos</h1>
      <p>
        Ha fallado la lectura de la gama en el servidor. Puedes volver a intentarlo; si sigue fallando,
        vuelve en unos minutos.
      </p>
      <div className="flex flex-wrap gap-3">
        {/* retry() (Next 16.3+) vuelve a pedir los datos al servidor y repinta; reset() solo repintaría
            lo que ya había, así que un fallo al leer los datos volvería a salir igual. */}
        <button type="button" onClick={() => retry()} className="boton-cta-rosa">
          Reintentar
        </button>
        <Link href="/" className="boton-cta">
          Volver al inicio
        </Link>
      </div>
    </section>
  )
}

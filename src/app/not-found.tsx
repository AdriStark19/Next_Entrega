import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Página no encontrada' }

// 404 general: cualquier URL que no coincide con ninguna ruta de la app.
export default function NoEncontrada() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-4 py-20 md:px-8">
      <p className="font-marca text-5xl tracking-marca text-titulo-tarjeta">404</p>
      <h1 className="font-marca text-xl tracking-marca uppercase">Te has salido de la carretera</h1>
      <p>Esta página no existe. Puede que el enlace esté mal escrito o que la página ya no esté.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="boton-cta">
          Volver al inicio
        </Link>
        <Link href="/modelos" className="boton-cta">
          Ver la gama
        </Link>
      </div>
    </section>
  )
}

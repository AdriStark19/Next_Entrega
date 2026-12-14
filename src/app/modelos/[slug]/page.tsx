import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import FichaTecnica from '@/components/FichaTecnica'
import FormularioReserva from '@/components/FormularioReserva'
import Galeria from '@/components/Galeria'
import { obtenerModelo, obtenerModelos } from '@/lib/modelos'

// Prerenderiza en el build una página estática por cada modelo del JSON. Un slug que no está en la
// lista (/modelos/a120) se genera al pedirlo y acaba en notFound() → 404.
export async function generateStaticParams() {
  const modelos = await obtenerModelos()
  return modelos.map((modelo) => ({ slug: modelo.slug }))
}

// <title> y descripción propios de cada ficha. Recibe los mismos params que la página (con await).
// obtenerModelo usa obtenerModelos, que va con cache(): el JSON se lee una sola vez por petición
// aunque lo pidan el layout, esta función y la página.
export async function generateMetadata({ params }: PageProps<'/modelos/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const modelo = await obtenerModelo(slug)
  // Con notFound() Next pinta not-found.tsx con los metadatos de los layouts padre: un not-found
  // anidado no admite export metadata (solo el raíz), así que el título es el general del sitio.
  if (!modelo) notFound()
  return { title: modelo.nombre, description: `Alpine ${modelo.nombre}: ${modelo.eslogan}.` }
}

export default async function FichaModelo({ params }: PageProps<'/modelos/[slug]'>) {
  // En Next 16 params es una promesa: sin await, slug sería undefined.
  const { slug } = await params
  const modelo = await obtenerModelo(slug)
  if (!modelo) notFound() // corta aquí y pinta ./not-found.tsx con estado 404

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="motion-safe:animate-entrada">
        <p className="text-sm font-semibold tracking-wide uppercase">
          {modelo.propulsion === 'electrico' ? 'Eléctrico' : 'Combustión'} · {modelo.carroceria}
        </p>
        <h1 className="mt-1 font-marca text-3xl tracking-marca uppercase md:text-4xl">
          <span className="sr-only">Alpine </span>
          {modelo.nombre}
        </h1>
        <p className="mt-2 text-lg">{modelo.eslogan}</p>
        <a href="#reservar" className="boton-cta-rosa mt-4">
          Reserva una prueba
        </a>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="flex flex-col gap-6 lg:col-span-3">
          <Galeria fotos={modelo.galeria} nombre={modelo.nombre} />
          <p className="leading-relaxed">{modelo.descripcion}</p>
        </div>

        <div className="lg:col-span-2">
          <FichaTecnica modelo={modelo} />
        </div>
      </div>

      <section id="reservar" aria-labelledby="titulo-reserva" className="tarjeta mt-10 scroll-mt-24 p-4 hover:shadow-md md:p-6">
        <h2 id="titulo-reserva" className="font-marca text-lg tracking-marca uppercase">
          Reserva una prueba del {modelo.nombre}
        </h2>
        <p className="mt-1 mb-5 text-sm text-sobre-superficie/85">
          De lunes a sábado, a partir de mañana. Elige día y hora y te confirmamos al momento.
        </p>
        {/* La ficha es estática (SSG); solo el formulario se hidrata en el navegador. Recibe datos
            serializables: el slug y el nombre del modelo. */}
        <FormularioReserva modelo={modelo.slug} nombreModelo={modelo.nombre} />
      </section>
    </article>
  )
}

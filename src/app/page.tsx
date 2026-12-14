import Link from 'next/link'
import type { CSSProperties } from 'react'
import LogoAlpine from '@/components/LogoAlpine'
import TarjetaModelo from '@/components/TarjetaModelo'
import { obtenerModelos } from '@/lib/modelos'

// Server Component estático: los modelos se leen en el servidor al hacer el build y la portada se
// sirve ya generada. No hay useEffect ni fetch en el navegador.
export default async function Inicio() {
  const modelos = await obtenerModelos()

  return (
    <>
      <section className="bg-superficie text-sobre-superficie">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-14 motion-safe:animate-entrada md:px-8 md:py-20">
          <LogoAlpine className="w-36 md:w-48" />
          <h1 className="max-w-2xl font-marca text-2xl leading-snug tracking-marca uppercase md:text-4xl">
            Toda la gama, una prueba
          </h1>
          <p className="max-w-xl text-sobre-superficie/85 md:text-lg">
            Del A110 de motor central a los nuevos eléctricos: compara sus cifras, mira cada coche de cerca
            y reserva una prueba del que más te tiente.
          </p>
          <Link href="/modelos" className="boton-cta-rosa">
            Comparar la gama
          </Link>
        </div>
      </section>

      <section aria-labelledby="titulo-gama" className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <h2 id="titulo-gama" className="font-marca text-xl tracking-marca uppercase">
          La gama
        </h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {modelos.map((modelo, i) => (
            <li key={modelo.slug} className="motion-safe:animate-entrada" style={{ '--retraso': `${i * 80}ms` } as CSSProperties}>
              <TarjetaModelo modelo={modelo} precargar={i < 3} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

import Link from 'next/link'
import { obtenerModelos } from '@/lib/modelos'

// Portada provisional de la fase 1: solo comprueba que los datos se leen en el servidor.
// En la fase 2 se sustituye por la portada con la gama.
export default async function Inicio() {
  const modelos = await obtenerModelos()

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="font-marca text-3xl tracking-marca uppercase">Alpine</h1>
      <ul className="mt-6 grid gap-3">
        {modelos.map((modelo) => (
          <li key={modelo.slug} className="tarjeta p-4">
            <Link href={`/modelos/${modelo.slug}`} className="font-marca tracking-marca">
              {modelo.nombre}
            </Link>
            <p className="text-sm opacity-85">{modelo.eslogan}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

import Link from 'next/link'
import { obtenerModelos } from '@/lib/modelos'

// Se pinta solo cuando la ficha llama a notFound() (el slug no existe). Es un Server Component
// asíncrono: puede leer la gama para sugerir los modelos que sí existen.
export default async function ModeloNoEncontrado() {
  const modelos = await obtenerModelos()

  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-4 py-16 md:px-8">
      <p className="font-marca text-5xl tracking-marca text-titulo-tarjeta">404</p>
      <h1 className="font-marca text-xl tracking-marca uppercase">Modelo no encontrado</h1>
      <p>Ese modelo no está en la gama. Estos sí:</p>
      <ul className="flex flex-wrap gap-2">
        {modelos.map((modelo) => (
          <li key={modelo.slug}>
            <Link href={`/modelos/${modelo.slug}`} className="boton-cta">
              {modelo.nombre}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/modelos" className="mt-2 underline underline-offset-4">
        Ir a la comparativa
      </Link>
    </section>
  )
}

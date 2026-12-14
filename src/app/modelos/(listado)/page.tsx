import type { Metadata } from 'next'
import Link from 'next/link'
import DatoNoPublicado from '@/components/DatoNoPublicado'
import {
  criteriosOrden,
  etiquetasOrden,
  etiquetasPropulsion,
  filtrarPorPropulsion,
  filtrosPropulsion,
  hrefComparativa,
  leerParametro,
  ordenarModelos,
} from '@/lib/comparativa'
import { formatearCifra, formatearPesoPotencia, formatearSegundos } from '@/lib/formato'
import { obtenerModelos } from '@/lib/modelos'

export const metadata: Metadata = {
  title: 'Comparativa',
  description: 'Compara potencia, aceleración, peso y autonomía de toda la gama Alpine.',
}

// Leer searchParams hace que esta ruta sea dinámica (se genera en cada petición): es lo que queremos,
// porque el orden y el filtro cambian según la URL. Los enlaces de orden y filtro son <Link> normales,
// así que esta página no necesita ni un componente de cliente.
export default async function Comparativa({ searchParams }: PageProps<'/modelos'>) {
  const { orden: ordenParam, tipo: tipoParam } = await searchParams
  const orden = leerParametro(ordenParam, criteriosOrden, 'gama')
  const tipo = leerParametro(tipoParam, filtrosPropulsion, 'todos')

  const modelos = ordenarModelos(filtrarPorPropulsion(await obtenerModelos(), tipo), orden)

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="font-marca text-2xl tracking-marca uppercase">Comparativa</h1>
      <p className="mt-2 max-w-2xl">
        Pulsa en cualquier fila para ver la ficha completa. «—» indica un dato que Alpine no publica.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <Filtros
          titulo="Ordenar"
          opciones={criteriosOrden.map((criterio) => ({
            texto: etiquetasOrden[criterio],
            href: hrefComparativa({ orden: criterio, tipo }),
            activo: criterio === orden,
          }))}
        />
        <Filtros
          titulo="Mostrar"
          opciones={filtrosPropulsion.map((filtro) => ({
            texto: etiquetasPropulsion[filtro],
            href: hrefComparativa({ orden, tipo: filtro }),
            activo: filtro === tipo,
          }))}
        />
      </div>

      <div className="mt-6 overflow-x-auto rounded-pieza border-2 border-acento bg-superficie text-sobre-superficie shadow-md shadow-sombra/30">
        <table className="w-full min-w-3xl text-sm">
          <caption className="sr-only">
            Modelos Alpine: {etiquetasOrden[orden].toLowerCase()}, {etiquetasPropulsion[tipo].toLowerCase()}
          </caption>
          <thead className="border-b border-separador text-left text-xs tracking-wide uppercase">
            <tr>
              <th scope="col" className="p-3">Modelo</th>
              <th scope="col" className="p-3 text-right">Potencia</th>
              <th scope="col" className="p-3 text-right">Par</th>
              <th scope="col" className="p-3 text-right">0-100 km/h</th>
              <th scope="col" className="p-3 text-right">Vel. máx.</th>
              <th scope="col" className="p-3 text-right">Peso</th>
              <th scope="col" className="p-3 text-right">Peso/potencia</th>
              <th scope="col" className="p-3 text-right">Autonomía</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-separador">
            {modelos.map((modelo) => (
              // relative + el enlace con after:inset-0 hacen clicable la fila entera, no solo el nombre.
              <tr key={modelo.slug} className="relative transition-colors hover:bg-acento/15 focus-within:bg-acento/15">
                <th scope="row" className="p-3 text-left">
                  <Link
                    href={`/modelos/${modelo.slug}`}
                    className="font-marca tracking-marca uppercase after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {modelo.nombre}
                  </Link>
                  {modelo.propulsion === 'electrico' && (
                    <span className="ml-2 rounded-pieza bg-acento px-1.5 py-0.5 text-xs font-semibold text-sobre-acento">
                      Eléctrico
                    </span>
                  )}
                </th>
                <Celda valor={formatearCifra(modelo.potenciaCv, 'CV')} />
                <Celda valor={formatearCifra(modelo.parNm, 'Nm')} />
                <Celda valor={formatearSegundos(modelo.aceleracionS)} />
                <Celda valor={formatearCifra(modelo.velocidadMaxKmh, 'km/h')} />
                <Celda valor={formatearCifra(modelo.pesoKg, 'kg')} />
                <Celda
                  valor={modelo.pesoKg === null ? null : formatearPesoPotencia(modelo.pesoKg, modelo.potenciaCv)}
                />
                <Celda
                  valor={modelo.autonomiaKm === null ? null : `hasta ${formatearCifra(modelo.autonomiaKm, 'km')}`}
                  vacio={modelo.propulsion === 'combustion' ? 'No aplica' : undefined}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

type Opcion = { texto: string; href: string; activo: boolean }

function Filtros({ titulo, opciones }: { titulo: string; opciones: Opcion[] }) {
  return (
    <nav aria-label={titulo} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-semibold">{titulo}:</span>
      {opciones.map((opcion) => (
        <Link
          key={opcion.href}
          href={opcion.href}
          aria-current={opcion.activo ? 'true' : undefined}
          scroll={false}
          className={`rounded-pieza border-2 border-superficie px-3 py-1 text-sm font-medium transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento ${
            opcion.activo
              ? 'bg-superficie text-sobre-superficie shadow-md shadow-sombra/40'
              : 'hover:shadow-md hover:shadow-sombra/30'
          }`}
        >
          {opcion.texto}
        </Link>
      ))}
    </nav>
  )
}

/** Celda numérica: «—» si Alpine no publica el dato; «No aplica» (u otro texto) si no tiene sentido. */
function Celda({ valor, vacio }: { valor: string | null; vacio?: string }) {
  return (
    <td className="p-3 text-right whitespace-nowrap tabular-nums">
      {valor ?? (vacio ? <span className="text-sobre-superficie/60">{vacio}</span> : <DatoNoPublicado />)}
    </td>
  )
}

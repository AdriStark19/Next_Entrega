import Image from 'next/image'
import Link from 'next/link'
import type { Modelo } from '@/lib/esquema-modelo'
import { formatearCifra, formatearSegundos } from '@/lib/formato'
import DatoNoPublicado from './DatoNoPublicado'
import LogoAlpine from './LogoAlpine'

type Props = {
  modelo: Modelo
  /** Las primeras tarjetas se ven al cargar: su foto se precarga en vez de esperar al scroll. */
  precargar?: boolean
}

export default function TarjetaModelo({ modelo, precargar = false }: Props) {
  const foto = modelo.galeria[0]
  // El tercer dato depende del tipo: peso en los de combustión, autonomía en los eléctricos.
  const tercerDato =
    modelo.propulsion === 'electrico'
      ? { etiqueta: 'Autonomía', valor: modelo.autonomiaKm === null ? null : `hasta ${formatearCifra(modelo.autonomiaKm, 'km')}` }
      : { etiqueta: 'Peso', valor: formatearCifra(modelo.pesoKg, 'kg') }

  return (
    // El enlace envuelve la tarjeta entera: se puede pulsar en cualquier parte, no solo en el nombre.
    <Link
      href={`/modelos/${modelo.slug}`}
      className="tarjeta group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento"
    >
      <div className="relative aspect-video overflow-hidden bg-titulo-tarjeta">
        {foto ? (
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            preload={precargar}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="grid h-full place-items-center text-sobre-superficie/50">
            <LogoAlpine className="w-24" />
          </div>
        )}
        {modelo.propulsion === 'electrico' && (
          <span className="absolute top-3 left-3 rounded-pieza bg-acento px-2 py-0.5 text-xs font-semibold text-sobre-acento">
            Eléctrico
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-marca text-lg tracking-marca uppercase">{modelo.nombre}</h3>
          <p className="mt-1 text-sm text-sobre-superficie/85">{modelo.eslogan}</p>
        </div>

        <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-separador pt-3 text-center">
          <Dato etiqueta="Potencia" valor={formatearCifra(modelo.potenciaCv, 'CV')} />
          <Dato etiqueta="0-100 km/h" valor={formatearSegundos(modelo.aceleracionS)} />
          <Dato etiqueta={tercerDato.etiqueta} valor={tercerDato.valor} />
        </dl>
      </div>
    </Link>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | null }) {
  return (
    <div>
      <dt className="text-xs text-sobre-superficie/75">{etiqueta}</dt>
      <dd className="font-semibold">{valor ?? <DatoNoPublicado />}</dd>
    </div>
  )
}

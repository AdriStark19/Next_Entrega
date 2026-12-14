import type { Modelo } from '@/lib/esquema-modelo'
import { formatearCifra, formatearPesoPotencia, formatearSegundos } from '@/lib/formato'
import DatoNoPublicado from './DatoNoPublicado'

// Server Component: solo pinta datos, no tiene estado ni eventos.
export default function FichaTecnica({ modelo }: { modelo: Modelo }) {
  const electrico = modelo.propulsion === 'electrico'

  const filas: { etiqueta: string; valor: string | null }[] = [
    { etiqueta: 'Motor', valor: modelo.motor },
    { etiqueta: 'Cambio', valor: modelo.cambio },
    { etiqueta: 'Potencia', valor: formatearCifra(modelo.potenciaCv, 'CV') },
    { etiqueta: 'Par', valor: formatearCifra(modelo.parNm, 'Nm') },
    { etiqueta: '0-100 km/h', valor: formatearSegundos(modelo.aceleracionS) },
    { etiqueta: 'Velocidad máxima', valor: formatearCifra(modelo.velocidadMaxKmh, 'km/h') },
    { etiqueta: 'Peso', valor: formatearCifra(modelo.pesoKg, 'kg') },
    {
      etiqueta: 'Peso / potencia',
      valor: modelo.pesoKg === null ? null : formatearPesoPotencia(modelo.pesoKg, modelo.potenciaCv),
    },
    ...(electrico
      ? [
          { etiqueta: 'Batería', valor: formatearCifra(modelo.bateriaKwh, 'kWh') },
          {
            etiqueta: 'Autonomía',
            valor: modelo.autonomiaKm === null ? null : `hasta ${formatearCifra(modelo.autonomiaKm, 'km')}`,
          },
        ]
      : []),
    { etiqueta: 'Carrocería', valor: `${modelo.carroceria} · ${modelo.plazas} plazas` },
  ]

  return (
    <section aria-labelledby="titulo-ficha" className="tarjeta p-4 hover:shadow-md md:p-6">
      <h2 id="titulo-ficha" className="font-marca text-sm tracking-marca uppercase">
        Ficha técnica
      </h2>

      <dl className="mt-4 divide-y divide-separador">
        {filas.map(({ etiqueta, valor }) => (
          <div key={etiqueta} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2 text-sm">
            <dt className="text-sobre-superficie/75">{etiqueta}</dt>
            <dd className="text-right font-semibold">{valor ?? <DatoNoPublicado />}</dd>
          </div>
        ))}
      </dl>

      {modelo.notas.length > 0 && (
        <div className="mt-4 border-t border-separador pt-3">
          <h3 className="text-xs font-bold tracking-wide uppercase">Notas</h3>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-xs text-sobre-superficie/85">
            {modelo.notas.map((nota) => (
              <li key={nota}>{nota}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

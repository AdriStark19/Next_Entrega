// Esqueleto de la comparativa mientras el servidor la genera.
// Está dentro del grupo (listado) y no en /modelos para no envolver también a [slug]: si lo hiciera,
// la ficha empezaría a enviarse con estado 200 antes de saber si el modelo existe y notFound() ya no
// podría devolver un 404 de verdad.
export default function CargandoComparativa() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-8" aria-busy="true" aria-live="polite">
      <p className="sr-only">Cargando la comparativa…</p>
      <div className="h-8 w-56 animate-pulse rounded-pieza bg-superficie/40" />
      <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded-pieza bg-superficie/30" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-8 w-32 animate-pulse rounded-pieza bg-superficie/30" />
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2 rounded-pieza border-2 border-acento/40 bg-superficie/40 p-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-pieza bg-superficie/40" />
        ))}
      </div>
    </section>
  )
}

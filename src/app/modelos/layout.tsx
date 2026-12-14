import EnlaceActivo from '@/components/EnlaceActivo'
import { obtenerModelos } from '@/lib/modelos'

// Layout anidado de /modelos: el selector se mantiene al pasar de la comparativa a una ficha o de una
// ficha a otra (los layouts no se vuelven a montar al navegar). Es de servidor y lee los modelos;
// solo cada enlace, que necesita saber la ruta actual, es de cliente.
export default async function LayoutModelos({ children }: LayoutProps<'/modelos'>) {
  const modelos = await obtenerModelos()

  return (
    <>
      <nav aria-label="Modelos" className="border-b border-separador bg-superficie/95 text-sobre-superficie">
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 md:px-8">
          <li>
            <EnlaceActivo href="/modelos" exacto>
              Comparativa
            </EnlaceActivo>
          </li>
          {modelos.map((modelo) => (
            <li key={modelo.slug}>
              <EnlaceActivo href={`/modelos/${modelo.slug}`} exacto>
                {modelo.nombre}
              </EnlaceActivo>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </>
  )
}

import Link from 'next/link'
import BotonTema from './BotonTema'
import EnlaceActivo from './EnlaceActivo'
import LogoAlpine from './LogoAlpine'

// Server Component: solo los dos botones de dentro (enlace activo y tema) son de cliente.
export default function Cabecera() {
  return (
    <header className="sticky top-0 z-50 h-nav border-b border-separador bg-superficie text-sobre-superficie">
      <nav
        aria-label="Principal"
        className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 md:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3 rounded-pieza focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-acento"
        >
          <LogoAlpine className="w-16 md:w-20" />
          <span className="hidden font-marca text-xs tracking-marca uppercase sm:inline">Gama y pruebas</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ul className="flex items-center gap-2">
            <li>
              <EnlaceActivo href="/modelos">Gama</EnlaceActivo>
            </li>
          </ul>
          <BotonTema />
        </div>
      </nav>
    </header>
  )
}

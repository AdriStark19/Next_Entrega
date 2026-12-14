import LogoAlpine from './LogoAlpine'

const correo = 'pruebas@alpine-gama.example'

export default function PiePagina() {
  return (
    <footer className="border-t-2 border-acento bg-superficie text-sobre-superficie">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:px-8">
        <div>
          <LogoAlpine className="w-20" />
          <p className="mt-3 max-w-xs text-sm text-sobre-superficie/85">
            Deportivos ligeros de motor central y eléctricos con carácter. Elige el tuyo y resérvalo para
            una prueba.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wide uppercase">Contacto</h2>
          <address className="mt-3 flex flex-col gap-2 text-sm text-sobre-superficie/85 not-italic">
            <span>Calle Ejemplo 110, 28000 Madrid</span>
            <a href="tel:+34900000000" className="hover:text-sobre-superficie">
              +34 900 000 000
            </a>
            <a href={`mailto:${correo}`} className="hover:text-sobre-superficie">
              {correo}
            </a>
            <span>Pruebas de lunes a sábado, 9:00–19:00</span>
          </address>
        </div>
      </div>

      <div className="border-t border-separador">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-sobre-superficie/85 sm:flex-row sm:justify-between md:px-8">
          <p>© 2026 Adrián Lapuente · Proyecto académico U-tad</p>
          <p>
            Página no oficial, sin relación con Alpine ni Renault Group. Cifras de alpinecars.es; fotos de
            Alpine y de medios del motor.
          </p>
        </div>
      </div>
    </footer>
  )
}

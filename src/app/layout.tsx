import type { Metadata } from 'next'
import { Michroma, Saira } from 'next/font/google'
import Cabecera from '@/components/Cabecera'
import PiePagina from '@/components/PiePagina'
import './globals.css'

const michroma = Michroma({ weight: '400', subsets: ['latin'], variable: '--font-michroma' })
const saira = Saira({ subsets: ['latin'], variable: '--font-saira' })

export const metadata: Metadata = {
  title: {
    default: 'Alpine · Gama y pruebas',
    template: '%s · Alpine',
  },
  description:
    'Proyecto académico no oficial: la gama Alpine con ficha de cada modelo y reserva de pruebas.',
}

// Se ejecuta en <head> antes de pintar, igual que en la U5: aplica el tema guardado o, si no hay,
// el del sistema. Así no parpadea el tema claro al cargar en modo oscuro.
const scriptTema = `(function(){try{var t=localStorage.getItem('tema');var o=t?t==='oscuro':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',o)}catch(e){}})()`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // suppressHydrationWarning: el script cambia la clase de <html> antes de que React hidrate.
    <html lang="es" className={`${michroma.variable} ${saira.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Cabecera />
        <main className="flex-1">{children}</main>
        <PiePagina />
      </body>
    </html>
  )
}

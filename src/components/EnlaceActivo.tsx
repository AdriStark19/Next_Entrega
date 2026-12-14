'use client'
// Cliente solo para saber la ruta actual con usePathname (un hook de next/navigation).
// Es una hoja: el resto de la cabecera y del selector de modelos sigue siendo de servidor.

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { estaActivo } from '@/lib/navegacion'

type Props = {
  href: string
  children: ReactNode
  /** true: activo solo en esa página exacta; false: también en sus subpáginas. */
  exacto?: boolean
}

export default function EnlaceActivo({ href, children, exacto = false }: Props) {
  const activo = estaActivo(usePathname(), href, exacto)

  return (
    <Link
      href={href}
      aria-current={activo ? 'page' : undefined}
      className={`block rounded-pieza border-2 px-3 py-1.5 text-sm font-medium tracking-wide whitespace-nowrap transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento ${
        activo
          ? 'border-acento bg-acento text-sobre-acento shadow-md shadow-acento/40'
          : 'border-acento text-sobre-superficie shadow-sm shadow-acento/30 hover:shadow-lg hover:shadow-acento/60'
      }`}
    >
      {children}
    </Link>
  )
}

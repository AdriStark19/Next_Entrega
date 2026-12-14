/**
 * ¿Hay que marcar como activo el enlace `href` estando en `ruta`?
 * - exacto: solo si es la misma página (la comparativa /modelos no se marca dentro de una ficha).
 * - sección: también en sus subpáginas («Gama» sigue marcado en /modelos/a110-gts),
 *   pero no en rutas que solo empiezan igual (/modelos-antiguos no es /modelos).
 */
export function estaActivo(ruta: string, href: string, exacto = false): boolean {
  const limpia = (texto: string) => (texto.length > 1 ? texto.replace(/\/+$/, '') : texto)
  const actual = limpia(ruta)
  const destino = limpia(href)
  if (actual === destino) return true
  return !exacto && actual.startsWith(`${destino}/`)
}

/** «—» visible y una explicación para lectores de pantalla cuando Alpine no publica una cifra. */
export default function DatoNoPublicado() {
  return (
    <span title="Alpine no publica este dato">
      <span aria-hidden="true">—</span>
      <span className="sr-only">Dato no publicado por Alpine</span>
    </span>
  )
}

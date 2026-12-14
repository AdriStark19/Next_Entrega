// Logotipo como máscara (igual que en la U5): toma el color del texto que lo rodea, así se ve bien
// en el tema claro y en el oscuro con un solo archivo PNG.
export default function LogoAlpine({ className = '' }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Alpine"
      className={`block aspect-[1200/573] bg-current mask-contain mask-center mask-no-repeat ${className}`}
      style={{ maskImage: 'url(/alpine-logo.png)' }}
    />
  )
}

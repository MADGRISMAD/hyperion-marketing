import Link from "next/link"
import Shell from "../site/Shell"

// Plantilla de las páginas legales (Faro y el sitio): texto largo y legible.
export default function Legal({ title, updated, children, back = ["/faro", "a Faro"] }) {
  return (
    <Shell>
      <header className="cabeza titulo-largo">
        <h1>{title}</h1>
        <p className="fecha">
          <span>Última actualización: {updated}</span>
          <Link href={back[0]} className="enlace">Volver {back[1]}</Link>
        </p>
      </header>
      <div className="lectura">{children}</div>
    </Shell>
  )
}

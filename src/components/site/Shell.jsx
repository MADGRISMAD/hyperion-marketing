import Link from "next/link"
import Nav, { Logo } from "./Nav"
import { productos } from "../../lib/productos"
import { WHATSAPP } from "../../lib/site"

const servicios = [
  ["/servicios/sistemas-a-medida", "Sistemas a la medida"],
  ["/servicios/desarrollo-web", "Desarrollo web"],
  ["/servicios/marketing-digital", "Marketing digital"],
  ["/servicios/consultoria-it", "Consultoría IT"],
  ["/servicios", "Todos los servicios"],
]
const mas = [
  ["/blog", "Blog"],
  ["/faro", "Cómo funciona Faro"],
  ["/trafico", "Tráfico de nuestros sitios"],
  ["/privacidad", "Aviso de privacidad"],
]

function Footer() {
  return (
    <footer className="pie">
      <div className="pie-cols">
        <div>
          <Logo variant="reverse" />
          <p>Software a la medida, desde Tijuana para todo México.</p>
        </div>
        <div>
          <h2>Contacto</h2>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href="tel:+526645798903">+52 664 579 8903</a>
          <a href="mailto:info@hyperionmkt.com">info@hyperionmkt.com</a>
        </div>
        <div>
          <h2>Servicios</h2>
          {servicios.map(([href, t]) => <Link key={href} href={href}>{t}</Link>)}
        </div>
        <div>
          <h2>Productos</h2>
          {productos.filter((p) => p.live).map((p) => <a key={p.name} href={p.live} target="_blank" rel="noopener noreferrer">{p.name}</a>)}
        </div>
        <div>
          <h2>Más</h2>
          {mas.map(([href, t]) => <Link key={href} href={href}>{t}</Link>)}
        </div>
      </div>
      <p className="pie-letra" aria-hidden="true">hyperion.</p>
      <p className="pie-fin">© {new Date().getFullYear()} Hyperion Software, Tijuana, B.C.</p>
    </footer>
  )
}

// Marco común de todas las páginas
export default function Shell({ children }) {
  return (
    <>
      <Nav />
      <main id="contenido">{children}</main>
      <Footer />
    </>
  )
}

import Link from "next/link"
import Shell from "@/components/site/Shell"

export const metadata = {
  title: "Servicios | Hyperion Software",
  description: "Desarrollo web, sistemas a medida, marketing digital y consultoría IT.",
  alternates: { canonical: "/servicios" },
  openGraph: { url: "/servicios", images: ["/og.png"] },
}

const servicios = [
  { title: "Desarrollo web", description: "Sitios web modernos y responsivos que convierten visitantes en clientes.", href: "/servicios/desarrollo-web" },
  { title: "Sistemas a la medida", description: "Soluciones de software personalizadas para optimizar tus procesos de negocio.", href: "/servicios/sistemas-a-medida" },
  { title: "Marketing digital", description: "Estrategias efectivas para aumentar tu visibilidad online y atraer clientes.", href: "/servicios/marketing-digital" },
  { title: "Consultoría IT", description: "Te ayudamos a decidir qué tecnología conviene a tu negocio antes de invertir.", href: "/servicios/consultoria-it" },
]

export default function Servicios() {
  return (
    <Shell>
      <header className="cabeza">
        <h1>Servicios</h1>
        <p>Sistemas, sitios y soporte para negocios de Tijuana y de todo México, hechos por un solo equipo.</p>
      </header>
      <section className="servicios !pt-0" aria-label="Lista de servicios">
        <ul>
          {servicios.map(({ title, description, href }) => (
            <li key={href}><Link href={href}><h2>{title}</h2><p>{description}</p></Link></li>
          ))}
        </ul>
      </section>
      <section className="cierre">
        <h2>¿Necesitas una solución personalizada?</h2>
        <p>Cuéntanos cómo trabajas hoy y te proponemos un plan con tiempos y costos definidos.</p>
        <Link href="/#contacto" className="bt bt-g">Pedir cotización</Link>
      </section>
    </Shell>
  )
}

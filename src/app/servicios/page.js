import Link from "next/link"
import Image from "next/image"
import almacen from "../../../public/fotos/almacen.webp"
import codigo from "../../../public/fotos/codigo.webp"
import cafe from "../../../public/fotos/cafe.webp"
import pizarron from "../../../public/fotos/pizarron.webp"
import Shell from "@/components/site/Shell"

export const metadata = {
  title: "Servicios | Hyperion Software",
  description: "Desarrollo web, sistemas a medida, marketing digital y consultoría IT.",
  alternates: { canonical: "/servicios" },
  openGraph: { url: "/servicios", images: ["/og.png"] },
}

const servicios = [
  { title: "Desarrollo web", description: "Sitios web modernos y responsivos que convierten visitantes en clientes.", href: "/servicios/desarrollo-web", foto: codigo },
  { title: "Sistemas a la medida", description: "Soluciones de software personalizadas para optimizar tus procesos de negocio.", href: "/servicios/sistemas-a-medida", foto: almacen },
  { title: "Marketing digital", description: "Estrategias efectivas para aumentar tu visibilidad online y atraer clientes.", href: "/servicios/marketing-digital", foto: cafe },
  { title: "Consultoría IT", description: "Te ayudamos a decidir qué tecnología conviene a tu negocio antes de invertir.", href: "/servicios/consultoria-it", foto: pizarron },
]

export default function Servicios() {
  return (
    <Shell>
      <header className="cabeza">
        <h1>Servicios</h1>
        <p>Sistemas, sitios y soporte para negocios de Tijuana y de todo México, hechos por un solo equipo.</p>
      </header>
      <section className="servicios" aria-label="Lista de servicios">
        <ul>
          {servicios.map(({ title, description, href, foto }) => (
            <li key={href}><Link href={href}><h2>{title}</h2><p>{description}</p><Image src={foto} alt="" sizes="(min-width: 900px) 44vw, 34vw" /></Link></li>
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

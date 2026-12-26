import Image from "next/image"
import Link from "next/link"
import Shell from "../components/site/Shell"
import Track from "../components/site/Track"
import ContactForm from "../components/site/ContactForm"
import { productos } from "../lib/productos"
import { ORG_ID, WHATSAPP, wa } from "../lib/site"
import cobro from "../../public/productos/barbella-cobro.jpg"
import tijuana from "../../public/fotos/arco.webp"

// Cada producto con sitio propio, como aplicación de la organización (solo datos que ya muestra la página)
const productsLd = {
  "@context": "https://schema.org",
  "@graph": productos
    .filter((p) => p.live)
    .map((p) => ({
      "@type": "SoftwareApplication",
      name: p.name,
      // las direcciones temporales (*.sslip.io) no se publican como URL del producto
      ...(p.live.includes("sslip.io") ? {} : { url: p.live }),
      description: p.text,
      applicationCategory: { Caresia: "HealthApplication", "Camión TJ": "TravelApplication" }[p.name] || "BusinessApplication",
      operatingSystem: "Web",
      creator: { "@id": ORG_ID },
    })),
}

const pasos = [
  ["Diagnóstico", "Entendemos tu negocio y tus procesos antes de escribir una línea de código."],
  ["Diseño", "Un plan de trabajo con tiempos y costos definidos. Sabes qué recibes y cuándo."],
  ["Desarrollo", "Entregas cortas, con avances que puedes ver y probar desde la primera semana."],
  ["Soporte", "Instalación, capacitación a tu equipo y mejoras continuas. No desaparecemos al entregar."],
]

const servicios = [
  ["Sistemas a la medida", "ERP, CRM, portales, inventarios y paneles de control, diseñados alrededor de tus procesos.", "/servicios/sistemas-a-medida"],
  ["Automatizaciones", "Que tus sistemas hablen entre ellos y hagan solos el trabajo repetitivo: reportes, integraciones y bots.", "#contacto", "automatizar"],
  ["Puntos de venta", "Instalación y personalización para tiendas, restaurantes y comercios, con sistema propio en la nube.", "#contacto"],
  ["Servicio técnico", "Mantenimiento de equipos, redes, instalación y soporte a los sistemas que ya tienes.", "#contacto"],
  ["Desarrollo web", "Sitios rápidos que convierten visitas en clientes.", "/servicios/desarrollo-web"],
  ["Marketing digital", "Estrategia, contenido y campañas.", "/servicios/marketing-digital"],
  ["Consultoría IT", "Te ayudamos a decidir antes de invertir.", "/servicios/consultoria-it"],
]

function Producto({ p }) {
  return (
    <li className="obra">
      <div className="obra-foto">
        <Image src={p.web[0]} alt={p.web[1]} placeholder="blur" sizes="(min-width: 900px) 62vw, 86vw" />
        {p.phone && <Image src={p.phone[0]} alt={p.phone[1]} placeholder="blur" sizes="200px" className="obra-cel" />}
      </div>
      <h3>{p.name}</h3>
      <div className="obra-pie">
        <p>{p.text}</p>
        {p.live ? (
          <a href={p.live} target="_blank" rel="noopener noreferrer" className="bt bt-r">Abrir {p.name}</a>
        ) : (
          <a href={wa(`Hola Hyperion, me gustaría ver una demo de ${p.name}`)} target="_blank" rel="noopener noreferrer" className="bt bt-r bt-l" aria-label={`Pedir una demo de ${p.name} por WhatsApp`}>Pedir una demo</a>
        )}
      </div>
    </li>
  )
}

export default function Home() {
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productsLd) }} />

      {/* La letra: las dos líneas se separan con el scroll y la pantalla de en medio crece hasta llenar la ventana */}
      <Track pin id="inicio" className="portada">
        <div className="portada-fija">
          <h1 className="letra">
            <span className="sr-only">Sistemas </span>
            <span className="l1">A la</span> <span className="l2">medida.</span>
          </h1>
          <div className="portada-dice">
            <p>Construimos el sistema que tu empresa necesita. Antes de contratarnos, entra y usa los que ya hicimos.</p>
            <Link href="#contacto" className="bt bt-g">Pedir cotización</Link>
          </div>
          <div className="portada-foto">
            <Image src={cobro} alt="Barbella, sistema de agenda y caja hecho por Hyperion, en su pantalla de cobro" priority quality={82} sizes="(min-width: 900px) 100vw, 92vw" />
          </div>
        </div>
      </Track>

      <section id="proceso" className="proceso">
        <h2>Tú conoces el proceso. Nosotros lo volvemos sistema.</h2>
        <ol>{pasos.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <Track pin id="productos" className="obras">
        <div className="obras-fija">
          <div className="obras-fila" data-strip="">
            <div className="obras-inicio">
              <h2>Esto ya lo hicimos.</h2>
              <p>Nueve productos propios, diseñados y programados por el mismo equipo que haría el tuyo. Seis están en línea: ábrelos.</p>
            </div>
            <ul>
            {productos.map((p) => <Producto key={p.name} p={p} />)}
            <li className="obras-fin">
              <h3>Falta el tuyo.</h3>
              <Link href="#contacto" className="bt bt-g bt-r">Pedir cotización</Link>
            </li>
            </ul>
          </div>
        </div>
      </Track>

      <section id="servicios" className="servicios">
        <h2>¿Qué te construimos?</h2>
        <ul>
          {servicios.map(([t, d, href, id]) => (
            <li key={t} id={id}><Link href={href}><h3>{t}</h3><p>{d}</p></Link></li>
          ))}
        </ul>
      </section>

      <Track id="estudio" className="estudio">
        <h2 className="letra"><span className="l1">Desde</span> <span className="l2">Tijuana.</span></h2>
        <div className="estudio-foto"><Image src={tijuana} alt="El Arco y el centro de Tijuana vistos desde el aire" placeholder="blur" sizes="(min-width: 900px) 56vw, 92vw" /></div>
        <p>Somos un solo equipo de desarrollo y soporte, desde 2016, para empresas de todo México, en persona o a distancia. Nos llamamos como Hyperion, la secuoya más alta que se conoce: no creció de golpe, sino un anillo a la vez.</p>
      </Track>

      <section id="contacto" className="contacto">
        <div>
          <h2>Cuéntanos qué necesitas.</h2>
          <p>Empezamos con un diagnóstico de tu negocio. Después, un plan con tiempos y costos definidos.</p>
          <p className="directo">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="tel:+526645798903">+52 664 579 8903</a>
            <a href="mailto:info@hyperionmkt.com">info@hyperionmkt.com</a>
          </p>
        </div>
        <ContactForm />
      </section>
    </Shell>
  )
}

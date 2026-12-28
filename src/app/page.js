import Image from "next/image"
import Link from "next/link"
import Shell from "../components/site/Shell"
import Track from "../components/site/Track"
import Portada from "../components/site/Portada"
import Escenas from "../components/site/Escenas"
import ContactForm from "../components/site/ContactForm"
import { productos } from "../lib/productos"
import { ORG_ID, wa } from "../lib/site"
import fundicion from "../../public/fotos/fundicion.webp"
import fundicionRosa from "../../public/fotos/fundicion-rosa.webp"
import tienda from "../../public/fotos/tienda.webp"
import consultorio from "../../public/fotos/consultorio.webp"
import arco from "../../public/fotos/arco.webp"
import barberia from "../../public/fotos/barberia.webp"
import tijuana from "../../public/fotos/tijuana.webp"
import planRosa from "../../public/fotos/plan-rosa.webp"
import secuoyaRosa from "../../public/fotos/secuoya-rosa.webp"
import almacen from "../../public/fotos/almacen.webp"
import archivo from "../../public/fotos/archivo.webp"
import servidores from "../../public/fotos/servidores.webp"
import codigo from "../../public/fotos/codigo.webp"
import cafe from "../../public/fotos/cafe.webp"
import techo from "../../public/fotos/techo.webp"
import mercado from "../../public/fotos/mercado.webp"
import pizarron from "../../public/fotos/pizarron.webp"

// Cada producto con sitio propio, como aplicación de la organización (solo datos que ya muestra la página)
const productsLd = {
  "@context": "https://schema.org",
  "@graph": productos
    .filter((p) => p.live)
    .map((p) => ({
      "@type": "SoftwareApplication",
      name: p.name,
      // las direcciones temporales (*.sslip.io) no se publican como URL del producto
      ...(p.live.includes("sslip.io") || p.live.startsWith("/") ? {} : { url: p.live }),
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
  ["Sistemas a la medida", "ERP, CRM, portales, inventarios y paneles de control, diseñados alrededor de tus procesos.", "/servicios/sistemas-a-medida", almacen],
  ["Automatizaciones", "Que tus sistemas hablen entre ellos y hagan solos el trabajo repetitivo: reportes, integraciones y bots.", "#contacto", archivo, "automatizar"],
  ["Puntos de venta", "Instalación y personalización para tiendas, restaurantes y comercios, con sistema propio en la nube.", "#contacto", tienda],
  ["Servicio técnico", "Mantenimiento de equipos, redes, instalación y soporte a los sistemas que ya tienes.", "#contacto", servidores],
  ["Desarrollo web", "Sitios rápidos que convierten visitas en clientes.", "/servicios/desarrollo-web", codigo],
  ["Marketing digital", "Estrategia, contenido y campañas.", "/servicios/marketing-digital", arco],
  ["Consultoría IT", "Te ayudamos a decidir antes de invertir.", "/servicios/consultoria-it", pizarron],
]

const de = (name) => productos.find((p) => p.name === name)
// Cada proyecto dentro del lugar donde se usa
const vendidos = [
  ["cafeteria", "Cafetería", de("Faro"), cafe],
  ["ciudad", "Ciudad", de("Camión TJ"), tijuana],
  ["techo", "Techos", de("Yemo"), techo],
  ["mercado", "Mercado", de("Vale la vuelta"), mercado],
]
const propios = [
  ["tienda", "Tienda", de("Mitiendita"), tienda],
  ["clinica", "Clínica", de("Caresia"), consultorio],
  ["barberia", "Barbería", de("Barbella"), barberia],
]
const otros = ["Mirestaurante", "BeHive", "Grids", "internships.gg"].map(de)

function Abrir({ p, className }) {
  if (p.live) return <a href={p.live} target="_blank" rel="noopener noreferrer" className={className}>Abrir {p.name}</a>
  const [texto, mensaje] = p.vendido && p.app
    ? ["Quiero una app así", `Hola Hyperion, vi la app ${p.name} y quiero una así`]
    : p.vendido
    ? ["Quiero un sitio así", `Hola Hyperion, vi el sitio de ${p.name} y quiero uno así para mi negocio`]
    : ["Pedir una demo", `Hola Hyperion, me gustaría ver una demo de ${p.name}`]
  return <a href={wa(mensaje)} target="_blank" rel="noopener noreferrer" className={className} aria-label={`${texto}: ${p.name}, por WhatsApp`}>{texto}</a>
}

function Obras({ id, titulo, texto, escenas }) {
  return (
    <section id={id} className="obras">
      <div className="obras-inicio">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
      <Escenas label={titulo} index={escenas.map(([id, label]) => [id, label])}>
        {escenas.map(([id, , p, foto]) => (
          <article key={id} id={id} className="escena">
            <div className="escena-fija">
              <Image src={foto} alt="" fill sizes="100vw" quality={72} className="escena-foto" />
              <h3>{p.name}</h3>
              <div className="escena-dice"><p>{p.text}</p><Abrir p={p} className="bt bt-g bt-r" /></div>
              <div className={p.phone ? "escena-pantalla" : "escena-pantalla sin-cel"}>
                <Image src={p.web[0]} alt={p.web[1]} sizes="(min-width: 900px) 56vw, 90vw" />
                {p.phone && <Image src={p.phone[0]} alt={p.phone[1]} sizes="240px" className="cel" />}
              </div>
            </div>
          </article>
        ))}
      </Escenas>
    </section>
  )
}

export default function Home() {
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productsLd) }} />

      <Portada id="inicio" className="portada sobre-foto">
        <Image src={fundicionRosa} alt="" fill priority quality={80} sizes="100vw" />
        <div className="ventana"><Image src={fundicion} alt="" fill quality={80} sizes="100vw" /></div>
        <h1>Tu empresa <br />ya no cabe <br />en Excel.</h1>
        <div className="portada-dice">
          <p>Hacemos sistemas a la medida para empresas que crecieron: inventario, ventas, citas, reportes. Todo en un solo lugar y con tus reglas.</p>
          <div className="acciones">
            <Link href="#contacto" className="bt bt-g bt-r">Pedir cotización</Link>
            <Link href="#productos" className="bt bt-g bt-r bt-l">Ver lo que hemos hecho</Link>
          </div>
        </div>
      </Portada>

      <Obras id="productos" escenas={vendidos} titulo="Hechos para clientes." texto="Cuatro proyectos vendidos: un blog que se escribe con IA, una app de transporte, el sitio web de un negocio de Tijuana y una app para gastar menos en el mandado." />
      <Obras id="propios" escenas={propios} titulo="Productos propios." texto="Siete sistemas que diseñamos, programamos y mantenemos nosotros. Cuatro están en línea: entra y úsalos." />

      <section className="otros" aria-label="Más productos propios">
        {otros.map((p) => (
          <article key={p.name}>
            <div className="otros-pantalla">
              <Image src={p.web[0]} alt={p.web[1]} placeholder="blur" sizes="(min-width: 900px) 58vw, 92vw" />
              {p.phone && <Image src={p.phone[0]} alt={p.phone[1]} sizes="180px" className="cel" />}
            </div>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <Abrir p={p} className="enlace" />
          </article>
        ))}
      </section>

      <section id="servicios" className="servicios">
        <h2>¿Qué te construimos?</h2>
        <ul>
          {servicios.map(([t, d, href, foto, id]) => (
            <li key={t} id={id}><Link href={href}><h3>{t}</h3><p>{d}</p><Image src={foto} alt="" sizes="(min-width: 900px) 44vw, 34vw" /></Link></li>
          ))}
        </ul>
      </section>

      <section id="proceso" className="proceso">
        <div className="proceso-foto"><Image src={planRosa} alt="Pizarrón con el plan de un proyecto por semanas: diseño, desarrollo y entregas" fill sizes="(min-width: 900px) 50vw, 100vw" /></div>
        <div>
          <h2>Tú conoces el proceso. Nosotros lo volvemos sistema.</h2>
          <ol>{pasos.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>

      <Track id="estudio" className="estudio">
        <Image src={secuoyaRosa} alt="Troncos de secuoyas gigantes" fill sizes="100vw" quality={72} />
        <h2>Desde 2016, <br />desde Tijuana.</h2>
        <p>Somos un solo equipo de desarrollo y soporte para empresas de todo México, en persona o a distancia. Nos llamamos como Hyperion, la secuoya más alta que se conoce: no creció de golpe, sino un anillo a la vez.</p>
      </Track>

      <section id="contacto" aria-label="Pedir cotización"><ContactForm /></section>
    </Shell>
  )
}

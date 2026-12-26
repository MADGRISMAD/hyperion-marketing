import Link from "next/link"
import Image from "next/image"
import almacen from "../../../public/fotos/almacen-rosa.webp"
import codigo from "../../../public/fotos/codigo-rosa.webp"
import cafe from "../../../public/fotos/cafe-rosa.webp"
import pizarron from "../../../public/fotos/pizarron-rosa.webp"
import Shell from "./Shell"
import { SITE, ORG_ID } from "../../lib/site"

const fotos = {
  "/servicios/sistemas-a-medida": almacen,
  "/servicios/desarrollo-web": codigo,
  "/servicios/marketing-digital": cafe,
  "/servicios/consultoria-it": pizarron,
}

// Plantilla compartida de las páginas /servicios/*: mismo marco y letra que la portada.
export default function ServicePage({ title, intro, heading, text, items, extras, ctaTitle, ctaText, ctaLabel, path, related }) {
  const ld = path && {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: title, description: intro, url: `${SITE}${path}`, provider: { "@id": ORG_ID }, areaServed: { "@type": "Country", name: "México" } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: "Servicios", item: `${SITE}/servicios` },
          { "@type": "ListItem", position: 3, name: title, item: `${SITE}${path}` },
        ],
      },
    ],
  }
  return (
    <Shell>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      <header className="cabeza cabeza-foto sobre-foto">
        <Image src={fotos[path]} alt="" fill priority sizes="100vw" />
        <h1>{title}</h1>
        <p>{intro}</p>
        <Link href="/#contacto" className="bt bt-g bt-r">{ctaLabel}</Link>
      </header>
      <section className="detalle">
        <div>
          <h2>{heading}</h2>
          <p>{text}</p>
          {related && (
            <p>
              Lee también: <Link href={related.href} className="enlace">{related.label}</Link>
            </p>
          )}
        </div>
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="apoyo">
        {extras.map((e) => <div key={e.title}><h2>{e.title}</h2><p>{e.text}</p></div>)}
      </section>
      <section className="cierre">
        <h2>{ctaTitle}</h2>
        <p>{ctaText}</p>
        <Link href="/#contacto" className="bt bt-g">{ctaLabel}</Link>
      </section>
    </Shell>
  )
}

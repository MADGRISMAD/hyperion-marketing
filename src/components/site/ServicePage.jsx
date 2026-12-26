import Link from "next/link"
import Shell from "./Shell"
import { SITE, ORG_ID } from "../../lib/site"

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
      <header className="cabeza">
        <h1>{title}</h1>
        <p>{intro}</p>
        <Link href="/#contacto" className="bt bt-g">{ctaLabel}</Link>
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

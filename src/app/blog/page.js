import Link from "next/link"
import Shell from "../../components/site/Shell"
import { getPosts } from "../../lib/faro"
import { SITE, ORG_ID } from "../../lib/site"

export const metadata = {
  title: "Blog | Hyperion Software",
  description: "Ideas sobre sistemas a la medida, puntos de venta y automatización para negocios.",
  alternates: { canonical: "/blog" },
  openGraph: { url: "/blog", images: ["/og.png"] },
}

export default async function Blog() {
  const { site, posts } = await getPosts()
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE}/blog#blog`,
        url: `${SITE}/blog`,
        name: "Blog de Hyperion Software",
        inLanguage: "es-MX",
        publisher: { "@id": ORG_ID },
        blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE}${p.path}`, datePublished: p.published_at })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        ],
      },
    ],
  }
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {site && <meta name="faro-site" content={site.id} />}
      <header className="cabeza">
        <h1>Blog</h1>
        <p>Ideas sobre sistemas a la medida, puntos de venta y automatización para tu negocio.</p>
      </header>
      <ul className="notas">
        {posts.map((p) => (
          <li key={p.id}>
            <Link href={p.path}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image && <img src={p.image.url} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" />}
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <time dateTime={p.published_at}>{new Date(p.published_at).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}</time>
            </Link>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="px-(--m) pb-24">Pronto habrá artículos.</p>}
    </Shell>
  )
}

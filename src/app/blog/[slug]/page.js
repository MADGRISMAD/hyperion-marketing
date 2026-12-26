import Link from "next/link"
import { notFound, permanentRedirect } from "next/navigation"
import Shell from "../../../components/site/Shell"
import { getPost } from "../../../lib/faro"
import { SITE, ORG_ID } from "../../../lib/site"

export async function generateMetadata({ params }) {
  const post = await getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.seo.title,
    description: post.seo.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { url: `/blog/${post.slug}`, type: "article", title: post.title, description: post.seo.description, images: post.image ? [post.image.url] : [] },
    other: { "faro-site": post.site_id }, // Faro lo usa para marcar este sitio como conectado
  }
}

export default async function Post({ params }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  // Faro responde también a direcciones anteriores del artículo (p. ej. cuando se quitaron los acentos): se lleva a la actual
  if (post.slug !== slug) permanentRedirect(`/blog/${post.slug}`)
  const url = `${SITE}/blog/${post.slug}`
  const jsonld = [
    ...post.jsonld
      .filter((d) => d["@type"] !== "Organization" && d["@type"] !== "BreadcrumbList") // las migas las arma esta página
      .map((d) => (d["@type"] === "BlogPosting" ? { ...d, "@id": `${url}#article`, inLanguage: "es-MX", publisher: { "@id": ORG_ID }, author: { "@id": ORG_ID } } : d)),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ]
  return (
    <Shell>
      {jsonld.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }} />
      ))}
      <article>
        <header className="cabeza titulo-largo">
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <p className="fecha">
            <time dateTime={post.published_at}>{new Date(post.published_at).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}</time>
            <Link href="/blog" className="enlace">Ver todo el blog</Link>
          </p>
        </header>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {post.image && <img src={post.image.url} alt={post.image.alt} width={post.image.width} height={post.image.height} className="nota-foto" />}
        {/* post.html viene escapado desde Faro; el estilo del cuerpo está en .lectura */}
        <div className="lectura" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <section className="cierre">
        <h2>¿Lo hacemos en tu empresa?</h2>
        <p>Cuéntanos cómo trabajas hoy y te proponemos un plan con tiempos y costos definidos.</p>
        <Link href="/#contacto" className="bt bt-g">Pedir cotización</Link>
      </section>
    </Shell>
  )
}

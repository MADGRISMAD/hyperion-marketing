import Link from "next/link"
import Shell from "../../components/site/Shell"

export const metadata = {
  title: "Faro by Hyperion | Tu blog escrito solo",
  description: "Faro lee tu sitio, entiende tu negocio y escribe y publica artículos con imagen para tu blog, con datos reales de Google Search Console.",
  alternates: { canonical: "/faro" },
  openGraph: { url: "/faro", images: ["/og.png"] },
}

const pasos = [
  ["Pegas la dirección de tu sitio", "Con o sin https, con o sin www. Sin formularios."],
  ["La IA entiende tu negocio", "Deduce qué haces, a quién le vendes, tu tono y los temas que te conviene cubrir. Tú lo revisas en un asistente de pocos pasos."],
  ["Escribe y publica a un ritmo prudente", "Un artículo con su imagen de portada, a la frecuencia que tú elijas: uno, dos o tres por semana. En sectores sensibles queda en borrador para tu revisión."],
  ["Lo ves en tu sitio, con tu diseño", "Por una API de lectura, por tu propio dominio o en un blog alojado. Y con Google Search Console conectado, ves tus datos reales."],
]

export default function Faro() {
  return (
    <Shell>
      <header className="cabeza">
        <h1>Faro</h1>
        <p>Tu blog, escrito solo. Pegas la dirección de tu sitio y la inteligencia artificial investiga tu negocio, elige los temas y escribe y publica artículos con imagen. Tú conservas el control y el diseño.</p>
        <div className="flex flex-wrap gap-3">
          <a href="https://faro.hyperionmkt.com/dashboard" className="bt bt-g">Entrar a Faro</a>
          <Link href="/blog" className="bt bt-g bt-l">Ver un blog escrito con Faro</Link>
        </div>
      </header>
      <section className="proceso">
        <h2>Así trabaja.</h2>
        <ol>{pasos.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>
      <section className="apoyo">
        <h2>Tus datos, con cuidado</h2>
        <div>
          <p>Si conectas Google Search Console, Faro solo lee las métricas de tu sitio (permiso de solo lectura) para mostrártelas y priorizar temas. No las vende ni las comparte, y puedes desconectarlo cuando quieras. Lee nuestra <Link href="/faro/privacidad" className="underline">política de privacidad</Link> y las <Link href="/faro/terminos" className="underline">condiciones del servicio</Link>.</p>
        </div>
      </section>
    </Shell>
  )
}

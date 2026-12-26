import Link from "next/link"
import { TrendingDown, TrendingUp } from "lucide-react"
import Shell from "../../components/site/Shell"
import { SITES, change, getTraffic } from "../../lib/traffic.mjs"

// Los números se leen de Umami y se guardan 10 minutos: la página se sirve rápido aunque haya mucha gente.
export const revalidate = 600

export const metadata = {
  title: "Tráfico de nuestros sitios | Hyperion Software",
  description: "Visitas de la última semana de Mitiendita, Mirestaurante, Caresia, BeHive, Grids, Camión TJ y Hyperion. Datos públicos, sin cookies.",
  alternates: { canonical: "/trafico" },
  openGraph: { url: "/trafico", images: ["/og.png"] },
}

const fmt = new Intl.NumberFormat("es-MX")
const dayLabel = (date) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("es-MX", { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", "")
const weekday = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("es-MX", { weekday: "narrow", timeZone: "UTC" })

function Delta({ now, before }) {
  const pct = change(now, before)
  if (pct === null) return <span className="text-sm text-soft">sin datos de 7 días antes</span>
  const up = pct >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold ${up ? "text-emerald-700" : "text-pink-text"}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {up ? "+" : ""}
      {pct}% vs. 7 días antes
    </span>
  )
}

function Bars({ days, name }) {
  const max = Math.max(1, ...days.map((d) => d.visitors))
  const resumen = days.map((d) => `${dayLabel(d.date)}: ${d.visitors}`).join(", ")
  return (
    <div role="img" aria-label={`Visitantes por día de ${name}. ${resumen}`}>
      <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
        {days.map((d) => (
          <div key={d.date} className="flex h-full flex-1 items-end" title={`${dayLabel(d.date)}: ${fmt.format(d.visitors)} visitantes`}>
            <div
              className="w-full"
              style={{ height: `${d.visitors ? Math.max(6, (d.visitors / max) * 100) : 3}%`, background: "#ff3d7f", opacity: d.visitors ? 1 : 0.2 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-sm text-soft uppercase" aria-hidden="true">
        {days.map((d) => (
          <span key={d.date} className="flex-1 text-center">
            {weekday(d.date)}
          </span>
        ))}
      </div>
    </div>
  )
}

function Card({ site, data }) {
  return (
    <article className="border-t-2 border-ink pt-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-3xl">{site.name}</h2>
          {site.beta && <span className="text-sm text-soft">Beta</span>}
        </div>
        <a href={site.href} target="_blank" rel="noopener noreferrer" className="enlace text-base">Visitar</a>
      </header>

      {data.error ? (
        <p className="mt-8 text-soft">No pudimos leer las visitas en este momento. Vuelve a intentar en unos minutos.</p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-4xl font-extrabold tracking-[-0.04em]">{fmt.format(data.visitors)}</p>
              <p className="text-base text-soft">visitantes</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold tracking-[-0.04em]">{fmt.format(data.pageviews)}</p>
              <p className="text-base text-soft">páginas vistas</p>
            </div>
          </div>
          <div className="mt-2">
            <Delta now={data.visitors} before={data.prevVisitors} />
          </div>
          <div className="mt-6">
            <Bars days={data.days} name={site.name} />
          </div>
        </>
      )}
    </article>
  )
}

export default async function Trafico() {
  const results = await Promise.all(SITES.map((site) => getTraffic(site)))
  const ok = results.filter((r) => !r.error)
  const total = ok.reduce((sum, r) => sum + r.visitors, 0)
  const days = ok[0]?.days
  const rango = days ? `${dayLabel(days[0].date)} al ${dayLabel(days[days.length - 1].date)}` : ""
  // Recién instalado el contador no hay nada que enseñar: mejor decirlo que publicar puros ceros.
  const sinDatos = ok.length > 0 && ok.every((r) => r.pageviews === 0 && r.prevVisitors === 0)

  return (
    <Shell>

      <header className="cabeza titulo-largo">
        <h1>Tráfico de nuestros sitios</h1>
        <p>Así de visitados son los productos que construimos y operamos. Mostramos los números tal cual, cada semana, para que puedas ver que lo que hacemos funciona.</p>
      </header>
      <div className="px-(--m) pb-24">
        {sinDatos && (
          <p className="max-w-2xl">
            Estamos empezando a medir. Los primeros números aparecen en cuanto entren las primeras visitas; vuelve en un rato.
          </p>
        )}

        {ok.length > 0 && !sinDatos && (
          <p className="flex flex-wrap items-baseline gap-x-4">
            <span className="text-7xl font-extrabold tracking-[-0.05em]">{fmt.format(total)}</span>
            <span className="text-lg">
              visitantes en total, del {rango} <span className="text-soft">(suma de los sitios)</span>
            </span>
          </p>
        )}

        {!sinDatos && (
          <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {SITES.map((site, i) => (
              <Card key={site.name} site={site} data={results[i]} />
            ))}
          </div>
        )}

        <p className="mt-10 max-w-3xl text-base text-soft">
          {!sinDatos && <>Últimos 7 días, del {rango} (hoy incluido, hasta este momento), con horario de Tijuana, actualizado cada 10 minutos. El cambio se compara con los 7 días anteriores, cortados a la misma hora. </>}Contamos visitas con Umami, un contador sin cookies que no guarda
          datos personales ni identifica a nadie. Un visitante es una persona distinta en ese sitio; si visita varios, cuenta una vez en cada uno.
        </p>
      </div>
    </Shell>
  )
}

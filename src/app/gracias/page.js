import Link from "next/link"
import Shell from "../../components/site/Shell"

export const metadata = {
  title: "¡Gracias! | Hyperion Software",
  alternates: { canonical: "/gracias" },
  openGraph: { url: "/gracias", images: ["/og.png"] },
  robots: { index: false },
}

export default function Gracias() {
  return (
    <Shell>
      <header className="cabeza">
        <h1>Recibido.</h1>
        <p>Gracias por escribirnos. Revisaremos lo que necesitas y te contactaremos muy pronto.</p>
        <Link href="/#productos" className="bt bt-g">Ver lo que hemos construido</Link>
      </header>
    </Shell>
  )
}

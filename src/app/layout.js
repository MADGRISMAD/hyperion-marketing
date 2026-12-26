import React from "react"
import Script from "next/script"
import localFont from "next/font/local"
import "../app/globals.css"
import { Analytics } from "@vercel/analytics/react"
import { UMAMI_URL } from "../lib/traffic.mjs"
import { SITE, ORG_ID } from "../lib/site"

// Rethink Sans (variable, juego latino): una sola familia para todo el sitio. Va dentro del proyecto para no depender de Google.
const rethink = localFont({ src: "./fonts/rethink-sans-latin.woff2", weight: "400 800", variable: "--font-rethink", display: "swap" })

export const metadata = {
  metadataBase: new URL("https://www.hyperionmkt.com"),
  title: "Hyperion Software | Sistemas a la medida y puntos de venta en Tijuana",
  description:
    "Estudio de software en Tijuana desde 2016: sistemas a la medida, puntos de venta, automatizaciones y servicio técnico para negocios de todo México.",
  alternates: { canonical: "/" },
  // Verificación de propiedad en Google Search Console (necesaria para publicar Faro con Google)
  verification: { google: "0cHVa4OdvzTtasKE6twq695QpSrM7D0UjVdBfsprBrs" },
  openGraph: {
    title: "Hyperion Software | Sistemas a la medida y puntos de venta en Tijuana",
    description:
      "Estudio de software en Tijuana desde 2016: sistemas a la medida, puntos de venta, automatizaciones y servicio técnico.",
    url: "https://www.hyperionmkt.com",
    siteName: "Hyperion Software",
    locale: "es_MX",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Hyperion Software" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
}

export const viewport = {
  themeColor: "#ffffff",
}

// Grafo de la marca: las demás páginas (productos, blog) enlazan a la organización por su @id
const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Hyperion Software",
      url: SITE,
      logo: `${SITE}/brand/hyperion-logo.png`,
      foundingDate: "2016",
      description: "Estudio de software en Tijuana: sistemas a la medida, puntos de venta, automatizaciones y servicio técnico.",
      address: { "@type": "PostalAddress", addressLocality: "Tijuana", addressRegion: "Baja California", addressCountry: "MX" },
      areaServed: { "@type": "Country", name: "México" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+526645798903",
        email: "info@hyperionmkt.com",
        contactType: "customer service",
        areaServed: "MX",
        availableLanguage: ["Spanish"],
      },
    },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Hyperion Software", inLanguage: "es-MX", publisher: { "@id": ORG_ID } },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={rethink.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
        {children}

        {/* Google Analytics */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-LZKWCDZ9L1" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-LZKWCDZ9L1');
          `}
        </Script>
        {/* Umami: visitas sin cookies; alimenta la página pública /trafico. Sin parámetros de la URL (pueden traer datos). */}
        <Script src={`${UMAMI_URL}/script.js`} data-website-id="2df43349-9f98-473d-936a-7b70b6005039" data-domains="hyperionmkt.com,www.hyperionmkt.com" data-exclude-search="true" strategy="afterInteractive" />
        <Analytics />
      </body>
    </html>
  )
}

import ServicePage from "@/components/site/ServicePage"

export const metadata = {
  title: "Marketing digital | Hyperion Software",
  description: "Estrategia, contenido y campañas para que tu negocio se vea.",
  alternates: { canonical: "/servicios/marketing-digital" },
  openGraph: { url: "/servicios/marketing-digital", images: ["/og.png"] },
}

export default function MarketingDigital() {
  return (
    <ServicePage
      path="/servicios/marketing-digital"
      title="Marketing digital"
      intro="Campañas, contenido y redes para que más clientes encuentren tu negocio, con métricas que puedes revisar."
      heading="Estrategias digitales"
      text="Desarrollamos campañas de marketing digital personalizadas que conectan con tu audiencia y generan conversiones."
      items={[
        "Publicidad en redes sociales",
        "Email marketing personalizado",
        "Optimización de conversiones",
        "Análisis de datos y métricas",
        "Gestión de reputación online",
        "Campañas de remarketing",
      ]}
      extras={[
        { title: "Audiencia objetivo", text: "Identificamos y segmentamos tu audiencia ideal para maximizar el impacto de tus campañas." },
        { title: "Análisis de resultados", text: "Monitoreamos y optimizamos continuamente tus campañas y ajustamos lo que no funciona." },
      ]}
      ctaTitle="¿Listo para hacer crecer tu marca?"
      ctaText="Contáctanos para desarrollar una estrategia de marketing digital que genere resultados."
      ctaLabel="Solicitar cotización"
    />
  )
}

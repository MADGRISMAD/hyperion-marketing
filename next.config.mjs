/** @type {import('next').NextConfig} */
const nextConfig = {
  // Muestra del sitio de Yemo: estático en public/yemo, compilado desde su repo con base /yemo.
  async rewrites() {
    return [
      { source: "/yemo", destination: "/yemo/index.html" },
      // Portafolio de Manuel Sabino: estático, generado con publicar.mjs desde su carpeta.
      { source: "/portafolio", destination: "/portafolio/index.html" },
      { source: "/portafolio/en", destination: "/portafolio/en/index.html" },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/yemo/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // Las demostraciones se abren desde el portafolio; en buscadores solo va la portada.
      { source: "/portafolio/:demo/index.html", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ]
  },
}

export default nextConfig

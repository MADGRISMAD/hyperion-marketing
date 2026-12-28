/** @type {import('next').NextConfig} */
const nextConfig = {
  // Muestra del sitio de Yemo: estático en public/yemo, compilado desde su repo con base /yemo.
  async rewrites() {
    return [{ source: "/yemo", destination: "/yemo/index.html" }]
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
    ]
  },
}

export default nextConfig

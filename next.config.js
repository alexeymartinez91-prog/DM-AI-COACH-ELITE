/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === "export";
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // Exportación estática para GitHub Pages (npm run build:pages).
  // En modo normal (Vercel/servidor) no se aplica y /api/ai sigue activo.
  ...(isExport
    ? {
        output: "export",
        basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
        trailingSlash: true,
      }
    : {}),
};
module.exports = nextConfig;

import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  turbopack: { root: path.join(__dirname, "../..") },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "frontend-ucaldas-yanethm.fly.dev",
        pathname: "/imagenes/nexo/**",
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import "./globals.css";
import { Cabecera } from "../components/Cabecera";
import headerStyles from "../components/Cabecera.module.css";
import styles from "../components/Pagina.module.css";
import { Proveedores } from "../components/Proveedores";
import { DM_Sans, Space_Grotesk } from "next/font/google";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--fuente-dm-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--fuente-space-grotesk",
});

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Proveedores>
          <Suspense fallback={<header className={headerStyles.cabecera}><span className={headerStyles.marca}>NEXO</span></header>}>
            <Cabecera />
          </Suspense>
          {children}
        </Proveedores>
        <footer className={styles.pieApp}>
          <strong>NEXO</strong>
          <span>Referencia visual del Reto 4 · Personajes originales</span>
          <a href="https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/" target="_blank" rel="noreferrer">
            Explorar API ↗
          </a>
        </footer>
      </body>
    </html>
  );
}

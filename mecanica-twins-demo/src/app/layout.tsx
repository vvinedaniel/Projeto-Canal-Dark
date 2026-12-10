import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { negocio } from "@/config/negocio";
import "./globals.css";

/** Títulos: Archivo no eixo de largura mais estreito (62) e peso 900, uma grotesca condensada e pesada. */
const titulo = Archivo({
  variable: "--font-titulo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

/** Texto: IBM Plex Sans, neutra e técnica. */
const texto = IBM_Plex_Sans({
  variable: "--font-texto",
  subsets: ["latin"],
  display: "swap",
});

/** Etiquetas técnicas curtas (números das etapas, legendas). */
const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["500"],
  subsets: ["latin"],
  display: "swap",
});

const { bairro } = negocio.contato.endereco;
const descricao = `${negocio.nome}: oficina mecânica na ${bairro}, em ${negocio.cidade}-${negocio.uf}. Nota ${negocio.google.nota.toLocaleString("pt-BR")} no Google. Chame no WhatsApp.`;

export const metadata: Metadata = {
  title: `Mecânica Twins · Oficina mecânica na ${bairro}, ${negocio.cidade}`,
  description: descricao,
  // Demo comercial: nada de indexação (o cabeçalho X-Robots-Tag e o robots.txt reforçam).
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true, "max-snippet": 0 },
  },
  openGraph: {
    title: "Mecânica Twins · Conferido em dobro",
    description: descricao,
    locale: "pt_BR",
    type: "website",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0B0F14",
  colorScheme: "dark",
  // a barra fixa de WhatsApp respeita a área segura do iPhone
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca o documento antes da primeira pintura: só com JS os pares começam escondidos para entrar na rolagem. */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.classList.contains('pronto'))d.classList.remove('js')},5000)" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

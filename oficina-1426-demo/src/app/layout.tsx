import type { Metadata, Viewport } from "next";
import { Black_Ops_One, Fira_Sans } from "next/font/google";
import { negocio } from "@/config/negocio";
import "./globals.css";

const estencil = Black_Ops_One({
  variable: "--font-estencil",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const texto = Fira_Sans({
  variable: "--font-texto",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const bairro = negocio.contato.endereco?.bairro;
const descricao = `${negocio.nome}, oficina mecânica${bairro ? ` no ${bairro}` : ""}, em ${negocio.cidade}-${negocio.uf}. A gente explica o que precisa antes de mexer no seu carro. Chame no WhatsApp.`;

export const metadata: Metadata = {
  title: `${negocio.nome} · Oficina mecânica${bairro ? ` no ${bairro}` : ""}, ${negocio.cidade}`,
  description: descricao,
  // Demo comercial: nada de indexação (o cabeçalho X-Robots-Tag e o robots.txt reforçam).
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true, "max-snippet": 0 },
  },
  openGraph: {
    title: `${negocio.nome} · A oficina que explica`,
    description: descricao,
    locale: "pt_BR",
    type: "website",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#081011",
  colorScheme: "dark",
  // a barra fixa de WhatsApp respeita a área segura do iPhone (env(safe-area-inset-bottom))
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${estencil.variable} ${texto.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca o documento antes da primeira pintura: só com JS os blocos começam escondidos para entrar na rolagem. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

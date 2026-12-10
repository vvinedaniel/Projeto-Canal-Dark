import type { Metadata, Viewport } from "next";
import { Newsreader, Open_Sans } from "next/font/google";
import { negocio } from "@/config/negocio";
import "./globals.css";

/* Títulos: serifa editorial. Texto: Open Sans, a mesma família do logo.
   A assinatura e o carimbo são desenhos vetoriais (src/content/tracos.ts): não carregam fonte. */
const serifa = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--fonte-serifa",
  display: "swap",
});

const sans = Open_Sans({
  subsets: ["latin"],
  variable: "--fonte-sans",
  display: "swap",
});

const titulo = `${negocio.nome} | Oficina mecânica no Boqueirão, Curitiba`;
const descricao =
  "Mecânica geral no Boqueirão, em Curitiba: revisão, freios, suspensão, embreagem, motor e arrefecimento. Nota 4,9 no Google. Chame no WhatsApp.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  applicationName: negocio.nome,
  // Site demonstrativo: fora dos buscadores (o mesmo vale no cabeçalho X-Robots-Tag e no robots.txt).
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true, "max-snippet": 0 },
  },
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    title: titulo,
    description: descricao,
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  colorScheme: "light",
  viewportFit: "cover",
};

/* Marca a página como "com JavaScript" antes da primeira pintura: os estados escondidos
   das animações de rolagem só existem com essa classe, então sem JS tudo aparece pronto. */
const marcaJs = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${serifa.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: marcaJs }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

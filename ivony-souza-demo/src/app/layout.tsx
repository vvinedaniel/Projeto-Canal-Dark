import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { negocio } from "@/config/negocio";
import "./globals.css";

/* Títulos: Fraunces, serifa de contraste suave, com o eixo SOFT para arredondar as curvas.
   Texto: Manrope, sem serifa clara e calma, que segura bem em tamanho pequeno no celular. */
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  variable: "--fonte-titulo",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--fonte-texto",
  display: "swap",
});

const titulo = `${negocio.nome} | ${negocio.especialidade} em ${negocio.cidade}`;
const descricao = `${negocio.frase}. Consultório no Treze de Julho, em Aracaju, com atendimento somente com hora marcada. Escolha o seu horário pela agenda online.`;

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
  themeColor: "#22130e",
  colorScheme: "light",
  viewportFit: "cover",
};

/* Antes da primeira pintura:
   - .js: os estados escondidos das animações só existem com essa classe (sem JS, tudo aparece pronto);
   - .sem-linha-tempo: o navegador não tem animação presa à rolagem, e o componente Rolagem conduz
     as mesmas animações CSS pela posição da página. */
const preparo =
  "var c=document.documentElement.classList;c.add('js');" +
  "if(!(window.CSS&&CSS.supports&&CSS.supports('(animation-timeline: view()) and (animation-range: entry)')))c.add('sem-linha-tempo')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preparo }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Poppins, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./cpn/cpn-transitions.css";

import { SITE_NAME, SITE_URL } from "./lib/constants";
import { LanguageProvider } from "./lib/LanguageContext";
import { BotaoFlutuanteAdmin } from "./components/BotaoFlutuanteAdmin";

const poppins = Poppins({
  variable: "--font-geist-sans",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  weight: ["400"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: "Soluções gráficas em impressão, branding, digital e promocionais em Luanda.",
  openGraph: {
    title: SITE_NAME,
    description: "Soluções gráficas em impressão, branding, digital e promocionais em Luanda.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "pt_PT",
    type: "website",
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Soluções gráficas em impressão, branding, digital e promocionais em Luanda.",
    images: [`${SITE_URL}/og.png`],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-PT"
      className={`${poppins.variable} ${geistMono.variable} bg-amber-50`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{history.scrollRestoration='manual';if(!location.hash){window.scrollTo(0,0);}}catch(e){}" }} />
      </head>
      <body className="min-h-full flex flex-col bg-amber-50">
        <LanguageProvider>{children}</LanguageProvider>
        <BotaoFlutuanteAdmin />
      </body>
    </html>
  );
}

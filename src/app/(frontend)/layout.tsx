// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Montserrat, Noto_Sans_JP } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommonScript from "@/components/CommonScript";
import SessionTimeout from "@/components/SessionTimeout";
import PageViewTracker from "@/components/PageViewTracker";
import FloatingEstimateLink from "@/components/FloatingEstimateLink";
import "@/styles/globals.scss";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#38A3E8",
};

export const metadata: Metadata = {

  metadataBase: new URL("https://www.nsproduce.com"),

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NSproduce",
  },

  title: {
    default: "NSproduce｜フリーランスのWEB制作・CMS構築",
    template: "%s | NSproduce（フリーランスのWEB制作・CMS構築）",
  },
  description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",

   openGraph: {
    title: "NSproduce｜フリーランスのWEB制作・CMS構築",
    description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",
    url: "https://www.nsproduce.com",
    siteName: "NSproduce｜フリーランスのWEB制作・CMS構築",
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: "/images/ogp.jpg",
        width: 1376,
        height: 768,
        alt: "NSproduce｜フリーランスのWEB制作・CMS構築",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "NSproduce｜フリーランスのWEB制作・CMS構築",
    description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",
    images: ["/images/ogp.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${montserrat.variable} ${notoSansJP.variable}`}>
      <body>
        <NextTopLoader
          color="#38A3E8"
          showSpinner={true}
          zIndex={99999}
          /* height={4}
          shadow="0 0 10px #38A3E8, 0 0 5px #e838ad" */
        />
        <Header />
        {children}
        <Footer />
        <FloatingEstimateLink />
        <CommonScript />
        <SessionTimeout />
        <PageViewTracker />
      </body>
    </html>
  );
}
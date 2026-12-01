// src/app/layout.tsx
import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "@/styles/globals.scss";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const metadata: Metadata = {

  metadataBase: new URL("https://nsproduce.com"),

  title: {
    default: "NSproduce｜フリーランスのWEB制作・CMS構築",
    template: "%s | NSproduce（フリーランスのWEB制作・CMS構築）",
  },
  description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",

   openGraph: {
    title: "NSproduce｜フリーランスのWEB制作・CMS構築",
    description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",
    url: "https://nsproduce.com",
    siteName: "NSproduce｜フリーランスのWEB制作・CMS構築",
    locale: "ja_JP",
    type: "website",
    // ※ src/app/opengraph-image.png を置いていれば images の指定は自動で補完されます
  },

  twitter: {
    card: "summary_large_image",
    title: "NSproduce｜フリーランスのWEB制作・CMS構築",
    description: "WEB制作・CMS構築ならお任せください。お見積もり、お問い合わせも受付中です。",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={notoSansJP.variable}>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}

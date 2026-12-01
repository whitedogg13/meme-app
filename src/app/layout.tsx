import type { Metadata } from "next";
import { Bangers, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bangers",
  display: "swap",
});

const notoSansTC = Noto_Sans_TC({
  weight: ["500", "700", "900"],
  subsets: ["latin"],
  variable: "--font-noto-tc",
  display: "swap",
});

function getSiteUrl(): URL {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "梗王大百科 MEME POW!｜台灣迷因圖庫 × 白話梗百科",
    template: "%s｜梗王大百科 MEME POW!",
  },
  description:
    "專為台灣讀者打造的美式漫畫風迷因圖庫與白話梗百科：搜台詞、找支援圖、三句話看懂出處與用法，一鍵複製貼去 LINE／Threads／Discord！",
  openGraph: {
    title: "梗王大百科 MEME POW!｜台灣迷因圖庫 × 白話梗百科",
    description:
      "搜台詞、找支援圖、三句話看懂台灣網路梗，一鍵複製含字梗圖去 LINE／脆 支援！",
    type: "website",
    locale: "zh_TW",
    images: ["/memes/wo-jiu-lan.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW" className={`${bangers.variable} ${notoSansTC.variable}`}>
      <body className="antialiased selection:bg-[#FFE135] selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}

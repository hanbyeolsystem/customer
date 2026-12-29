import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { MobileBar } from "@/components/MobileBar";
import { Reveal } from "@/components/Reveal";
import { Analytics } from "@/components/Analytics";
import { ogBase, site } from "@/data/site";
import { siteGraph } from "@/lib/business-ld";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  // 구글은 쓰지 않는 칸이다. 전 페이지에 같은 말 54개가 실려 있어 실제 하는 일만 남겼다(2026-12-30)
  keywords: [
    "한별시스템", "대구 NAS 구축", "대구 나스", "시놀로지 NAS", "NAS 수리", "데이터 백업",
    "대구 컴퓨터 렌탈", "대구 컴퓨터 수리", "대구 복합기 렌탈", "프린터 임대", "대구 랜공사", "사내 AI 구축",
  ],
  // 제목·설명은 기본값에 두지 않는다. 두면 하위 페이지 전부가 홈 제목을
  // og 로 내보낸다(2026-11-14 확인, 392쪽). 없으면 각 페이지의 title·description 을 쓴다.
  // 홈의 og 제목·설명은 app/page.tsx 에서 준다. 주소는 ogBase 의 "./" 라서 페이지마다 자기 주소가 된다.
  openGraph: {
    ...ogBase,
    images: [site.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [site.ogImage.url],
  },
  robots: { index: true, follow: true },
  verification: {
    other: { "naver-site-verification": "94d5e00b095d47f09478d4710ec3949381a590fd" },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "한별시스템",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#06354F",
};

// 첫 화면이 쓰는 글꼴을 미리 받는다. 2026-09-19 부터는 사이트가 실제 쓰는 글자만 담은
// 핵심 조각 두 개(본문 Noto 145KB · 제목 잘난체 83KB, scripts/build-core-subset.py)와
// 라틴 조각 하나면 전 페이지가 덮인다. 예전에는 구글 조각 7개를 미리 받았다.
// JSX <link rel="preload"> 로 쓰면 Next 와 React 가 각각 한 번씩 넣어 head 에 두 벌이 생긴다.
// ReactDOM.preload() 는 한 번만 넣는다.
const HERO_FONTS = [
  "/fonts/core/notosanskr-core.woff2",
  "/fonts/core/jalnan-core.woff2",
  "/fonts/core/inter-core.woff2",
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  for (const href of HERO_FONTS) {
    preload(href, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }
  return (
    <html lang="ko" suppressHydrationWarning className="h-full">
      <body className="min-h-full flex flex-col antialiased pb-14 lg:pb-0">
        {/* React 19 가 head 로 올린다. metadata.alternates 는 페이지 canonical 이 덮어써서 못 쓴다 */}
        <link rel="alternate" type="application/rss+xml" title="한별시스템" href="/rss.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph) }}
        />
        <ThemeProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBar />
          <ChatWidget />
          <Reveal />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}

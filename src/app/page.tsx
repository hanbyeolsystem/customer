import { Hero } from "@/components/sections/Hero";
import { QuickService } from "@/components/sections/QuickService";
import { CoreServices } from "@/components/sections/CoreServices";
import { AiSlide } from "@/components/sections/AiSlide";
import { RaidSlide } from "@/components/sections/RaidSlide";
import { CaseStudies } from "@/components/sections/CaseStudies";
import { RentalShop } from "@/components/sections/RentalShop";
import { BlogFeed } from "@/components/sections/BlogFeed";
import { HomeFaq } from "@/components/sections/HomeFaq";
import { PushOptIn } from "@/components/PushOptIn";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { serviceCatalogLd } from "@/lib/business-ld";
import { webPageLd } from "@/lib/schema";
import { businessId, site } from "@/data/site";

// 홈 타이틀에 지역을 넣는다. "한별시스템" 단독 검색은 동명의 서울 에어커튼 업체가 상위를
// 차지하고 있어, 지역+서비스 조합("대구 나스", "대구 복합기 렌탈")이 실제 유입 경로다.
export const metadata: Metadata = {
  title: { absolute: "한별시스템 - 대구 NAS 구축·컴퓨터 렌탈·사내 AI 도입" },
  description: site.shortDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: site.name,
    title: site.ogTitle,
    description: site.shortDescription,
    url: "/",
    images: [site.ogImage],
  },
};

export default function Home() {
  return (
    <>
      <JsonLd data={serviceCatalogLd} />
      <JsonLd data={webPageLd({ path: "/", name: "한별시스템 - 대구 NAS 구축·컴퓨터 렌탈·사내 AI 도입", mainEntityId: businessId })} />
      {/* 홈 = 번호 붙은 섹션 8장. 순서가 곧 번호(SlideHead no)다. 바꾸면 번호도 같이. 스냅·고정 높이 없음(2026-09-08). */}
      <Hero />
      <CoreServices />
      <AiSlide />
      <RaidSlide />
      <CaseStudies />
      <RentalShop />
      <QuickService />
      <BlogFeed />
      <HomeFaq />
      <PushOptIn />
    </>
  );
}

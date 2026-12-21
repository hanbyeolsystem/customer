import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { InquiryBoard } from "./InquiryBoard";
import { SupplyNotice } from "@/components/SupplyNotice";

// 문의 게시판은 검색 제외(손님 상담 글이라). 검색 노출은 커뮤니티·Q&A 가 맡는다.
// robots.txt 로 막지 말 것(막으면 noindex 를 못 읽는다). 사이트맵에도 넣지 않는다.
export const metadata: Metadata = {
  title: "문의 게시판",
  description: "견적문의, AS문의, 일반문의를 남기면 같은 글에 답변을 달아 드립니다. 비밀글은 쓴 분과 한별시스템만 봅니다.",
  robots: { index: false, follow: true },
};

export default function InquiryPage() {
  return (
    <>
      <PageHeader
        badge="고객지원"
        title="문의 게시판"
        description="견적, AS, 그 밖의 궁금한 점을 남기시면 이 게시판의 같은 글에 답변을 달아 드립니다."
        back="/support/"
        backLabel="고객지원"
        photo={null}
      />
      <section className="py-10 lg:py-14 bg-[var(--bg)]">
        <div className="max-w-4xl mx-auto px-4 lg:px-6">
          <SupplyNotice />
          {/* 주소의 ?no= · ?write= 를 화면에서 읽는다(정적 사이트) */}
          <Suspense fallback={<p className="text-[var(--mute)]">불러오는 중</p>}>
            <InquiryBoard />
          </Suspense>
        </div>
      </section>
    </>
  );
}

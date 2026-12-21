import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, webPageLd } from "@/lib/schema";
import { AnswerBlock } from "@/components/AnswerBlock";
import { SupplyNotice } from "@/components/SupplyNotice";

// 폼은 문의 게시판 글쓰기(InquiryForm, AS문의를 미리 고름)다. 견적·AS·일반 문의는 한 게시판(/support/inquiry/)에 쌓인다.
// 페이지 자체를 "use client" 로 만들면 metadata 를 못 내보내 Search Console 이 "중복 페이지"로 거르므로 서버로 둔다.
export const metadata: Metadata = {
  title: "AS 접수",
  description: "복합기·프린터·컴퓨터·NAS 고장 접수. 제품과 증상을 남기시면 1영업일 내 회신드립니다. NAS·서버는 대구·경북, 컴퓨터·프린터는 대구로 출장합니다.",
  alternates: { canonical: "/support/as/" },
};

export default function AsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "고객지원", path: "/support/" }, { name: "AS 접수", path: "/support/as/" }])} />
      <JsonLd data={webPageLd({ path: "/support/as/", name: String(metadata.title), description: metadata.description ?? undefined })} />
      <PageHeader badge="AS REQUEST" title="AS 접수" description="제품과 증상을 남기시면 문의 게시판에 올라가고 같은 글에 답변을 달아 드립니다." />
      <section className="py-10 lg:py-14 bg-[var(--bg)]">
        <div className="max-w-2xl mx-auto px-4 lg:px-6">
          <SupplyNotice />
          <InquiryForm kind="AS문의" />
          <p className="mt-6 text-center text-[14px]"><Link href="/support/inquiry/" className="text-hb-blue font-semibold">문의 게시판 글목록 보기</Link></p>
        </div>
      </section>
      <AnswerBlock
        question="AS 접수는 어떻게 진행되나요?"
        answer="이름, 연락처, 제품명과 증상을 문의 게시판에 남기시면 한별시스템 엔지니어가 1영업일 내 같은 글에 답변을 답니다. 접수 내용은 즉시 담당자에게 전달되고 원격으로 해결되는 증상은 원격으로, 안 되는 증상은 출장으로 이어집니다(NAS·서버는 대구·경북 당일, 컴퓨터·프린터는 대구). 임대 장비는 출장 수리가 월 정액에 포함되어 추가 비용이 없고, 구매 장비는 점검 후 비용을 먼저 안내합니다. 급한 장애는 053-588-7119로 전화 주시는 편이 빠릅니다."
        facts={[{ label: "회신", value: "1영업일 내" }, { label: "당일 출장", value: "대구, NAS는 경북도" }, { label: "임대 장비", value: "수리비 포함" }, { label: "급한 장애", value: "053-588-7119" }]}
      />
    </>
  );
}

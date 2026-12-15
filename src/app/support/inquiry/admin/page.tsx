import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBoard } from "./AdminBoard";

// 사장님 답변 화면. 카톡·슬랙 새 문의 알림의 [답변하러 가기]가 여기로 온다(?no=번호).
// 종합관리툴 관리자 계정으로 로그인하고, 데이터는 inquiry 함수가 관리자 토큰을 확인한 뒤에만 준다.
// 카톡 링크는 카카오 앱에 등록된 도메인(한별시스템.kr)에서만 열려서 종합관리툴이 아니라 여기에 둔다.
export const metadata: Metadata = {
  title: "문의 답변 (관리자)",
  robots: { index: false, follow: false },
};

export default function InquiryAdminPage() {
  return (
    <section className="py-8 lg:py-12 bg-[var(--bg)]">
      <div className="max-w-4xl mx-auto px-4 lg:px-6">
        <Suspense fallback={<p className="text-[var(--mute)]">불러오는 중</p>}>
          <AdminBoard />
        </Suspense>
      </div>
    </section>
  );
}

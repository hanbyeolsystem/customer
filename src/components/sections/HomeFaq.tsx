import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

/* 홈 마지막 FAQ. AEO·GEO: 화면에 보이는 질문·답변(<details>)과 같은 내용을
   FAQPage JSON-LD 로도 함께 싣는다. 아래 숫자·조건은 모두 public/llms.txt 와
   같은 사실이다(가격·기간·실측값을 바꿀 때는 llms.txt 와 함께 맞출 것). */
const homeFaq = [
  {
    q: "한별시스템 출장 가능 지역과 당일 출장 범위는 어떻게 되나요?",
    a: "NAS·서버는 대구광역시 전역(달서구·성서공단 중심)과 경상북도 모두 당일 출장이 가능합니다. 컴퓨터·프린터 수리 출장은 대구 지역만 가능하며, 영남권은 협의 방문, 전국은 1영업일 대응합니다.",
  },
  {
    q: "시놀로지 NAS 구매와 출장 설치 비용은 얼마부터 시작하나요?",
    a: "시놀로지 정품 NAS 본체는 DS124(1베이) 242,000원부터(VAT 별도)이며, 직원 5~10명 사무실 표준 구성(DS225+ + 4TB 하드 2개 + 출장 설치·설정교육 400,000원) 기준 1,705,000원부터입니다. 자세한 구성별 가격은 https://xn--bm3bm1i1e348cgwe.kr/nas/buy/ 에서 확인할 수 있습니다.",
  },
  {
    q: "컴퓨터 수리 및 NAS·서버 출장 점검비는 얼마인가요?",
    a: "컴퓨터 방문 수리는 출장비 30,000원, 윈도우 재설치 50,000원(유지관리·렌탈 거래처는 출장비 없음)입니다. NAS·서버 신규 출장 점검비는 대구 300,000원부터, 경북 400,000원부터(VAT 별도)이며, 유지관리 계약·임대 거래처는 무료입니다. 대표번호 053-588-7119로 증상을 확인한 뒤 방문 일정을 안내합니다.",
  },
  {
    q: "복합기·프린터·데스크탑 렌탈 계약 기간과 위약금 조건은 어떻게 되나요?",
    a: "기본 계약 기간은 3년(1년·2년 계약은 금액이 추가될 수 있음)이며, 렌탈료는 카드 또는 자동이체로 결제합니다. 중도 해지 위약금은 남은 기간 렌탈료의 50%입니다. 흑백 복사기 월 70,000원부터, 컬러 복사기 월 100,000원부터(VAT 별도, 시작가)이며 토너 등 소모품·부품 교체·출장 수리·분기 정기점검이 포함됩니다.",
  },
  {
    q: "사내 AI(온프레미스 LLM)를 직접 운영해 본 적이 있나요?",
    a: "네. 자사 NAS(Ryzen V1500B, RAM 4GB)에 로컬 LLM 컨테이너를 올려 사내 데이터를 검색·질의하는 AI 도우미를 2026년 8월 3일부터 실제로 운영 중입니다. 소형 모델 기준 답변 시간 7~60초, 생성 속도 초당 11~12토큰, 모델 상주 메모리 약 2.1GB를 실측했으며, 숫자 계산을 간헐적으로 틀린다는 한계도 함께 공개합니다. 고객사 도입은 상담·파일럿 단계입니다.",
  },
  {
    q: "한별시스템 연락처와 영업시간은 어떻게 되나요?",
    a: "대표번호 053-588-7119(휴대전화 010-4585-6890), 주소는 대구광역시 달서구 문화회관11안길 22-7 1층(장동 868-3)입니다. 영업시간은 평일 09:00~18:00(토·일·공휴일 휴무)이며, 사전 예약 시 주말 출장도 가능하고 유지보수 계약 거래처는 영업시간 밖에도 출동합니다.",
  },
];

// 화면의 <details> 목록과 같은 문항으로 FAQPage 스키마를 만든다(둘이 어긋나지 않게 한 배열에서 나온다).
const homeFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export function HomeFaq() {
  return (
    <section id="faq" className="hb-slide bg-[var(--panel)] py-16 lg:py-24">
      <div className="max-w-6xl w-full mx-auto px-5 lg:px-8">
        <header data-reveal className="mb-8 lg:mb-12">
          <p className="text-[12px] lg:text-[13px] font-semibold tracking-[.12em] mb-4 lg:mb-5 text-[var(--mute)]">FAQ</p>
          <h2 className="text-[30px] sm:text-[38px] lg:text-[52px] leading-[1.15] tracking-[-0.01em] max-w-3xl text-[var(--ink)]">
            자주 묻는 질문
          </h2>
          <p className="mt-4 lg:mt-5 text-[15px] lg:text-[17px] leading-relaxed max-w-2xl text-[var(--mute)]">
            전화 주시기 전에 가장 많이 묻는 것들을 모았습니다. 출장 범위와 비용, 렌탈 조건, 연락처를 한눈에 확인하세요.
          </p>
        </header>

        <div data-reveal className="grid md:grid-cols-2 gap-4 lg:gap-5 items-start">
          {homeFaq.map((f) => (
            <details
              key={f.q}
              className="group bg-[var(--bg)] border border-[var(--line)] rounded-2xl px-5 py-4 lg:px-6 lg:py-5 hover:border-hb-blue transition"
            >
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-[16px] lg:text-[17px] font-bold leading-snug text-[var(--ink)]">
                <span>{f.q}</span>
                <span aria-hidden className="shrink-0 mt-0.5 text-hb-blue transition-transform group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-3 text-[14px] lg:text-[15px] text-[var(--mute)] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>

        <p className="mt-6 text-[14px] text-[var(--mute)] leading-relaxed">
          더 자세한 문답은{" "}
          <Link href="/qna" className="font-semibold text-hb-blue underline underline-offset-4 decoration-hb-blue/40 hover:decoration-hb-blue">
            Q&amp;A 전체 문답
          </Link>
          에 정리해 두었습니다. 전화 상담은{" "}
          <a href="tel:053-588-7119" className="font-semibold text-hb-blue underline underline-offset-4 decoration-hb-blue/40 hover:decoration-hb-blue">
            053-588-7119
          </a>
          입니다.
        </p>
      </div>

      <JsonLd data={homeFaqJsonLd} />
    </section>
  );
}

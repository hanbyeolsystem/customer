import { site } from "@/data/site";

/* 사례 옆 구글 후기 안내(2026-12-12 구글 AI 점검). 사례는 우리가 쓴 시공기라 손님 평가는 구글 지도로 보낸다.
   후기를 지어 옮기거나 별점 마크업을 붙이지 않는다. 후기 요청 문구는 중립(좋은 후기만 부탁하면 구글 정책 위반). */
export function GoogleReviewNote({ className = "" }: { className?: string }) {
  const link = "font-bold text-hb-blue underline underline-offset-4 decoration-hb-blue/40 hover:decoration-hb-blue";
  return (
    <p className={`text-[13px] text-[var(--mute)] leading-relaxed ${className}`}>
      여기 기록은 한별시스템이 직접 쓴 시공기입니다. 손님이 남긴 평가는{" "}
      <a href={site.social.googleMaps} target="_blank" rel="noopener" className={link}>구글 지도 후기</a>
      에서 보실 수 있어요. 맡겨 보셨다면{" "}
      <a href={site.social.googleReview} target="_blank" rel="noopener" className={link}>후기 쓰기</a>
      로 좋았던 점도 아쉬웠던 점도 그대로 남겨 주세요.
    </p>
  );
}

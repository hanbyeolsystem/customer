// 2026-12-21 사장님 지시 공지. 입고되면 이 파일과 문의 게시판·견적 문의 페이지의 <SupplyNotice /> 두 곳을 지운다.
export function SupplyNotice() {
  return (
    <aside aria-label="공지" className="mb-6 rounded-md border border-[var(--line)] bg-[var(--panel)] px-5 py-4">
      <p className="text-[15px] font-bold text-[var(--ink)]">
        공지 · 시놀로지 제품 입고 안내 <span className="ml-1 text-[13px] font-normal text-[var(--mute)]">2026.12.21</span>
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]">
        시놀로지 NAS 본체와 하드디스크 수급이 지금 원활하지 않습니다. 2027년 1월 중순 입고 예정이에요.
        그래서 당분간 시놀로지 제품은 견적을 내기 어렵습니다. 양해 부탁드립니다.
      </p>
    </aside>
  );
}

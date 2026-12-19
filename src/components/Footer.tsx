"use client";

// 꼬리말은 703개 페이지에서 똑같다. 서버 컴포넌트로 두면 같은 트리가 HTML 과 RSC 페이로드에
// 두 벌씩(쪽당 16KB) 실려서 클라이언트 컴포넌트로 돌렸다. 화면과 링크는 그대로이고,
// RSC 에는 참조 한 줄만 남는다. (2026-09-18 HTML 무게 줄이기)
import Link from "next/link";
import { site } from "@/data/site";
import { embedHref } from "@/lib/embed";
import { Icon } from "@/components/Icon";
import { BookmarkButton } from "@/components/BookmarkButton";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Footer() {
  return (
    <footer className="bg-hb-primary text-slate-300 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10">
          {/* 브랜드 */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white rounded-xl p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/logo-160.webp"
                  srcSet="/brand/logo-96.webp 88w, /brand/logo-160.webp 146w"
                  sizes="51px"
                  alt="한별시스템"
                  width={146}
                  height={160}
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-auto object-contain"
                />
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 mb-4">
              {site.tagline}
            </p>
            <div className="flex gap-2">
              <Link href={embedHref(site.social.blog, "한별 블로그")} aria-label="한별 블로그"
                className="hb-soc"><Icon name="pen" className="w-[18px] h-[18px]" /></Link>
              <a href={site.social.instagram} target="_blank" rel="noopener" aria-label="인스타그램"
                className="hb-soc"><Icon name="camera" className="w-[18px] h-[18px]" /></a>
              <a href={site.social.threads} target="_blank" rel="noopener" aria-label="Threads"
                className="hb-soc"><Icon name="at" className="w-[18px] h-[18px]" /></a>
            </div>
            <a href={site.social.smartstore} target="_blank" rel="noopener"
              className="mt-3 inline-flex items-center h-9 px-3 rounded-md border border-white/15 text-[13px] font-semibold text-slate-300 hover:border-white/40 hover:text-white transition">
              스마트스토어 알림받기
            </a>
          </div>

          {/* 서비스 */}
          <div>
            <h4 className="hb-fh">서비스</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/ai" className="hover:text-white transition">사내 AI 구축</Link></li>
              <li><Link href="/nas" className="hover:text-white transition">NAS 구축</Link></li>
              <li><Link href="/rental/pc" className="hover:text-white transition">컴퓨터 임대·렌탈</Link></li>
              <li><Link href="/support/pc-repair" className="hover:text-white transition">컴퓨터 수리</Link></li>
              <li><Link href="/rental" className="hover:text-white transition">복사기 임대</Link></li>
              <li><Link href="/rental/printer" className="hover:text-white transition">프린터 임대</Link></li>
              <li><Link href="/network" className="hover:text-white transition">네트워크·랜공사</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">임대 쇼핑몰</Link></li>
              <li><Link href="/cases" className="hover:text-white transition">구축 사례</Link></li>
              {/* 가격 페이지는 "얼마"로 검색해 들어오는 핵심 페이지라 전 페이지에서 링크를 준다 */}
              <li><Link href="/rental/price" className="hover:text-white transition">복합기 임대료</Link></li>
              <li><Link href="/nas/price" className="hover:text-white transition">NAS 구축 비용</Link></li>
              <li><Link href="/nas/buy" className="hover:text-white transition">NAS 판매·구매</Link></li>
            </ul>
          </div>

          {/* 고객 지원 */}
          <div>
            <h4 className="hb-fh">고객 지원</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/support/remote" className="hover:text-white transition">원격 지원</Link></li>
              <li><Link href="/support/drivers" className="hover:text-white transition">드라이버 다운로드</Link></li>
              <li><Link href="/support/as" className="hover:text-white transition">AS 접수</Link></li>
              <li><Link href="/support/brother" className="hover:text-white transition">브라더 서비스센터</Link></li>
              <li><Link href="/support/supplies" className="hover:text-white transition">토너·소모품 주문</Link></li>
              <li><Link href="/support/quote" className="hover:text-white transition">견적 요청</Link></li>
              <li><Link href="/nas/repair" className="hover:text-white transition">NAS 수리·점검</Link></li>
              <li><Link href="/nas/area" className="hover:text-white transition">출장 지역(경북·경남)</Link></li>
              <li><Link href="/nas/raid-calculator" className="hover:text-white transition">RAID 계산기</Link></li>
              <li><Link href="/guide" className="hover:text-white transition">가이드·비교표</Link></li>
              <li><Link href="/qna" className="hover:text-white transition">Q&amp;A 전체 문답</Link></li>
            </ul>
          </div>

          {/* 연락처 */}
          <div>
            <h4 className="hb-fh">연락처</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href={site.phone.mainHref} className="inline-flex items-center gap-2 hover:text-white transition">
                  <Icon name="phone" className="w-4 h-4 shrink-0 text-hb-blue-light" strokeWidth={2} />
                  {site.phone.main}
                </a>
                <div className="text-[11px] text-slate-500 pl-6 mt-0.5">{site.phone.hours} · 토·일·공휴일 휴무</div>
              </li>
              <li>
                <a href={site.phone.mobileHref} className="inline-flex items-center gap-2 hover:text-white transition">
                  <Icon name="smartphone" className="w-4 h-4 shrink-0 text-hb-blue-light" strokeWidth={2} />
                  {site.phone.mobile}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 hover:text-white transition break-all">
                  <Icon name="mail" className="w-4 h-4 shrink-0 text-hb-blue-light" strokeWidth={2} />
                  {site.email}
                </a>
              </li>
              <li className="pt-1">
                <Link href="/contact" className="font-semibold text-hb-blue-light hover:text-white transition">
                  연락처·찾아오시는 길
                </Link>
              </li>
            </ul>
            {/* 지도 등재. LocalBusiness.sameAs 와 같은 주소를 화면에도 두어야
                검색·AI 가 "같은 회사"로 확인할 수 있다. */}
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="text-[11px] font-extrabold text-white/70 tracking-[.14em] mb-2">지도에서 보기</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[12px]">
                <a href={site.listings.naverPlace} target="_blank" rel="noopener" className="hover:text-white transition">네이버 지도</a>
                <span className="text-slate-700">·</span>
                <a href={site.listings.kakaoPlace} target="_blank" rel="noopener" className="hover:text-white transition">카카오맵</a>
                <span className="text-slate-700">·</span>
                <a href={site.social.googleMaps} target="_blank" rel="noopener" className="hover:text-white transition">구글 지도</a>
                <span className="text-slate-700">·</span>
                <a href={site.listings.daangnProfile} target="_blank" rel="noopener" className="hover:text-white transition">당근 동네업체</a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-[11px] leading-relaxed text-slate-500">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <strong className="text-slate-300">{site.name}</strong> · 대표 {site.address.ceo} · {site.address.street} (우 {site.address.postalCode})<br />
              사업자등록번호 {site.address.bizNo} · 통신판매업신고 {site.address.mailOrder}
            </div>
            {/* 헤더에서 뺀 페이지(2026-09-15 메뉴 정리)와 즐겨찾기·다크모드 */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-slate-500">
              <Link href="/about" className="hover:text-slate-300">회사소개</Link>
              <span className="text-slate-700">·</span>
              <Link href="/news" className="hover:text-slate-300">새소식</Link>
              <span className="text-slate-700">·</span>
              <Link href="/blog" className="hover:text-slate-300">블로그</Link>
              <span className="text-slate-700">·</span>
              <Link href="/community" className="hover:text-slate-300">커뮤니티</Link>
              <span className="text-slate-700">·</span>
              <Link href="/privacy" className="hover:text-slate-300">개인정보처리방침</Link>
              <span className="text-slate-700">·</span>
              <Link href="/terms" className="hover:text-slate-300">이용약관</Link>
              <BookmarkButton className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-white/15 text-slate-400 hover:border-white/40 hover:text-slate-200 transition" />
              <Link href="/support/remote" className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-white/15 text-slate-400 hover:border-white/40 hover:text-slate-200 transition">
                <Icon name="monitor" className="w-4 h-4" strokeWidth={1.8} />
                원격지원
              </Link>
              <ThemeToggle />
            </div>
          </div>
          <div className="text-center text-slate-600 mt-4">© 2026 {site.nameEn}. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}

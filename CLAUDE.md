# Customer (한별시스템 홈페이지 v0.3 — Next.js) — Claude 작업 컨텍스트

이 폴더는 한별시스템 공식 사이트(IT 인프라 전문기업 브랜딩) Next.js 소스.

## 별칭
사용자가 "고객사이트" / "고객센터" / "한별 홈페이지" / "customer" 라고 하면 이 폴더.
이전 정적 HTML 버전은 `v0.2-static-archive` 브랜치에 보존되어 있다.

## 정체
- GitHub: https://github.com/hanbyeolsystem/customer
- 호스팅: **GitHub Pages** — `.github/workflows/deploy.yml`이 main push 시 Next 정적 빌드 후 자동 배포 (약 1분 소요, CDN 캐시 max-age=600 이라 반영 확인은 최대 10분 후). ※ 과거 문서의 "Vercel" 표기는 오기(2026-08-22 정정). 응답 헤더 Server: GitHub.com 으로 확인됨.
- 도메인: `한별시스템.kr` (퓨니코드 `xn--bm3bm1i1e348cgwe.kr`) — `public/CNAME`
  ※ 과거 문서에 "한별고객센터.kr"로 잘못 적혀 있었음(2026-08-22 정정). 한별고객센터.kr의 퓨니코드는 `xn--i49alou70b2kep5x7wf.kr`로 전혀 다른 도메인.

## 스택 (Next.js 16, 학습데이터와 다를 수 있으니 `node_modules/next/dist/docs/` 참조)
- Next.js 16 App Router · React 19 · TypeScript 5
- Tailwind v4 (`@theme` 블록 — `tailwind.config` 없음)
- next-themes (class 기반 다크모드, ThemeProvider 가 attribute="class")
- Swiper 11

## 콘텐츠 데이터 (관리자 페이지 없이 코드로 수정)
- `src/data/site.ts` — 회사정보·전화·SNS·통계·자사 운영 사이트(owned)
- `src/data/services.ts` — 퀵서비스/핵심서비스
- `src/data/cases.ts` — 구축사례 20건. **전부 네이버 블로그 실제 후기에 근거**. 파일 상단 규칙 준수
- `src/data/synology.ts` — ⭐시놀로지 본체·디스크 단가와 모델 정보. **금액의 단일 출처**
- `src/data/guides.ts` — 가이드(비교표 칼럼) 30편
- `src/data/qna.ts` — Q&A 256문답 (ai/nas/printer/pc/network/service)
- `src/data/qna-deep.ts` — Q&A 심화 본문(slug별 섹션·비교표). 본문이 얇은 문항부터 여기에 채운다
- `src/data/products.ts` — 임대 상품 (hbsys.kr SVG 재사용)
- `src/data/posts.ts` — 네이버 RSS 폴백 스냅샷

## 포지셔닝 (2026-08-26 전환 — 되돌리지 말 것)
"대구 NAS 설치 업체"는 경쟁자가 많아 차별화가 안 된다. **"기업 데이터 관리 + 사내 AI"** 로 옮겼다.
근거는 실재한다: 한별시스템이 자사 NAS(Ryzen V1500B·RAM 4GB)에서 로컬 LLM 컨테이너를
2026-08-03 부터 직접 운영 중이고 답변 7~60초·초당 11~12토큰·상주 메모리 2.1GB를 실측했다.
- `/ai/` 가 이 포지션의 핵심 페이지. **수치는 전부 실측값이며 추측으로 바꾸지 말 것.**
- 소형 모델의 계산 오류 같은 한계도 페이지에 그대로 공개한다(숨기면 신뢰가 깨짐).
- 태그라인·홈 히어로·llms.txt 요약문이 한 세트다. 하나 바꾸면 나머지도 맞출 것.

## 정보 독점 구조 (모델명·문제 단위로 색인 페이지를 만든다)
"시놀로지 DS925+ 설치" 를 검색하면 한별 페이지가 나오게 하는 것이 목표. 색인 페이지 342개.
- `/nas/model/[slug]/` 6종 — 모델명 검색을 받는 착지 페이지. 구성별 견적을 `synology.ts` 에서 자동 계산
- `/cases/[slug]/` 20건 — "지역+장비+업종" 롱테일. 새 사례는 `node scripts/gen-case-draft.mjs` 로 초안 생성
- `/guide/[slug]/` 30편 — 비교표 중심. AI 검색이 표와 숫자를 그대로 인용한다
- `/qna/[slug]/` 285건 — 질문 단위 색인(2026-11-14 지역 11·중복 3 통합 뒤)
- `/qna/cat/[cat]/` 6종 — 분류별 목록. **FAQPage 스키마는 여기에만**(/qna/ 는 CollectionPage). 예전엔 /qna/ 한 장이 587KB 였다
- 새 콘텐츠를 넣으면 `src/app/sitemap.ts` 에도 추가할 것(자동 아님)
- **컴퓨터·프린터 착지 페이지 4개(2026-11-15)**: `/support/pc-repair/`(대구 컴퓨터 수리) · `/support/printer-repair/`(프린터·복합기 수리, 모델별 실제 수리 기록 표) ·
  `/support/brother/`(대구 브라더 서비스센터) · `/rental/printer/`(프린터 임대). 비로그인 챗GPT·제미나이·구글 AI 모드 90회 시험에서
  "대구 프린터 임대", "달서구 컴퓨터 수리"가 세 곳 모두 0이었던 빈칸을 메운 것. 사실은 about 확정 파트너·rental-prices.ts·블로그 수리 글만 썼다.
  수리 단가·다른 제조사 지원·보증 수리 방식·위더스컴퓨터 서비스센터는 근거가 없어 쓰지 않는다. 서비스 @id 는 business-ld.ts serviceCatalog 와 같다.
  재시험: `한별시스템\검색키워드분석\data\2026-11-14\ai_probe.js` + `run_round.sh`(질문 목록 `data\2026-11-15_AI노출\questions.txt`).

## 노출 지수 100점 작업 (2026-08-27) — 규칙으로 굳은 것
- **관련글은 순환 배정**(Q&A `sameCat[(idx+1+i) % n]`, 가이드도 동일). `.slice(0, N)` 으로 앞 N개만 고르면 그 N개만 링크를 받고
  나머지 250개가 고립된다(실측: 내부 링크 1개뿐인 페이지 166개 → 해결).
- **준비중 페이지를 사이트맵에 두지 말 것.** ComingSoon 컴포넌트를 쓰는 페이지가 생기면 내용을 채우거나 sitemap 에서 뺀다.
- **빵부스러기는 `breadcrumbLd()`**(`src/lib/schema.ts`), 즉답은 `AnswerBlock`. 새 페이지는 둘 다 넣는 것이 기본.
- 커뮤니티 글은 `community/page.tsx` 가 빌드 시점에 Supabase 에서 받아 `CommunityBoard initialPosts` 로 넘긴다(크롤러용).
  하루 3번 재빌드 크론이 새 글을 반영한다.
- 이미지는 `node scripts/optimize-images.mjs` 로 한 번 눌러서 커밋(mozjpeg q78, 최대 1400px). Q&A 카드는 `qnaImage(cat, slug, "thumb")` 480px.
- **화면은 WebP 를 쓴다**(2026-08-27). `node scripts/to-webp.mjs` 가 cases·blog-assets·hero·video·blog-posts 의 JPEG/PNG 를 .webp 로 만든다(원본 JPEG 는 옛 링크용으로 두고, blog-posts 만 원본 삭제).
  새 사진을 넣으면 optimize → to-webp 순서로 돌리고 `.webp` 경로로 참조할 것. og.jpg·icons/ 는 JPEG/PNG 유지(SNS 카드·PWA 규격).
  `brand/logo.png` 는 **원본 소스로 남겨 둔다**(gen-og.mjs·generate-icons.mjs 가 읽는다). 화면·스키마 image 는 `brand/logo.webp`(307x336, 17KB).
- **외부 이미지는 리포 안에 복제한다.** 임대 쇼핑몰 카드 사진은 `public/products/*.webp` 다.
  예전엔 hbsys.kr PNG(장당 350~380KB, 6장 2.2MB)를 직접 불러 모바일에서 빈 흰 박스로 남았다.
  상품이 바뀌면 원본을 받아 600px WebP(q82)로 눌러 넣고 `src/data/products.ts` 경로만 고친다.
- **지역 페이지 `/nas/area/[slug]/`(2026-09-09, 구미·김천·창녕·고령·성주·문경·예천·안동·창원·마산·경북 + 허브 `/nas/area/`)**: 데이터는 `src/data/areas.ts` 한 곳.
  지사·지역 고객사 수·없는 사례를 지어내지 않는다(실적은 cases.ts·naver-posts 에 있는 것만 연결). 방문 정책 = 대구·경북 당일, 경남 일정 방문(llms.txt 와 동일).
  금액은 synology.ts 를 그대로 쓴다. 지역 Q&A 11문항(`area-*`, cat service)이 짝으로 있고 llms.txt "출장 지역" 절은 gen-llms.mjs 가 areas.ts 에서 뽑는다.
- **Q&A 분류 `synology`(시놀로지 사용법·설정, 30문항 `syn-*`, 2026-09-10)**: 네이버 지식iN 실제 질문 80건에서 기존 nas 77문항과 겹치지 않는 것만 뽑음. 설치·연결 / 외부 접속·공유 / 권한·계정 / 백업·안전 / 용량·하드 / 활용·고장. DSM 메뉴 이름은 실제 이름만, 불확실한 수치는 "대개". 분류를 더 만들 때 손댈 곳 = qna.ts(type·qnaCats), qna/cat/[cat] INTRO, qna-images POOL, qna/[slug] GUIDE_CAT·CASE_CAT, lib/photos.ts pool.
- **Q&A 심화 2부 = `src/data/qna-deep-2.ts`**(2026-09-08, 258문항). 1부(qna-deep.ts)와 같은 규칙이며 page.tsx 가 둘을 이어 붙인다(제목 겹치면 1부만).
  만든 방법: 4문항씩 병렬 작성 → 허용 사실(회사 수치·확정 단가만) 대조 반박 검증 → 반려분 수정. 새 문항이 생기면 1부에 손으로 쓰거나 같은 방식으로 2부에 추가.
- **IndexNow**(`scripts/indexnow.mjs`, 키 파일 `public/<키>.txt`): deploy.yml 마지막 단계가 사이트맵 전체 URL 을 Bing·네이버에 통보한다(챗GPT 검색은 Bing 색인). 키를 바꾸면 파일명·내용·스크립트 KEY 세 곳 같이.
- "대구 나스"는 검색에서 화장품(NARS)·상호와 겹치는 다의어라 Service.alternateName·llms.txt '이 사이트가 답하는 검색어'·/nas/ 요약문에 "나스(NAS, 네트워크 저장장치)"를 명시해 둔다. 지우지 말 것.
- 점수·할 일 관리는 종합관리툴 **🔍 사이트 노출 지수**(`한별시스템\임대관리\seo-board`). 재측정은 `node tools/seo-audit/audit.mjs hanbyeol`.
  2026-08-27 측정: 종합 79 (기술 93 · 콘텐츠 76 · GEO 87 · 오프사이트 54). 오프사이트가 병목 = 네이버 블로그 50편에 사이트 링크 0편.

## 폰트·홈 무게 (2026-09-01)
- **Pretendard 는 self-host**(`public/fonts/pretendard` 92조각 + `src/app/pretendard.css`).
  `scripts/fetch-pretendard.mjs` 가 만들며 **pretendard.css 를 손으로 고치지 말 것**. 버전은 스크립트의 `PRETENDARD_VERSION`.
- 가변 폰트(`font-weight: 45 920`) dynamic subset 이라 파일 하나가 실제 쓰는 6개 웨이트(400·500·600·700·800·900)를 전부 덮고,
  브라우저는 화면에 그리는 글자가 든 조각만 받는다. 실측 홈 437KB(예전 jsDelivr 풀 로드는 6.7MB).
  **jsDelivr `@import` 로 되돌리지 말 것.** `font-display: swap` 유지, 첫 화면용 조각 90·91 은 layout.tsx 에서 preload.
- `--font-sans` 폴백에 시스템 한글 폰트(Malgun Gothic 등)를 반드시 남길 것. 폰트가 못 와도 한글이 깨지면 안 된다.
- **사이트 글꼴(2026-09-08 사장님 확정) = 본문 Inter + Noto Sans KR, 제목·상품명·강조 여기어때 잘난체 고딕**.
  본문 글꼴은 시놀로지 KR 사이트와 같은 구성(`scripts/fetch-webfonts.mjs` 가 Google Fonts 가변 조각 131개 4MB 를 `public/fonts/webfonts/` + `src/app/webfonts.css` 로),
  제목은 `python scripts/build-jalnan.py` 가 만든 92조각(`public/fonts/jalnan/` + `src/app/jalnan.css`, `font-weight: 100 900`). Pretendard 는 폴백만. 세 css 는 손으로 고치지 말 것.
  이력: 9/6 산돌 지정(유료라 불가) → 잘난체 전체 → 9/7 본문 Pretendard → 9/8 시놀로지 글꼴(Inter+Noto) 시도 → 같은 날 "본문은 지금 글꼴, 제목은 잘난체"로 확정.
  토큰: `--font-sans`(본문·mono) / `--font-display`(h1~h3 base, `font-display` 유틸, 상품명)=잘난체 / `--font-effect`(히어로 강조)=display.
  layout.tsx preload 는 잘난체 91·90·89 + Inter 7 + Noto 120·119·118.
- 히어로 배경 영상(2MB)은 **모바일에서 받지 않고**(`minWidth={1024}`) 데스크탑도 첫 페인트 뒤 `requestIdleCallback` 때 받는다.
  포스터(`hero-poster.webp` 57KB)는 항상 즉시. 영상은 장식이라 늦게 떠도 된다.

## 디자인 (2026-09-08 리디자인 - "AI 느낌 빼고 슬라이드형 고급 홈, 폰 최적화" 사장님 지시)
- **버린 것**: 유리 패널·글로우·격자(console-grid)·깜빡이는 점(hb-blink)·모노 대문자 eyebrow·아이콘 타일·배지 칩·카드 그림자·hover 확대·"→" 남발.
  다시 넣지 말 것. 장식은 얇은 선(`--line`)과 여백으로만 한다. 버튼은 `rounded-md`, 잉크(검정)/흰색 채움, 파랑은 링크·강조 한 단어에만.
- **팔레트**: 흰 바탕 `--bg #FFFFFF`(2026-09-08 사장님 "기본 바탕화면은 흰색") / `--panel #F3F3F0` / 잉크 `#15191D` / 회색 `#5E656C` / 선 `#DEDED8`, 밤 `hb-primary #0C1820`, 브랜드 블루 `hb-blue #0F5F8E`(온다크 `hb-blue-light`). 다크모드는 `.dark` 변수.
- **홈 = 번호 붙은 섹션 8장**(`page.tsx` 순서 = `SlideHead no`): 01 표지(Hero) · 02 하는 일(CoreServices) · 03 사내 AI(AiSlide, 실측값) · 04 RAID 계산기(RaidSlide) · 05 현장(CaseStudies) · 06 임대(RentalShop) · 07 지원(QuickService) · 08 소식·연락(BlogFeed).
  **스크롤 스냅·화면 고정 높이·오른쪽 장 번호(SlideNav)는 2026-09-08 사장님 지시로 뺐다**(마우스·폰에서 부자연스럽고 중간 글이 가려짐). 지금은 보통 문서처럼 흐르고 번호는 제목에만 남는다. 다시 넣지 말 것.
- **스크롤 나타나기**: `components/Reveal.tsx`(layout 에 마운트)가 `[data-reveal]` 요소에 화면 진입 시 `.is-in` 을 붙인다. 숨김은 `html.hb-js` 가 있을 때만(JS 없음·크롤러는 전부 보임).
  prefers-reduced-motion 은 HeroBackground 와 같은 이유로 무시한다(사장님 PC 포함, 윈도우 애니메이션 효과 꺼진 PC 가 많음). 새 블록에 효과를 주려면 `data-reveal` 만 붙이면 된다.
- **본문 중간 실사 사진**(사장님 "글씨만 있으니 직관적이지 않다"): `src/lib/photos.ts` 가 cases.ts 사진 78장(캡션 자동: 지역·업종·장비)과 blog-assets 실사(그래픽 배너 제외)를 분류별 풀로 만들고,
  `articlePhotos(cat, slug, n, except)` 가 글마다 고정된 사진을 고른다. Q&A 는 답변 뒤 1장 + 심화 섹션 2개마다 1장(최대 3), 가이드는 섹션 2개마다 1장(최대 3). 화면은 `components/Figure.tsx`.
  새 사례 사진이 cases.ts 에 들어가면 자동으로 풀에 포함된다. AI 생성 이미지는 쓰지 않았다(실사만).
- **RAID 계산기**(2026-09-08, 시놀로지 RAID Calculator 참고 자체 구현): 계산은 `src/lib/raid.ts`(SHR 층 계산·RAID 0/1/5/6/10·JBOD), 화면 `components/RaidCalculator.tsx`(홈 슬라이드는 `compact`, 전체는 `/nas/raid-calculator/` 페이지: 참고 5항+FAQ). 규칙을 바꾸면 `node scripts/raid-check.mjs` 로 손계산 값과 대조할 것.
  2026-09-08 시놀로지 형식 홈(검정 헤더·배너 캐러셀·드롭다운 메뉴)을 한 번 만들었다가 사장님 지시로 슬라이드 홈으로 되돌렸다(커밋 5112e86 참고). RAID 계산기만 남겼다.
- **모바일**: 하단 고정 바 `MobileBar`(전화·원격지원·견적, lg 미만) + body `pb-14`. ChatWidget 버튼은 바 위로 올려 둠. 표지는 폰에서 하단 바만큼 아래 여백. 폰에서는 Swiper 화살표 숨김.
  본문 `word-break: keep-all`(어절 단위 줄바꿈). 헤더는 홈 맨 위에서만 투명(`overHero`)이고 로고 뒤에 흰 판.
- **글꼴 슬롯**은 위 "폰트·홈 무게" 참고(제목 잘난체, 본문 Pretendard). 슬라이드 제목은 폰 30px / 데스크탑 52px, 표지 h1 은 38/76px.
- 화면 확인은 Edge 헤드리스가 폰 폭(390)을 못 만들므로 `agent-browser set viewport 390 800` 으로 찍는다. Edge 는 창 높이 = 100svh 라 전체 페이지 캡처가 슬라이드마다 늘어나니 슬라이드별로 찍을 것.

## 디자인 토큰 (변경 시 `globals.css @theme`)## 디자인 토큰 (변경 시 `globals.css @theme`)
- `--color-hb-primary` `#0F172A`
- `--color-hb-blue` `#2563EB` / `--color-hb-blue-light` `#60A5FA` / `--color-hb-blue-soft` `#DBEAFE`
- `--color-hb-bg` `#F8FAFC`
- 다크모드 색은 `:root` / `.dark` CSS 변수

## 자주 막힐 점
- Tailwind v4 다크모드는 `@custom-variant dark (&:where(.dark, .dark *));` 로 정의됨 — `dark:` 접두사 사용 가능
- Next.js 16 Image: 외부 이미지는 `next.config.ts`의 `remotePatterns` 에 등록 필수 (현재 images.unsplash.com, hbsys.kr 등록됨)
- 폼은 모두 `mailto:` 방식 — 다음 단계로 Formspree/Edge Function 권장
- 한글 폴더 `고객용사이트/` 안에 있지만 git push 는 `customer/` 리포로 됨

## 색인(SEO) 규칙 — 2026-08-24 Search Console 경고 대응으로 확립
- `trailingSlash: true` 라서 GitHub Pages 는 `/nas` → `/nas/` 로 **301** 한다.
  `src/app/sitemap.ts` 의 URL 은 **반드시 끝에 슬래시**를 붙일 것. 안 붙이면 Search Console 이
  전 페이지를 "리디렉션이 포함된 페이지"로 색인 제외한다.
- 색인 대상 페이지는 **전부 self-canonical** 필수: 각 page 의 metadata 에
  `alternates: { canonical: "/경로/" }` (metadataBase 기준 상대경로, 슬래시 포함).
- 폼 페이지를 `"use client"` 로 만들면 metadata 를 못 내보내 title/description 이 홈과 같아지고
  "중복 페이지"로 색인 제외된다. → 폼은 별도 클라이언트 컴포넌트로 빼고 page.tsx 는 서버로 유지
  (`support/as/AsForm.tsx`, `support/quote/QuoteForm.tsx` 가 그 형태).
- noindex 페이지(`/go/`)와 Next 부산물(`/404/`, `/_not-found/`)은 **사이트맵에 넣지 말 것**.
  robots.txt 로 막으면 안 된다(막으면 구글이 noindex 자체를 못 읽는다).
- 스키마의 날짜(datePublished/dateModified/dateCreated)는 **반드시 `isoDateTime()`(`src/lib/schema.ts`)** 으로 감싼다.
  날짜만("2026-08-22") 넣으면 Search Console 이 "datetime 시간대 누락/값 오류"(Q&A 8건, 2026-08-29) 를 보낸다. 데이터 파일의 값은 날짜만 두고 페이지에서 변환.
- Product(/nas/model/*, /nas/buy/) 의 `review`·`aggregateRating` 누락 경고는 **실제 후기가 생기기 전엔 채우지 말 것**(지어낸 평점은 정책 위반). 권장 항목이라 노출엔 영향 없음.
- **Q&A 구조화 데이터(2026-11-14 변경)**: 문항 상세 `/qna/[slug]/` 는 `Article`, 분류 목록 `/qna/cat/` 만 `FAQPage`.
  QAPage 는 방문자가 답을 올리는 게시판용이라 쓰지 않는다(구글 요건 불일치, Codex 검토).
- **Q&A 날짜는 문항별·자동**: `scripts/gen-lastmod.mjs`(prebuild)가 git 이력에서 게시일(slug 가 처음 들어간 커밋)과
  수정일(qna.ts 문항 줄·qna-deep*.ts 심화 본문 중 마지막 변경)을 뽑아 `src/data/qna-dates.json` 에 쓴다. 손으로 날짜를 고치지 말 것.
  `qnaPublished`/`qnaModified` 상수는 얕은 클론일 때만 쓰는 대체값이다.
- **Q&A 통합(2026-11-14)**: 같은 뜻의 문항은 하나로 합치고 옛 주소는 `qnaRedirects`(qna.ts)에 적는다. 옛 `/qna/<slug>/` 는
  지연 0초 meta refresh + canonical 이동 페이지로 남는다(정적 사이트라 서버 301 불가). 지역 문항 11개(`qnaArea`)는
  `/nas/area/<지역>/` 페이지가 자주 묻는 질문 첫 항목과 "상담에서 자주 나오는 이야기"(qna-deep-2 의 `area-*`)로 보여 준다.
  새 문항을 넣기 전에 비슷한 질문이 이미 있는지 찾을 것(중복 3쌍이 있었다: 용량 늘리기·랜섬웨어·하드 고르기).

## GEO/AEO (AI 검색 인용 최적화) — 2026-08-24 적용
- `public/robots.txt` 는 AI 크롤러 30종을 명시 허용. **차단 추가 금지**(GEO 목적이 인용 유도).
- `public/llms.txt` / `public/llms-full.txt` 는 **손으로 고치지 말 것**. `scripts/gen-llms.mjs` 가
  `src/data/qna.ts` + 회사 사실 블록에서 생성하며, `package.json` 의 `prebuild` 로 매 빌드마다 재생성된다.
  문구를 바꾸려면 gen-llms.mjs 안의 `FACTS` / `SERVICES` / `DIFF` 상수를 고칠 것.
- 회사 엔티티는 `layout.tsx` 의 `@graph`(LocalBusiness + WebSite) **한 곳에서만** 선언한다.
  다른 페이지 스키마에서 회사를 가리킬 땐 `businessId`(`src/data/site.ts`)를 `@id` 로 참조.
  Organization 스키마를 따로 만들면 엔티티가 쪼개지므로 만들지 말 것.
- 위경도(`site.geo`)는 네이버 지역검색 API 실측값이다. **추측으로 바꾸지 말 것.**
- 즉답 블록은 `src/components/AnswerBlock.tsx` 사용(질문형 h2 + 결론부터 2~3문장 + 수치 칩).
  현재 `/nas` `/rental` `/support` 상단에 배치. 확인 안 된 수치는 절대 넣지 말 것.
- **OG/트위터 카드 이미지**는 `public/og.jpg`(1200x630). `scripts/gen-og.mjs` 로 만들어 **커밋해 둔 결과물**이며
  빌드 때 다시 만들지 않는다(한글 폰트가 있는 로컬에서만 실행). 문구·사진을 바꾸려면 그 스크립트를 고치고
  `node scripts/gen-og.mjs` 실행 후 결과 이미지를 함께 커밋할 것.
- **서비스·가격 구조화 데이터**는 `src/lib/schema.ts` 의 `serviceLd()` / `monthlyOffer()` 를 쓴다.
  서비스 `@id` 는 `serviceId("/nas/")` 형태이고 **`layout.tsx` 의 `serviceCatalog` 항목 id 와 반드시 같아야**
  하나의 엔티티로 합쳐진다. 같은 @id 를 여러 페이지에서 쓸 때 `url` 은 서비스 대표 페이지로 통일하고
  가격 페이지 같은 부속 화면은 `channelUrl` 로 넘긴다.
  금액을 고치면 **화면 배열과 스키마 양쪽**(`prices`/`packages` + `offers`)을 같이 고칠 것.
- **사이트맵 lastmod 는 git 커밋 날짜**다. `scripts/gen-lastmod.mjs` 가 prebuild 로 `src/data/lastmod.json` 을
  만든다. `new Date()` 로 되돌리지 말 것 - 하루 3번 도는 재빌드 크론 때문에 "전 페이지가 매일 수정됨"이 되어
  구글이 lastmod 를 통째로 무시한다. CI 는 `fetch-depth: 0` 이 필요하고, 얕은 클론이면 날짜를 비워
  사이트맵에서 lastmod 를 생략한다(틀린 날짜보다 없는 편이 낫다).
- 회사 `@id`(businessId)를 참조할 땐 **`{ "@id": businessId }` 만** 쓴다. `"@type": "Organization"` 을
  같이 붙이면 LocalBusiness 노드와 타입이 겹쳐 엔티티가 흐려진다.
- 자사 운영 사이트(hbsys.kr·에러코드)는 `site.owned` 에 모아 두고 `sameAs` 로 내보낸다. 새 사이트가 생기면 여기 추가.
  **882.kr 은 sameAs·Q&A·llms 등 일반 문구에는 넣지 않는다**(2026-10-05 사장님 "882.KR 은 필요 없다, 무조건 한별시스템.KR").
  **예외: 고객지원 → 드라이버(/support/drivers/) 페이지의 "한별 드라이버 센터(882.kr)" 카드와 딸깍P드라이버 다운로드 단추는 882.kr 로 연결한다**
  (2026-10-06 사장님 "드라이버 다운로드에 882.kr 로 연결하는 게 사라졌다, 다시 돌려줘"). 지우지 말 것. 설치기는 882 가 항상 최신판(`\\192.168.0.249\web\files\딸깍P드라이버.exe`)을
  내려주므로 이 리포에 exe 를 두지 않는다(10-05 에 두었던 v1.6.13 사본은 10-06 삭제). 그림 설명서 `public/download/ddalkkakp-driver-manual.pdf` 는 이 리포가 내려준다.
  빌드 뒤 `grep -rl "882\.kr" out` 결과는 support/drivers 관련 파일만이어야 한다.
  쇼츠 자료 페이지(옛 882.kr/guide/)는 `public/shorts/guide/` 에 둔다.
- **지도·플레이스 등재는 `site.listings`**(`src/data/site.ts`). 네이버 플레이스 1866521598 · 카카오맵 1828766417 은
  2026-09-01 실측으로 확인한 ID 다. `sameAs`(layout.tsx) 와 화면(푸터 "지도에서 보기", /contact/ 길찾기 버튼)이
  같은 값을 쓴다. **ID 를 추측해서 넣지 말 것** - 실제로 열어 업체명이 한별시스템인지 확인한 주소만 넣는다.
  당근 비즈프로필은 공개 웹 주소를 확인하지 못해 빠져 있다(내부 ID 2310438 로는 안 열린다).
- **페이지 갱신일은 `webPageLd()` + `<UpdatedAt />`**(`src/lib/schema.ts`, `src/components/UpdatedAt.tsx`).
  서비스·가격 페이지(/nas/ /nas/buy/ /nas/price/ /rental/ /rental/price/ /ai/ /network/)에 붙어 있다.
  `dateModified` 는 schema.org 상 CreativeWork 속성이라 Service·Product 에 직접 붙이지 않는다.
  대신 WebPage 노드에 싣고 `mainEntity` 로 그 페이지의 Service·Product `@id` 를 가리킨다.
  날짜는 **`lastmod.json`(git 커밋 날짜) 한 출처**에서만 읽는다. 하드코딩·`new Date()` 금지.
  사이트맵에만 필요한 동적 라우트(예 `/nas/model/`)는 `gen-lastmod.mjs` 의 `dynamicRoutes` 에 추가한다.
- 서비스 지역을 구·군 단위로 화면에 적은 페이지는 스키마 `areaServed` 도 같이 맞춘다.
  목록은 `schema.ts` 의 `daeguDistricts`(대구 7구 2군) / `gyeongbukCities` / `daeguGyeongbukServed` 한 곳에서 온다.
- 가격 페이지(`/rental/price/`·`/nas/price/`)는 "얼마"로 검색해 들어오는 핵심 페이지라 **푸터에서 전 페이지 링크**를 준다.
- **금액은 `src/data/synology.ts` 한 곳에만 적는다.** /nas/price/ 와 /nas/model/* 가 같이 읽는다.
  복합기 임대료는 `/rental/price/` 의 `prices` 배열과 그 페이지 스키마 `offers` 두 곳을 같이 고칠 것.
- **없는 사례·없는 수치를 만들어 넣지 말 것.** 구축사례는 원문 후기 링크가 있어야 하고,
  실적 수치(200곳/50건/300대/19년)는 `site.ts` 기준이며 임의로 부풀리지 않는다. 이게 무너지면
  E-E-A-T 와 AI 인용 신뢰도가 같이 무너진다.
- 지역 키워드는 "대구/달서구/성서공단/경북" + 서비스 조합으로 title·description·본문에 자연스럽게만.
  네이버 데이터랩 실측: **렌탈 > 임대**(4~14배), 나스(한글) > 시놀로지, 토너교체·랜공사·대구컴퓨터수리 강세.
  홈 타이틀에 "대구"를 넣은 이유는 동명의 서울 에어커튼 업체가 브랜드 단독 검색을 점유하기 때문.

## 표기 규칙
- 사용자에게 보이는 텍스트에 **em-dash(—)·en-dash(–) 금지**, 일반 하이픈(-)만 사용.
  외부에서 들어오는 문자열(블로거 RSS, news.json)은 `dedash()` (`src/lib/utils.ts`) 로 정리한다.

## 작업 자동 배포
`main` 브랜치 push 시 **GitHub Pages** 워크플로(`.github/workflows/deploy.yml`)가 자동 빌드·배포.
사용자에게 별도 배포 요청 불필요. (Vercel 아님)

관련: [[project_customer_center]] — 메모리에는 v0.1 정적 사이트 기록. 본 v0.3 Next.js로 완전 교체됨.

## 유튜브 (2026-08-26)
10편 기획안·대본이 `고객용사이트/유튜브-10편-기획안.md` 에 있다. 영상은 사장님이 직접 촬영.
영상 URL 이 생기면 각 서비스 페이지에 임베드 + `VideoObject` 스키마를 붙인다.
**영상이 없는 상태로 /video/ 같은 빈 페이지를 미리 만들지 말 것**(빈 페이지는 색인에 해가 된다).

## 네이버 블로그 이관 (2026-08-27) — /blog/<logNo>/ 286편
- **⭐2026-11-14 부터 사본은 기본 검색 제외**: `/blog/<logNo>/` 는 `noindex,follow` + 사이트맵 제외. 구글이 사본 161쪽을 "크롤링됨-색인 안 됨"으로 두고
  네이버는 홈까지 미색인이었다. 예외는 `src/data/naver-posts.ts` 의 `indexedBlogPosts`(서치콘솔 3개월 클릭 1회 이상 25편). 새로 가져오는 글은 자동 제외.
  robots.txt 로 /blog/ 를 막지 말 것(noindex 를 못 읽는다). /blog/ 목록 페이지는 색인 유지.
네이버 블로그 글 전체(2017~)를 본문·사진째 사이트에 둔다. 링크만 두면 검색어가 네이버로 가고, 사이트에 두면 한별시스템.kr 로 들어온다.
- `scripts/naver-list.mjs` 가 모바일 목록 API(`/api/blogs/hanbyeolsystem/post-list`)로 전체 글을 열거한다(RSS 는 최신 50편뿐).
- `scripts/naver-import.mjs` 가 글을 받아 `src/data/naver-posts.json` 을 만든다. **손으로 고치지 말 것.** 워크플로 `naver-import.yml` 이 하루 3번 새 글만 추가.
  - `--all` 전부 다시, `--only <logNo,...>` 특정 글만, `--redo-noimg` 사진 0장 글만 다시, `DEBUG=1` 로 사진 실패 사유 출력.
  - 사진 정책: 글당 앞 2장만 900px 로 저장(`public/blog-posts/<logNo>/`), 나머지는 네이버 CDN `?type=w966` 그대로(외부 referer 허용 실측). 전부 저장하면 저장소가 100MB 를 넘는다.
  - 본문 추출은 SmartEditor ONE → SmartEditor 2(`se_component_wrap`, 2017~18) → 구형 `post_ct` 순으로 시도. 2017년 글 대부분은 원래 사진이 없다.
  - **sharp 함정**: 같은 sharp 객체에 `.raw()` 를 부른 뒤 `.extract()` 하면 헤더 없는 raw 버퍼가 나와 "unsupported image format" 이 난다. `cropBands()` 는 판독용/자르기용 객체를 분리해 두었다. 되돌리지 말 것.
- 화면: `/blog/` 는 네이버 분류명(catLabel) 그대로 묶고, `/blog/[logNo]/` 는 BlogPosting + 빵부스러기 + 관련 비용 페이지·구축사례 링크 + 같은 분류 순환 4편.
- **구글 블로거 발행은 하루 4편**(`blogger-crosspost.yml`, 09:40/21:40 × 2편, `--all` 모드). 새 글 우선, 옛 글은 `published` 에 원래 날짜. 한꺼번에 수백 편 올리면 블로거 스팸 판정 위험. dispatch 입력 `backfill=all` 은 비상용 일괄 발행.
- **블로거 점검·정리는 `scripts/blogger-audit.mjs`**(2026-09-07). 워크플로 `blogger-audit.yml` 을 수동 실행(mode=report|fix)하거나,
  커밋 **제목**에 `[blogger-audit]`(점검만) / `[blogger-audit fix]`(정리) 를 넣어 push 하면 돈다. 보고서는 실행 요약(Step Summary)과 아티팩트.
  찾는 것: 중복(같은 네이버 원본·같은 뉴스 원문·같은 제목) · 깨진 글(본문 없음·죽은 사진·푸터 없음·라벨 없음) · 상태파일 불일치.
  fix 는 중복 삭제, 네이버 원본이 있는 글은 본문을 다시 받아 갱신(발행일 유지), 원본 없는 글은 살아있는 사진 주소로만 교체. 원본을 못 찾는 글(다른 도구로 올린 글)은 손대지 않는다.
  - **`blogfiles.pstatic.net` 사진(움직이는 배너 GIF)은 블로거에서 403** 이다(실측 50장, postfiles 도 403). `naver-body.fixPstaticUrl` 이 `mblogthumb-phinf.pstatic.net?type=w966` 으로 바꾼다(사이트 가져오기와 같은 호스트). 되돌리지 말 것.
  - 네이버 본문 추출은 `scripts/naver-body.mjs` 한 곳(naver-to-blogger·blogger-audit 공용).
  - 크로스포스트 state 커밋은 `pull --rebase` 뒤 push. 예전엔 다른 워크플로가 먼저 push 하면 기록이 사라져 같은 글이 또 올라갔다.

## 영문 거울 도메인 hanbyeolsystem.kr (2026-08-27)
- claude.ai 등 한글 도메인을 못 읽는 AI 도구용. 리포 `hanbyeolsystem/hanbyeolsystem-kr` 의 워크플로가 **이 리포를 그대로 빌드**해 Pages 로 올린다(하루 3번 + 수동). 소스는 여기 하나뿐.
- 거울은 전 페이지 `noindex, follow` + 사이트맵 없음 + canonical 은 한별시스템.kr 그대로 → 검색 점수는 원본에만. **대표 주소를 바꾸는 게 아니다.** 사이트맵·스키마·서치콘솔은 계속 한별시스템.kr.
- 빌드가 깨지면 거울도 같이 깨진다. `npm run build` 통과가 곧 거울 배포 조건.

## 사람글 규칙 (2026-09-12 사장님 지시 "AI스러움 제거")
- 이 사이트의 모든 본문·제목·버튼 문구는 `클로드코드공부/글쓰기규칙/사람글_규칙.md` 를 따른다(금지어·숫자 2개·입니다 3연속 금지·60자 문장·이모지 0·대시 금지).
- 커밋 전 게이트: `PYTHONUTF8=1 python ../../글쓰기규칙/ai_tell_check.py src --fail 8`. 문항 단위 점검은 `--entries src/data/qna.ts`.
- 데이터 파일 문체를 고칠 때는 `PYTHONUTF8=1 python ../../글쓰기규칙/fact_guard.py src/data/<파일>` 로 숫자·모델명·구조가 그대로인지 확인한다(HEAD 대비).
- 블로거 발행 스크립트(news-to-blogger·qna-to-blogger)의 꼬리말도 같은 규칙. 기존 글 일괄 수정은 `news-to-blogger.mjs --fix-text`(Actions news-daily.yml 의 fix_text 입력).

## 헤더 메뉴·첫 화면 (2026-09-15 첫 화면 점검 뒤 정리, 되돌리지 말 것)
- 헤더 메뉴는 `src/data/site.ts` 의 `nav` 한 곳. **4묶음**(서비스▾ · 구축사례 · Q&A·가이드▾ · 고객지원▾) + 오른쪽 전화 + [견적 문의]. 예전 14개 한 줄(13px)로 되돌리지 말 것. PC 첫 화면에서 누를 것이 21개(헤더 18)였고 사장님이 "복잡하다"고 했다.
- 새 페이지를 헤더에 바로 올리지 말고 묶음 안(items)에 넣는다. 묶음 항목의 desc 는 한 줄 설명.
- 헤더에서 뺀 회사소개·새소식·블로그·커뮤니티와 즐겨찾기(`BookmarkButton`, 서비스워커 등록 포함)·다크모드는 **푸터 아래 줄**에 있다.
- 첫 화면(Hero): 작은 제목 "대구·경북 기업 전산 18년", 버튼은 전화 + 견적·방문 상담, 원격지원은 버튼 아래 작은 링크. **폰·태블릿(lg 미만)은 본문 버튼을 숨기고 하단 고정 바(MobileBar)가 전화·원격지원·견적을 맡는다.** 본문 버튼을 다시 폰에 보이게 하면 같은 버튼이 두 벌이 된다.
- 근거 보고서: `고객용사이트/첫화면점검-2026-09-15/첫화면_메뉴_점검.md`

## 문의 게시판 (2026-12-15, 사장님 "견적·AS·일반 문의를 한 게시판에서")
- 손님 화면 `/support/inquiry/`(글목록 · `?no=` 글 보기 · `?write=1&kind=quote|as|general` 글쓰기), 견적(`/support/quote/`)·AS(`/support/as/`) 페이지 폼도 같은 글쓰기(`components/InquiryForm.tsx`, 분류만 미리 고름). 검색 제외(noindex, 사이트맵 없음).
- 사장님 답변 화면 `/support/inquiry/admin/?no=` - 종합관리툴 관리자 계정 로그인. 카톡 링크가 카카오 앱 등록 도메인(이 사이트)에서만 열려서 종합관리툴이 아니라 여기에 둔다.
- 서버: 함수 `inquiry`(`supabase/functions/inquiry/index.ts`, `--no-verify-jwt`), 표 `hb_inquiries`·`hb_inquiry_replies`(RLS 정책 없음 = 함수만). 분류 3개는 함수 KINDS·표 check·`src/lib/inquiry.ts` KINDS 세 곳이 같아야 한다.
- **새 글은 접수관리툴(orders)에도 접수로 들어간다**(2026-12-16 사장님 지시): 상태 접수, 접수자 "홈페이지", 제품 "홈페이지 견적문의/AS문의/일반문의", 번호는 asms-web/order-new.html 과 같은 방식(seq_no 최대+1, YYMMDD-n). hb_inquiries.order_seq 로 이어 묻기를 그 접수 요청 내용(cu_want) 끝에 붙인다. 고객관리(customers)에는 넣지 않는다.
- **광고 의심 글**(2026-12-16 사장님 지시): 함수 `AD` 정규식(상위노출·체험단·SEO·대출·텔레그램 등)에 걸리면 비밀글로 돌리고, 접수관리툴엔 안 넣고, 카톡·슬랙 알림 맨 앞에 "⚠ 광고 의심"을 붙이고, hb_inquiries.ad_word 에 걸린 말을 남긴다(관리자 목록에 빨간 "광고 의심"). 지우는 건 사장님. 슬롯·트래픽·링크·"광고"·"홍보" 낱말 하나는 NAS·프린터 손님도 쓰므로 넣지 않는다.
- 게시판 이전(2026-12-15 전) 옛 상담 폼 문의 4건은 슬랙 #한별-ai 에서 옮겨 1~4번(비밀글, 원래 날짜, 아무도 모르는 비밀번호, 이메일 없음)으로 넣었다. 접수관리툴엔 안 넣었다.
- 새 글·이어 묻기 → 사장님 카톡 + 슬랙(메일 끔), 카톡에 접수번호도 적는다. 답변 → 손님이 이메일을 남겼으면 "답변이 달렸습니다" 메일(내용 없이 링크만). 비밀번호는 PBKDF2, 5번 틀리면 10분 잠금, 같은 IP 1분 1건·하루 10건, 1년 지난 글은 pg_cron `hb-inquiry-expire` 가 지운다.
- 카톡 토큰 유지 cron `hb-kakao-keepalive` 도 inquiry 함수를 부른다. 옛 `contact-to-slack` 은 사이트가 더 이상 부르지 않는다(2단계에서 지움).

## 웹 푸시 알림 (2026-09-29, 외부 유료 서비스 없음)
- 손님: 홈 6초 뒤 `components/PushOptIn.tsx` 카드 → [알림 받기]에서만 브라우저 권한 창 → `lib/push.ts` 가 `public/sw.js` 등록·구독 → 함수 `/subscribe`. [괜찮아요]는 14일 숨김. 아이폰은 홈 화면에 추가한 앱에서만 뜬다.
- 서버: Supabase 함수 `web-push`(jrzesjgyrvgvwazfajec, `--no-verify-jwt`, `npm:web-push`). 소스 `supabase/functions/web-push/index.ts`, 표 `supabase/migrations/20260929_webpush.sql`(RLS 정책 없음 = 함수만).
  `/key` 공개키 · `/subscribe` 공개(endpoint UNIQUE, 푸시 서비스 호스트만 허용) · `/stats`·`/send` 는 종합관리툴 관리자 토큰만. 404·410 구독은 발송 때 자동 삭제.
- VAPID 키: `supabase/functions/web-push/.env`(git 제외, 여기가 유일한 사본) → `npx -y supabase@latest secrets set --env-file supabase/functions/web-push/.env --project-ref jrzesjgyrvgvwazfajec`. **키를 바꾸면 기존 구독자 전원이 다시 허용해야 한다.**
- 발송 화면: 종합관리툴 > 광고자동화 아래 **웹푸시 알림**(`한별시스템\임대관리\web-push\index.html`).
- `sw.js` 의 fetch 통과 핸들러는 PWA 설치 조건용이라 지우지 말 것.

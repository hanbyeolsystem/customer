// 회사 엔티티(LocalBusiness) 구조화 데이터.
//  - business : 모든 페이지에 같은 덩어리 하나(layout.tsx). 이름·전화·주소·좌표·영업시간·sameAs·사업자번호 등. 약 4KB.
//  - serviceCatalogLd : 대표 화면(홈·회사소개·연락처)에만. 서비스 10종 설명(7KB)이라 전 페이지에 싣지 않는다.
//    (2026-09-18 에 한 번 나눴다가 회사 정보까지 둘로 쪼개진 것을 2026-12-12 에 회사 노드 하나로 다시 합쳤다)
//
// 서비스 @id 는 각 서비스 페이지의 serviceLd() 선언과 반드시 일치시킬 것(하나의 엔티티로 합쳐진다).
import { businessId, site } from "@/data/site";
import { daeguGyeongbukServed, serviceId } from "@/lib/schema";
import { BUY_FROM, bodyLow, won } from "@/data/synology";

export const BUSINESS_ID = businessId;
const WEBSITE_ID = `${site.url}/#website`;

// 한별시스템이 실제로 제공하는 서비스 (구글 비즈니스 프로필 서비스 목록과 동일 범위)
const serviceCatalog = [
  // alt: 검색·AI 가 쓰는 한글 표기("나스")와 지역어. "대구 나스"는 화장품·상호와 겹치는 다의어라 서비스명에 명시한다.
  { id: serviceId("/nas/"), url: `${site.url}/nas/`, name: "기업용 NAS 구축·데이터 백업", alt: ["대구 나스 구축", "대구 NAS 설치", "대구 나스 업체"], desc: "시놀로지 NAS 설치, RAID 설계, 3-2-1 백업 구성, 랜섬웨어 대비, VPN 원격접속. 구축 실적 100건 이상." },
  { id: serviceId("/nas/buy/"), url: `${site.url}/nas/buy/`, name: "시놀로지 NAS 판매·납품", alt: ["대구 나스 판매", "대구 시놀로지 나스 구매"], desc: `시놀로지 공식 대리점 정품 NAS 판매. 1베이 DS124부터 12베이 DS2422+까지 본체 ${won(bodyLow)}부터, 사무실 표준 구성은 하드디스크와 출장 설치·설정교육까지 ${won(BUY_FROM)}부터(VAT 별도). 대구·경북 직접 납품·설치.` },
  { id: serviceId("/rental/"), url: `${site.url}/rental/`, name: "복합기·프린터 렌탈(임대)", desc: "흑백 복사기 월 7만원부터, 컬러 복사기 월 10만원부터(VAT 별도). 월 정액에 토너 등 소모품, 부품 교체, 출장 수리, 분기 정기점검 포함. 설치·운영 300대 이상." },
  { id: serviceId("/support/"), url: `${site.url}/support/`, name: "기업 전산 유지관리", desc: "컴퓨터·복합기·NAS·네트워크를 한 회사가 통합 관리하는 올인원 전산 유지보수. 관리 고객사 500곳 이상." },
  { id: serviceId("/support/pc-repair/"), url: `${site.url}/support/pc-repair/`, name: "컴퓨터 출장 수리", alt: ["대구 컴퓨터 수리", "달서구 컴퓨터 수리", "성서공단 컴퓨터 출장 수리"], desc: "대구 달서구·성서공단 사무실 컴퓨터 출장 수리. 부팅 불량, 속도 저하, 블루스크린, 하드 교체와 SSD 이전. 대구 전역 방문 수리, 출장비 30,000원(유지관리·렌탈 거래처는 없음), 윈도우 재설치 50,000원." },
  { id: serviceId("/support/printer-repair/"), url: `${site.url}/support/printer-repair/`, name: "프린터·복합기 수리", alt: ["대구 프린터 수리", "대구 복합기 수리", "대구 브라더 서비스센터", "대구 교세라 서비스센터"], desc: "브라더코리아·교세라 서비스센터이자 공식 대리점. 브라더 프린터는 2011년부터 수리, 기본 부품 보유. 잉크흡수제·헤드 교체, 토너·드럼 초기화, 복합기 출장 수리." },
  { id: serviceId("/rental/pc/"), url: `${site.url}/rental/pc/`, name: "사무용 컴퓨터 렌탈(임대)", alt: ["대구 컴퓨터 렌탈", "대구 컴퓨터 임대", "대구 PC 임대", "사무용 PC 렌탈"], desc: "사무실 전용 컴퓨터 렌탈. 데스크탑+모니터 세트 월 40,000원부터(VAT 별도). 업무에 맞춘 조립형 PC 사양, 설치·초기 세팅 방문, 고장 수리 포함." },
  { id: serviceId("/network/"), url: `${site.url}/network/`, name: "사무실 네트워크·랜공사·데이터 백업 구축", desc: "CAT6 이상 랜 배선 시공, 공유기·스위치 구성, 서버·NAS 설치, 공유 폴더와 권한 설정, 3-2-1 데이터 백업 구축, VPN 원격접속, 인터넷 장애 진단까지 한 회사에서 시공. 대구·경북 중심 50개사 이상 실적." },
  { id: serviceId("/ai/"), url: `${site.url}/ai/`, name: "사내 AI 도입(온프레미스 LLM)·데이터 관리 컨설팅", desc: "회사 자료를 외부로 내보내지 않고 사내 NAS 안에서 AI가 검색·요약하도록 구성한다. 한별시스템이 자사 NAS(Ryzen V1500B·4GB)에서 로컬 LLM 컨테이너를 2026년 8월부터 직접 운영하며 검증한 방식이며, 고객사는 상담·파일럿 단계로 진행한다." },
  { id: `${site.url}/#web-service`, url: site.url, name: "홈페이지 제작·관리", desc: "검색과 AI 검색 노출을 고려한 기업 홈페이지 설계·제작·유지관리." },
];

// 국내 번호를 국제 표기로(053-588-7119 → +82-53-588-7119). 구글 업체 정보 권장 형식.
const intl = (tel: string) => `+82-${tel.slice(1)}`;

// 서비스 목록은 따로 떼어 둔 노드다. 회사 노드는 @id 로만 가리킨다(전 페이지에 7KB 를 싣지 않으려고).
const CATALOG_ID = `${site.url}/#services`;

// 회사 노드 하나(2026-12-12 구글 AI 점검 반영). 예전엔 전 페이지 NAP 조각과 홈·회사소개·연락처 3쪽 상세 조각으로
// 나뉘어 sameAs·영업시간 세부·사업자번호가 3쪽에만 있었다. 이제 모든 페이지에 같은 덩어리가 나간다.
const business = {
  "@type": "LocalBusiness",
  "@id": BUSINESS_ID,
  name: site.name,
  // 영문 상호는 화면(꼬리말)과 같은 표기 하나
  alternateName: [site.nameEn, "대구 한별시스템"],
  description: site.description,
  url: site.url,
  // 대표 전화는 하나. 출장 중 대표번호를 못 받을 때 쓰는 휴대전화는 contactPoint 로 둔다.
  telephone: intl(site.phone.main),
  contactPoint: {
    "@type": "ContactPoint",
    telephone: intl(site.phone.mobile),
    contactType: "customer service",
    areaServed: "KR",
    availableLanguage: "ko",
  },
  email: site.email,
  // 리치 검색결과 테스트(2026-08-29) 권장 항목. 월 임대 3만원부터 NAS 구축 300만원대까지(사이트 게시가 기준).
  priceRange: "₩30,000 - ₩3,000,000",
  // logo 는 icon-512.png(PNG) 그대로 둔다 - 구글 로고 슬롯은 PNG 가 가장 안전하다.
  logo: `${site.url}/icons/icon-512.png`,
  // 실사만: 달서구 매장 앞 간판 사진, 한별시스템이 설치한 RS2421+ 랙(성운대 사례)
  image: [`${site.url}/blog-assets/brand-store-01.jpg`, `${site.url}/hero/server-rack.jpg`],
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.streetOnly,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: "KR",
  },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.social.googleMaps,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  // 동명 업체와 구분되는 법적 식별자 (사업자등록번호)
  taxID: site.address.bizNo,
  identifier: { "@type": "PropertyValue", name: "사업자등록번호", value: site.address.bizNo },
  founder: { "@type": "Person", name: site.address.ceo },
  foundingDate: site.foundingDate,
  foundingLocation: { "@type": "Place", name: "대구광역시 달서구 성서공단" },
  slogan: "전산은 전화 한 통",
  sameAs: [
    site.social.naverBlog,
    site.social.smartstore,
    site.social.blog,
    site.social.instagramBiz,
    site.social.instagram,
    site.social.threads,
    site.social.googleMaps,
    // 지도·플레이스 등재(네이버·카카오). 구글 지도와 함께 세 지도에서 같은 회사로 묶인다.
    site.listings.naverPlace,
    site.listings.kakaoPlace,
    site.listings.daangnProfile,
    // 한별시스템이 직접 운영하는 다른 사이트들. 같은 회사임을 검색·AI 가 알게 한다.
    ...site.owned,
  ],
  // 서비스 지역: 대구 7구 2군 + 경북 시군 + 경남(창원·마산·창녕) 을 시군 단위로(schema.ts 한 곳). 전국은 1영업일 대응.
  areaServed: [
    { "@type": "AdministrativeArea", name: "대구광역시 달서구" },
    { "@type": "Place", name: "성서공단" },
    ...daeguGyeongbukServed,
    { "@type": "Country", name: "대한민국" },
  ],
  knowsAbout: [
    "기업 데이터 관리", "사내 AI 구축", "온프레미스 LLM", "RAG 문서검색", "Ollama",
    "NAS 구축", "시놀로지 NAS", "데이터 백업", "랜섬웨어 대응", "복합기 렌탈",
    "프린터 임대", "토너 교체", "컴퓨터 수리", "데이터 복구", "사무실 네트워크",
    "랜공사", "데이터 백업 구축", "공유 폴더 설정", "파일 서버 구축", "VPN 원격접속",
    "기업 IT 유지관리", "홈페이지 제작",
  ],
  hasOfferCatalog: { "@id": CATALOG_ID },
};

// GEO/AEO: AI·검색엔진이 회사 정보를 "확인된 사실"로 읽게 하는 구조화 데이터. layout.tsx 가 모든 페이지에 싣는다.
// Organization 을 따로 두면 같은 회사가 두 엔티티로 쪼개지므로 만들지 않는다.
// 다른 페이지(QAPage 등)에서 author 를 쓸 때는 BUSINESS_ID 를 참조할 것.
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    business,
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: site.url,
      name: site.name,
      // 구글 검색결과 사이트 이름 후보. 동명 업체가 많아 지역·도메인 표기를 같이 준다
      alternateName: ["대구 한별시스템", site.nameEn, "한별시스템.kr"],
      description: site.description,
      inLanguage: "ko-KR",
      publisher: { "@id": BUSINESS_ID },
    },
  ],
};

// 서비스 목록(대표 화면 홈·회사소개·연락처에만). 회사 노드의 hasOfferCatalog 가 이 @id 를 가리킨다.
// 회사 노드가 아니라 목록 노드라서 회사 정보가 두 조각으로 나뉘지 않는다.
export const serviceCatalogLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  "@id": CATALOG_ID,
  name: "한별시스템 서비스",
  itemListElement: serviceCatalog.map((s) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      "@id": s.id,
      url: s.url,
      name: s.name,
      ...(s.alt ? { alternateName: s.alt } : {}),
      description: s.desc,
      provider: { "@id": BUSINESS_ID },
      areaServed: [
        { "@type": "City", name: "대구광역시" },
        { "@type": "AdministrativeArea", name: "경상북도" },
        { "@type": "AdministrativeArea", name: "경상남도" },
      ],
    },
  })),
};

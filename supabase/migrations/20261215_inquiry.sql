-- 한별시스템.kr 문의 게시판 (2026-12-15)
-- 화면은 표에 직접 닿지 않는다. RLS 켜고 정책 없음 = service_role(함수 inquiry)만 읽고 쓴다.
-- 연락처·이메일·비밀번호 해시는 함수가 밖으로 내보내지 않는다(관리자 화면 제외, 해시는 관리자에게도 안 나감).

create table if not exists public.hb_inquiries (
  no bigint generated always as identity primary key,
  kind text not null check (kind in ('견적문의', 'AS문의', '일반문의')), -- 한 게시판에서 고른다(사장님 2026-12-15)
  title text not null check (char_length(title) between 2 and 100),
  body text not null check (char_length(body) between 2 and 3000),
  name text not null check (char_length(name) between 1 and 30),
  company text check (char_length(company) <= 60),
  phone text not null check (char_length(phone) between 7 and 30),
  email text check (char_length(email) <= 100),
  is_secret boolean not null default true,
  pw_hash text not null,
  status text not null default 'wait' check (status in ('wait', 'done')),
  fail_count int not null default 0,
  locked_until timestamptz,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hb_inquiry_replies (
  id bigint generated always as identity primary key,
  inquiry_no bigint not null references public.hb_inquiries (no) on delete cascade,
  author text not null check (author in ('admin', 'customer')),
  body text not null check (char_length(body) between 1 and 3000),
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists hb_inquiry_replies_no on public.hb_inquiry_replies (inquiry_no, id);
create index if not exists hb_inquiries_ip on public.hb_inquiries (ip_hash, created_at);
create index if not exists hb_inquiry_replies_ip on public.hb_inquiry_replies (ip_hash, created_at);

alter table public.hb_inquiries enable row level security;
alter table public.hb_inquiry_replies enable row level security;
revoke all on public.hb_inquiries, public.hb_inquiry_replies from anon, authenticated;

-- 개인정보처리방침 "처리 후 1년": 마지막 글·답변 뒤 1년이 지나면 지운다(답변은 cascade). 03:27 KST
select cron.schedule('hb-inquiry-expire', '27 18 * * *',
  $$delete from public.hb_inquiries where updated_at < now() - interval '1 year'$$);

-- 카톡 토큰 유지(매일 03:17 KST)를 옛 contact-to-slack 에서 inquiry 함수로 옮긴다. 사이트는 더 이상 contact-to-slack 을 부르지 않는다.
select cron.schedule('hb-kakao-keepalive', '17 18 * * *',
  $$select net.http_post(url := 'https://jrzesjgyrvgvwazfajec.supabase.co/functions/v1/inquiry', body := '{"action":"keepalive"}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb)$$);

-- 2026-12-16 새 글을 접수관리툴(orders)에도 접수로 넣는다(사장님 "접수관리툴에서 바로 확인"). 그 번호를 기억해 이어 묻기를 붙인다.
alter table public.hb_inquiries add column if not exists order_seq integer;
-- 2026-12-16 광고 의심 글: 걸린 말을 남긴다(관리자 목록에 "광고 의심" 표시). 빈칸이면 보통 글
alter table public.hb_inquiries add column if not exists ad_word text;

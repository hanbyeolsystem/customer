import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import nodemailer from "npm:nodemailer@6.9.16";

// 한별시스템.kr 문의 게시판 (2026-12-15). 화면은 표에 직접 닿지 않고 이 함수만 거친다.
// 배포: npx -y supabase@latest functions deploy inquiry --project-ref jrzesjgyrvgvwazfajec --use-api --no-verify-jwt
// 표:   hb_inquiries · hb_inquiry_replies (supabase/migrations/20261215_inquiry.sql, RLS 정책 없음 = service_role 만)
// 화면: /support/inquiry/ (손님) · /support/inquiry/admin/ (사장님, 종합관리툴 관리자 로그인)
//
// POST { action, ... }
//   list      { page }                    공개. 비밀글은 제목을 가리고 이름은 가운데를 가린다. 연락처·이메일은 안 나간다
//   write     { kind,title,body,name,company,phone,email,secret,pw,agree,website }  공개. 새 글 → 접수관리툴(orders) 접수 + 슬랙 + 카톡 (광고 의심 글은 접수 안 하고 알림에 표시)
//   read      { no, pw? }                 공개. 비밀글은 pw 필요, 같은 글에 5번 틀리면 10분 잠금
//   reply     { no, pw, body }            공개. 손님이 이어 묻기(쓴 사람 확인용 pw) → 그 접수 요청 내용에 붙임 + 슬랙 + 카톡, 상태는 다시 답변 대기
//   admin_list / admin_count / admin_get {no} / answer {no,body} / remove {no}   종합관리툴 관리자 토큰(Bearer)만.
//             admin_count = 답변 대기 수, 종합관리툴(totalas asms.html) 메뉴 빨간 배지
//             answer 는 손님이 이메일을 남겼으면 "답변이 달렸습니다" 메일(내용은 안 넣음, 이메일은 확인 안 된 주소라서)
//   keepalive                             pg_cron hb-kakao-keepalive 가 매일 1번. 카톡 토큰 만료 방지
// 비밀값: SLACK_WEBHOOK_URL / SMTP_HOST·SMTP_PORT·SMTP_USER·SMTP_PASS / KAKAO_REST_KEY·KAKAO_CLIENT_SECRET
// 사장님 새 글 알림은 카톡 + 슬랙만(메일은 끔, 2026-12-15 결정).

const env = (k: string) => Deno.env.get(k) ?? "";
const SB_URL = env("SUPABASE_URL");
const SERVICE_KEY = env("SUPABASE_SERVICE_ROLE_KEY");
const SLACK_WEBHOOK_URL = env("SLACK_WEBHOOK_URL");
const SMTP_USER = env("SMTP_USER");
const SMTP_PASS = env("SMTP_PASS");
const KAKAO_REST_KEY = env("KAKAO_REST_KEY");
const KAKAO_CLIENT_SECRET = env("KAKAO_CLIENT_SECRET");
const SITE = "https://xn--bm3bm1i1e348cgwe.kr"; // 한별시스템.kr. 카카오 앱 웹 도메인에 등록된 주소라 카톡 링크가 열린다
const PHONE = "053-588-7119";
const KINDS = ["견적문의", "AS문의", "일반문의"]; // 한 게시판에서 고른다. 표 check 와 같이 고칠 것
const PAGE = 20;
// 광고·스팸 글에 자주 나오는 말(2026-12-16 사장님 "광고 글은 알려줘"). 걸리면 비밀글로 돌리고 접수관리툴엔 안 넣고
// 알림에 "광고 의심"을 붙인다. 지우는 건 사장님이. 슬롯·트래픽·링크 하나는 NAS·견적 손님도 쓰는 말이라 넣지 않았다
const AD = /open\.kakao|t\.me\/|bit\.ly|텔레그램|오픈\s?채팅|상위\s?노출|체험단|바이럴|백링크|\bseo\b|검색\s?(순위|최적화)|마케팅\s?(대행|제안|서비스|전문)|(광고|홍보|제휴)\s?(대행|제안|협업|문의드|진행해)|블로그\s?(배포|원고|포스팅|대행)|리뷰\s?(작업|대행)|(플레이스|키워드)\s?(순위|작업)|대출|카지노|토토사이트|바카라|부업|고수익|리딩방/i;
const adWord = (s: string) => s.match(AD)?.[0] ?? "";
const WAIT = 8_000; // 바깥 요청 대기 한도. 없으면 슬랙·카톡이 멈출 때 손님 화면도 같이 멈춘다

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

/** 손님에게 보여 줄 수 있는 실패. code 는 화면이 한국어 문구로 바꾼다(src/lib/inquiry.ts) */
class Fail extends Error {
  constructor(public code: string, public status = 400) {
    super(code);
  }
}

type Row = {
  no: number; kind: string; title: string; body: string; name: string; company: string | null;
  phone: string; email: string | null; is_secret: boolean; pw_hash: string; status: string;
  fail_count: number; locked_until: string | null; created_at: string; updated_at: string; order_seq: number | null;
  ad_word: string | null;
};

async function rest(method: string, path: string, body?: unknown, extra: Record<string, string> = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: SERVICE_KEY, authorization: `Bearer ${SERVICE_KEY}`, "content-type": "application/json", ...extra },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(WAIT),
  });
  if (!r.ok) throw new Error(`DB ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const mask = (n: string) => {
  const c = [...n];
  return c.length < 2 ? n : c.length === 2 ? c[0] + "*" : c[0] + "*".repeat(c.length - 2) + c[c.length - 1];
};
const no_ = (v: unknown) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new Fail("not_found", 404);
  return n;
};

async function getRow(no: number): Promise<Row> {
  const rows = await rest("GET", `hb_inquiries?no=eq.${no}&select=*`);
  if (!rows?.[0]) throw new Fail("not_found", 404);
  return rows[0];
}

const replies = (no: number) =>
  rest("GET", `hb_inquiry_replies?inquiry_no=eq.${no}&select=author,body,created_at&order=id.asc`).then(
    (rs: { author: string; body: string; created_at: string }[]) => rs.map((r) => ({ by: r.author, body: r.body, date: r.created_at })),
  );

// ---------- 비밀번호 (PBKDF2, 원래 비밀번호는 어디에도 안 남는다) ----------
const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));

async function pbkdf2(pw: string, salt: Uint8Array, iter: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, key, 256));
}

async function hashPw(pw: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$100000$${b64(salt)}$${b64(await pbkdf2(pw, salt, 100_000))}`;
}

async function samePw(pw: string, stored: string) {
  const [, iter, s, h] = stored.split("$");
  const got = b64(await pbkdf2(pw, Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), Number(iter)));
  let d = got.length ^ h.length;
  for (let i = 0; i < Math.min(got.length, h.length); i++) d |= got.charCodeAt(i) ^ h.charCodeAt(i);
  return d === 0;
}

/** 맞으면 통과. 틀리면 횟수를 올리고 5번째에 10분 잠근다 */
async function checkPw(row: Row, pw: string) {
  if (row.locked_until && Date.parse(row.locked_until) > Date.now()) throw new Fail("locked", 423);
  if (!pw) throw new Fail("need_pw", 401);
  if (await samePw(pw, row.pw_hash)) {
    if (row.fail_count) await rest("PATCH", `hb_inquiries?no=eq.${row.no}`, { fail_count: 0 });
    return;
  }
  const n = row.fail_count + 1;
  const lock = n >= 5;
  await rest("PATCH", `hb_inquiries?no=eq.${row.no}`,
    lock ? { fail_count: 0, locked_until: new Date(Date.now() + 600_000).toISOString() } : { fail_count: n });
  throw new Fail(lock ? "locked" : "wrong_pw", lock ? 423 : 403);
}

// ---------- 도배 막기: 같은 곳에서 1분에 1건, 하루 10건(새 글 + 이어 묻기 합쳐서) ----------
async function ipHash(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  if (!ip) return "";
  const d = await crypto.subtle.digest("SHA-256", enc.encode(ip + SERVICE_KEY)); // IP 원문은 저장하지 않는다
  return b64(new Uint8Array(d)).slice(0, 24);
}

async function rateLimit(ip: string) {
  if (!ip) return; // shortcut: IP 를 못 읽으면 막지 않는다(모두를 같은 곳으로 묶게 되므로). 숨은 칸만 남는다
  const q = `ip_hash=eq.${encodeURIComponent(ip)}&created_at=gte.${encodeURIComponent(new Date(Date.now() - 86400_000).toISOString())}&select=created_at`;
  const [a, b] = await Promise.all([rest("GET", `hb_inquiries?${q}`), rest("GET", `hb_inquiry_replies?${q}`)]);
  const times = [...a, ...b].map((r: { created_at: string }) => Date.parse(r.created_at));
  if (times.length >= 10) throw new Fail("too_many", 429);
  if (times.some((t) => Date.now() - t < 60_000)) throw new Fail("too_fast", 429);
}

// ---------- 관리자 (web-push 함수와 같은 확인) ----------
async function adminName(req: Request): Promise<string | null> {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const u = await fetch(`${SB_URL}/auth/v1/user`, {
    headers: { apikey: SERVICE_KEY, authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(WAIT),
  });
  if (!u.ok) return null;
  const user = await u.json();
  if (!user?.id) return null;
  const rows = await rest("GET", `rental_user_profiles?user_id=eq.${user.id}&select=role,active,full_name,display_id`);
  const p = rows?.[0];
  if (!p || p.role !== "admin" || p.active === false) return null;
  return p.full_name || p.display_id || "관리자";
}

// ---------- 카톡 (나에게 보내기). 토큰은 표 hb_kakao_token ----------
type KakaoToken = { refresh_token: string; access_token: string | null; access_expires_at: string | null; refresh_expires_at: string | null };
const TOKEN_PATH = "hb_kakao_token?id=eq.1";

async function refreshToken(t: KakaoToken): Promise<KakaoToken> {
  const form = new URLSearchParams({ grant_type: "refresh_token", client_id: KAKAO_REST_KEY, refresh_token: t.refresh_token });
  if (KAKAO_CLIENT_SECRET) form.set("client_secret", KAKAO_CLIENT_SECRET);
  const r = await fetch("https://kauth.kakao.com/oauth/token", { method: "POST", body: form, signal: AbortSignal.timeout(WAIT) });
  const d = await r.json().catch(() => ({}));
  if (!d.access_token) throw new Error(`카톡 토큰 갱신 실패(${d.error ?? r.status}), 다시 연결 필요`);
  const now = Date.now();
  const patch: Partial<KakaoToken> = { access_token: d.access_token, access_expires_at: new Date(now + d.expires_in * 1000).toISOString() };
  // 새 refresh_token 은 남은 기간이 1달 미만일 때만 온다. 그때 저장하지 않으면 2달 뒤 끊긴다.
  if (d.refresh_token) {
    patch.refresh_token = d.refresh_token;
    patch.refresh_expires_at = new Date(now + d.refresh_token_expires_in * 1000).toISOString();
  }
  await rest("PATCH", TOKEN_PATH, { ...patch, updated_at: new Date(now).toISOString() });
  return { ...t, ...patch };
}

async function sendKakao(text: string, path: string) {
  if (!KAKAO_REST_KEY) throw new Error("카톡 설정 전");
  let t: KakaoToken | undefined = (await rest("GET", TOKEN_PATH))?.[0];
  if (!t) throw new Error("카톡 연결 전");
  if (!t.access_token || Date.parse(t.access_expires_at ?? "") < Date.now() + 60_000) t = await refreshToken(t);
  const url = SITE + path;
  const tpl = {
    object_type: "text",
    text: text.length > 200 ? text.slice(0, 199) + "…" : text, // 카카오 텍스트 최대 200자
    link: { web_url: url, mobile_web_url: url },
    button_title: "답변하러 가기",
  };
  const r = await fetch("https://kapi.kakao.com/v2/api/talk/memo/default/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${t.access_token}` },
    body: new URLSearchParams({ template_object: JSON.stringify(tpl) }),
    signal: AbortSignal.timeout(WAIT),
  });
  if (!r.ok) throw new Error(`카톡 발송 실패 ${r.status}`);
}

async function keepalive() {
  const t: KakaoToken | undefined = (await rest("GET", TOKEN_PATH))?.[0];
  if (!t || !KAKAO_REST_KEY) return { ok: false, error: "kakao_not_connected" };
  if (!(Date.parse(t.refresh_expires_at ?? "") - Date.now() > 31 * 86400_000)) await refreshToken(t);
  return { ok: true };
}

// ---------- 슬랙 ----------
async function sendSlack(head: string, lines: string[], path: string, warn: string[]) {
  if (!SLACK_WEBHOOK_URL) throw new Error("slack_not_configured");
  const now = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
  const ctx = [`한별시스템.kr 문의 게시판 · ${now}`, ...warn.map((w) => `⚠ ${w}`)].join("\n");
  const r = await fetch(SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: `:bell: ${head}`,
      blocks: [
        { type: "header", text: { type: "plain_text", text: `🔔 ${head}`, emoji: true } },
        { type: "section", text: { type: "mrkdwn", text: lines.join("\n").slice(0, 2900) } },
        { type: "section", text: { type: "mrkdwn", text: `<${SITE + path}|답변하러 가기>` } },
        { type: "context", elements: [{ type: "mrkdwn", text: ctx }] },
      ],
    }),
    signal: AbortSignal.timeout(WAIT),
  });
  if (!r.ok) throw new Error(`slack_${r.status}`);
}

/** 사장님께 카톡 + 슬랙. 카톡·접수관리툴이 실패하면 슬랙 글 아래에 이유를 붙인다. 글은 이미 저장됐으니 실패해도 손님에겐 성공 */
async function notify(head: string, kakao: string, slack: string[], no: number, warn: string[] = []) {
  const path = `/support/inquiry/admin/?no=${no}`;
  const k = await sendKakao(kakao, path).then(() => "", (e) => String((e as Error)?.message ?? e));
  const s = await sendSlack(head, slack, path, [...warn, ...(k ? [`카톡 안 감: ${k}`] : [])]).then(() => true, () => false);
  return { kakao: !k, slack: s };
}

// ---------- 접수관리툴(orders) 접수 (2026-12-16 사장님 "게시판 접수가 접수관리툴에 바로") ----------
const errMsg = (e: unknown) => String((e as Error)?.message ?? e);
/** 한국 날짜 조각 [YY, MM, DD, YYYY] */
const kstParts = () => {
  const d = new Date(Date.now() + 9 * 3600_000).toISOString();
  return [d.slice(2, 4), d.slice(5, 7), d.slice(8, 10), d.slice(0, 4)];
};

/** 새 글을 접수로 넣고 [seq_no, 접수번호] 를 준다. 번호 매기는 법은 asms-web/order-new.html 과 같다
 *  (seq_no = 가장 큰 번호 + 1, order_no = YYMMDD-그날 몇 번째). 같은 번호가 먼저 들어가 있으면 다시 매긴다. */
async function toAsms(no: number, f: { kind: string; title: string; body: string; name: string; company: string; phone: string; email: string }) {
  const [yy, mm, dd, yyyy] = kstParts();
  const prefix = `${yy}${mm}${dd}-`;
  const mobile = f.phone.replace(/\D/g, "").startsWith("01");
  for (let i = 0; ; i++) {
    const [max, today] = await Promise.all([
      rest("GET", "orders?select=seq_no&order=seq_no.desc&limit=1"),
      rest("GET", `orders?select=order_no&order_no=like.${encodeURIComponent(prefix + "*")}`),
    ]);
    const seq = (max?.[0]?.seq_no ?? 0) + 1;
    const orderNo = prefix + (today.length + 1);
    try {
      // upsert 가 아니라 insert: 접수 화면과 번호가 겹치면 덮어쓰지 않고 실패해서 다시 매긴다
      await rest("POST", "orders", {
        seq_no: seq, order_no: orderNo, branch: "대구", status: "접수",
        cu_name: f.company ? `${f.company} ${f.name}` : f.name,
        product: `홈페이지 ${f.kind}`, process_date: `${yyyy}/${mm}/${dd}`, receiver: "홈페이지", kind2: "출장",
        cu_mobile: mobile ? f.phone : "", cu_tel: mobile ? "" : f.phone, cu_mail: f.email,
        cu_want: `[홈페이지 문의 ${no}번] ${f.title}\n${f.body}\n\n답변 화면: https://한별시스템.kr/support/inquiry/admin/?no=${no}`,
        attachments: [],
      });
      await rest("PATCH", `hb_inquiries?no=eq.${no}`, { order_seq: seq });
      return [seq, orderNo] as const;
    } catch (e) {
      if (i >= 2 || !errMsg(e).startsWith("DB 409")) throw e;
    }
  }
}

/** 손님이 이어 물은 내용을 그 접수의 요청 내용 끝에 붙인다 */
async function appendAsms(seq: number, body: string) {
  const [, mm, dd] = kstParts();
  const cur = (await rest("GET", `orders?seq_no=eq.${seq}&select=cu_want`))?.[0];
  if (!cur) throw new Error("접수관리툴에서 지워진 접수");
  await rest("PATCH", `orders?seq_no=eq.${seq}`, { cu_want: `${cur.cu_want ?? ""}\n\n[${mm}/${dd} 손님 이어 묻기] ${body}` });
}

// ---------- 손님 메일 (답변 알림) ----------
async function mailCustomer(to: string, no: number) {
  if (!SMTP_USER || !SMTP_PASS) throw new Error("메일 설정 전");
  const port = Number(env("SMTP_PORT") || 465);
  const transport = nodemailer.createTransport({
    host: env("SMTP_HOST") || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  const url = `${SITE}/support/inquiry/?no=${no}`;
  const shown = `https://한별시스템.kr/support/inquiry/?no=${no}`;
  const lead = `한별시스템 홈페이지에 남기신 ${no}번 문의에 답변을 달았습니다.`;
  const how = "비밀글이면 글을 쓸 때 정한 비밀번호를 넣어야 열립니다. 더 물어보실 내용은 같은 글에 이어서 적어 주세요.";
  await transport.sendMail({
    from: `"한별시스템" <${SMTP_USER}>`,
    to,
    subject: `[한별시스템] ${no}번 문의에 답변이 달렸습니다`,
    text: `${lead}\n\n답변 보기: ${shown}\n\n${how}\n\n한별시스템 ${PHONE}`,
    html: `<p>${lead}</p><p><a href="${url}">답변 보기 (${shown})</a></p><p>${how}</p><p>한별시스템 ${PHONE}</p>`,
  });
}

// ---------- 동작 ----------
async function list(p: Record<string, unknown>) {
  const page = Math.min(500, Math.max(1, Math.floor(Number(p.page)) || 1));
  const rows: Row[] = await rest(
    "GET",
    `hb_inquiries?select=no,kind,title,name,is_secret,status,created_at&order=no.desc&limit=${PAGE + 1}&offset=${(page - 1) * PAGE}`,
  );
  return {
    ok: true,
    page,
    more: rows.length > PAGE,
    items: rows.slice(0, PAGE).map((r) => ({
      no: r.no, kind: r.kind, title: r.is_secret ? null : r.title, secret: r.is_secret,
      name: mask(r.name), status: r.status, date: r.created_at,
    })),
  };
}

async function write(p: Record<string, unknown>, ip: string) {
  if (str(p.website, 200)) throw new Fail("bad"); // 사람 눈에 안 보이는 칸. 채워졌으면 광고 기계
  if (p.agree !== true) throw new Fail("agree");
  const kind = KINDS.includes(String(p.kind)) ? String(p.kind) : "";
  const name = str(p.name, 30), company = str(p.company, 60), phone = str(p.phone, 30);
  const email = str(p.email, 100), title = str(p.title, 100), body = str(p.body, 3000), pw = String(p.pw ?? "").slice(0, 30);
  if (!kind) throw new Fail("kind");
  if (!name) throw new Fail("name");
  if (!/^[0-9+\-() ]{7,30}$/.test(phone)) throw new Fail("phone");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Fail("email");
  if (title.length < 2) throw new Fail("title");
  if (body.length < 2) throw new Fail("body");
  if (pw.length < 4) throw new Fail("pw");
  await rateLimit(ip);

  const ad = adWord(`${title}\n${body}\n${company}\n${email}`);
  const secret = ad ? true : p.secret !== false; // 광고 의심은 남들 목록에 제목이 안 보이게
  const [row] = await rest("POST", "hb_inquiries?select=no", {
    kind, title, body, name, company: company || null, phone, email: email || null,
    is_secret: secret, pw_hash: await hashPw(pw), ip_hash: ip || null, ad_word: ad || null,
  }, { Prefer: "return=representation" });

  const asms = ad
    ? { orderNo: "", err: "" }
    : await toAsms(row.no, { kind, title, body, name, company, phone, email }).then(
      ([, orderNo]) => ({ orderNo, err: "" }),
      (e) => ({ orderNo: "", err: errMsg(e) }),
    );
  const who = `${name}${company ? ` (${company})` : ""} · ${phone}`;
  const recv = ad ? `⚠ 광고 의심("${ad}"), 접수관리툴엔 안 넣음` : asms.orderNo ? `접수관리툴 접수 ${asms.orderNo}` : "";
  const sent = await notify(
    `${ad ? "⚠ 광고 의심 · " : ""}새 문의 ${row.no}번 · ${kind}`,
    `[한별시스템.kr 새 문의${ad ? " · 광고 의심" : ""}] ${row.no}번 · ${kind}${secret ? " · 비밀글" : ""}\n${who}\n${title}${recv ? `\n${recv}` : ""}`,
    [`*${title}*${secret ? "  (비밀글)" : ""}`, who, ...(email ? [`메일 ${email}`] : []), ...(recv ? [recv] : []), "", body.slice(0, 1500)],
    row.no,
    asms.err ? [`접수관리툴 등록 안 됨: ${asms.err}`] : [],
  );
  return { ok: true, no: row.no, sent: { ...sent, asms: !asms.err } };
}

async function read(p: Record<string, unknown>) {
  const row = await getRow(no_(p.no));
  if (row.is_secret) await checkPw(row, String(p.pw ?? "").slice(0, 30));
  return {
    ok: true,
    post: { no: row.no, kind: row.kind, title: row.title, body: row.body, name: mask(row.name), secret: row.is_secret, status: row.status, date: row.created_at },
    replies: await replies(row.no),
  };
}

async function reply(p: Record<string, unknown>, ip: string) {
  const row = await getRow(no_(p.no));
  await checkPw(row, String(p.pw ?? "").slice(0, 30)); // 일반글도 이어 쓰기는 쓴 사람만
  const body = str(p.body, 2000);
  if (body.length < 2) throw new Fail("body");
  await rateLimit(ip);
  await rest("POST", "hb_inquiry_replies", { inquiry_no: row.no, author: "customer", body, ip_hash: ip || null });
  await rest("PATCH", `hb_inquiries?no=eq.${row.no}`, { status: "wait", updated_at: new Date().toISOString() });
  const asmsErr = row.order_seq ? await appendAsms(row.order_seq, body).then(() => "", errMsg) : "";
  const sent = await notify(
    `${row.no}번 문의에 손님이 이어 물었습니다`,
    `[한별시스템.kr 이어 묻기] ${row.no}번 · ${row.name} · ${row.phone}\n${body}`,
    [`*${row.title}*`, `${row.name} · ${row.phone}`, "", body.slice(0, 1500)],
    row.no,
    asmsErr ? [`접수관리툴에 이어 묻기 못 붙임: ${asmsErr}`] : [],
  );
  return { ok: true, sent: { ...sent, asms: !asmsErr } };
}

async function admin(action: string, p: Record<string, unknown>) {
  if (action === "admin_list") {
    const items = await rest(
      "GET",
      "hb_inquiries?select=no,kind,title,name,company,phone,email,is_secret,status,ad_word,created_at,updated_at&order=no.desc&limit=300",
    );
    return { ok: true, items };
  }
  // 종합관리툴 메뉴 빨간 배지용. 숫자만 돌려준다(연락처는 안 내보냄)
  if (action === "admin_count") return { ok: true, wait: (await rest("GET", "hb_inquiries?status=eq.wait&select=no")).length };
  const row = await getRow(no_(p.no));
  if (action === "admin_get") {
    const { no, kind, title, body, name, company, phone, email, is_secret, status, ad_word, created_at } = row; // 해시·잠금·IP 는 빼고
    return { ok: true, post: { no, kind, title, body, name, company, phone, email, is_secret, status, ad_word, created_at }, replies: await replies(row.no) };
  }
  if (action === "answer") {
    const body = str(p.body, 3000);
    if (body.length < 2) throw new Fail("body");
    await rest("POST", "hb_inquiry_replies", { inquiry_no: row.no, author: "admin", body });
    await rest("PATCH", `hb_inquiries?no=eq.${row.no}`, { status: "done", updated_at: new Date().toISOString() });
    if (!row.email) return { ok: true, mail: "none" };
    const err = await mailCustomer(row.email, row.no).then(() => "", (e) => String((e as Error)?.message ?? e));
    return { ok: true, mail: err ? "fail" : "sent", mail_error: err || undefined };
  }
  if (action === "remove") {
    await rest("DELETE", `hb_inquiries?no=eq.${row.no}`);
    return { ok: true };
  }
  throw new Fail("bad_action");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  let p: Record<string, unknown>;
  try {
    p = await req.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const action = String(p?.action ?? "");
  try {
    if (action === "list") return json(await list(p));
    if (action === "write") return json(await write(p, await ipHash(req)));
    if (action === "read") return json(await read(p));
    if (action === "reply") return json(await reply(p, await ipHash(req)));
    if (action === "keepalive") return json(await keepalive());
    if (["admin_list", "admin_count", "admin_get", "answer", "remove"].includes(action)) {
      if (!(await adminName(req))) return json({ ok: false, error: "not_admin" }, 403);
      return json(await admin(action, p));
    }
    return json({ ok: false, error: "bad_action" }, 400);
  } catch (e) {
    if (e instanceof Fail) return json({ ok: false, error: e.code }, e.status);
    console.error(action, e);
    return json({ ok: false, error: "server" }, 500);
  }
});

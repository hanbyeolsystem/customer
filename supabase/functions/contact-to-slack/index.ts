import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import nodemailer from "npm:nodemailer@6.9.16";

// ⚠ 2026-12-15 부터 사이트는 이 함수를 부르지 않는다. 견적·AS 폼은 문의 게시판 함수 inquiry 로 옮겼고
//   카톡 토큰 유지(pg_cron hb-kakao-keepalive)도 inquiry 로 옮겼다. 배포본은 2단계 정리 때 지운다.
// 한별시스템 홈페이지 상담/AS 폼 -> 슬랙 + 메일 + 카톡(나에게 보내기) 알림 중계.
// 배포: project jrzesjgyrvgvwazfajec, verify_jwt:false (공개 폼 엔드포인트)
// 호출: src/lib/contact.ts -> POST { type, fields:[{label,value}] }
//       pg_cron(hb-kakao-keepalive) -> POST { keepalive:true } 매일 1번, 카톡 토큰 만료 방지
// 비밀값(서버에만): SLACK_WEBHOOK_URL / SMTP_HOST·SMTP_PORT·SMTP_USER·SMTP_PASS·NOTIFY_EMAIL
//                  KAKAO_REST_KEY·KAKAO_CLIENT_SECRET (토큰은 표 hb_kakao_token, RLS 로 service_role 만)
// 한 곳이라도 전달되면 ok. 메일·카톡이 실패하면 슬랙 글 아래에 이유를 붙인다.

const env = (k: string) => Deno.env.get(k) ?? "";
const SLACK_WEBHOOK_URL = env("SLACK_WEBHOOK_URL");
const SMTP_USER = env("SMTP_USER");
const SMTP_PASS = env("SMTP_PASS");
const MAIL_TO = env("NOTIFY_EMAIL") || SMTP_USER;
const KAKAO_REST_KEY = env("KAKAO_REST_KEY");
const KAKAO_CLIENT_SECRET = env("KAKAO_CLIENT_SECRET");
const SITE = "https://xn--bm3bm1i1e348cgwe.kr/"; // 한별시스템.kr, 카카오 앱 웹 도메인에 등록된 주소

const TOKEN_URL = `${env("SUPABASE_URL")}/rest/v1/hb_kakao_token?id=eq.1`;
const SB_HEADERS = {
  apikey: env("SUPABASE_SERVICE_ROLE_KEY"),
  Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`,
  "Content-Type": "application/json",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Field = { label: string; value: string };
type KakaoToken = {
  refresh_token: string;
  access_token: string | null;
  access_expires_at: string | null;
  refresh_expires_at: string | null;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function clip(v: unknown, n: number) {
  return String(v ?? "").slice(0, n);
}

// ---------- 메일 ----------
async function sendMail(type: string, fields: Field[], now: string) {
  if (!SMTP_USER || !SMTP_PASS || !MAIL_TO) throw new Error("메일 설정 전");
  const port = Number(env("SMTP_PORT") || 465);
  const transport = nodemailer.createTransport({
    host: env("SMTP_HOST") || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
  });
  const pick = (l: string) => fields.find((f) => f.label === l)?.value ?? "";
  const who = `${pick("회사명")} ${pick("담당자")}`.replace(/\s+/g, " ").trim().slice(0, 60);
  await transport.sendMail({
    from: `"한별시스템 홈페이지" <${SMTP_USER}>`,
    to: MAIL_TO,
    subject: `[홈페이지] 새 ${type} 신청${who ? ` · ${who}` : ""}`,
    text: fields.map((f) => `[${f.label}]\n${f.value}`).join("\n\n") + `\n\n접수 ${now}`,
  });
}

// ---------- 카톡 (나에게 보내기) ----------
async function loadToken(): Promise<KakaoToken | null> {
  const r = await fetch(TOKEN_URL, { headers: SB_HEADERS });
  if (!r.ok) throw new Error(`토큰 읽기 실패 ${r.status}`);
  const rows = (await r.json()) as KakaoToken[];
  return rows[0] ?? null;
}

async function refreshToken(t: KakaoToken): Promise<KakaoToken> {
  const form = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: KAKAO_REST_KEY,
    refresh_token: t.refresh_token,
  });
  if (KAKAO_CLIENT_SECRET) form.set("client_secret", KAKAO_CLIENT_SECRET);
  const r = await fetch("https://kauth.kakao.com/oauth/token", { method: "POST", body: form });
  const d = await r.json().catch(() => ({}));
  if (!d.access_token) throw new Error(`카톡 토큰 갱신 실패(${d.error ?? r.status}), 다시 연결 필요`);
  const now = Date.now();
  const patch: Partial<KakaoToken> = {
    access_token: d.access_token,
    access_expires_at: new Date(now + d.expires_in * 1000).toISOString(),
  };
  // 새 refresh_token 은 남은 기간이 1달 미만일 때만 온다. 그때 저장하지 않으면 2달 뒤 끊긴다.
  if (d.refresh_token) {
    patch.refresh_token = d.refresh_token;
    patch.refresh_expires_at = new Date(now + d.refresh_token_expires_in * 1000).toISOString();
  }
  const w = await fetch(TOKEN_URL, {
    method: "PATCH",
    headers: SB_HEADERS,
    body: JSON.stringify({ ...patch, updated_at: new Date(now).toISOString() }),
  });
  if (!w.ok) throw new Error(`토큰 저장 실패 ${w.status}`);
  return { ...t, ...patch };
}

async function sendKakao(text: string) {
  if (!KAKAO_REST_KEY) throw new Error("카톡 설정 전");
  let t = await loadToken();
  if (!t) throw new Error("카톡 연결 전");
  if (!t.access_token || Date.parse(t.access_expires_at ?? "") < Date.now() + 60_000) {
    t = await refreshToken(t);
  }
  const tpl = {
    object_type: "text",
    text: text.length > 200 ? text.slice(0, 199) + "…" : text, // 카카오 텍스트 최대 200자
    link: { web_url: SITE, mobile_web_url: SITE },
  };
  const r = await fetch("https://kapi.kakao.com/v2/api/talk/memo/default/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${t.access_token}` },
    body: new URLSearchParams({ template_object: JSON.stringify(tpl) }),
  });
  if (!r.ok) throw new Error(`카톡 발송 실패 ${r.status}`);
}

async function keepalive() {
  const t = await loadToken();
  if (!t || !KAKAO_REST_KEY) return { ok: false, error: "kakao_not_connected" };
  const left = Date.parse(t.refresh_expires_at ?? "") - Date.now();
  if (!(left > 31 * 86400_000)) await refreshToken(t); // 1달 남짓 남으면 갱신해 새 refresh_token 받기
  return { ok: true };
}

// ---------- 슬랙 ----------
async function sendSlack(type: string, fields: Field[], now: string, warn: string[]) {
  if (!SLACK_WEBHOOK_URL) throw new Error("slack_not_configured");
  const lines = fields.map((f) => `*${f.label}*\n${f.value}`).join("\n\n");
  const ctx = [`한별시스템 홈페이지 · ${now}`, ...warn.map((w) => `⚠ ${w}`)].join("\n");
  const blocks = [
    { type: "header", text: { type: "plain_text", text: `🔔 새 ${type} 신청`, emoji: true } },
    { type: "section", text: { type: "mrkdwn", text: lines } },
    { type: "context", elements: [{ type: "mrkdwn", text: ctx }] },
  ];
  const res = await fetch(SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: `:bell: 새 ${type} 신청 · 한별시스템 홈페이지`, blocks }),
  });
  if (!res.ok) throw new Error(`slack_${res.status}`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }

  if (payload?.keepalive === true) {
    try {
      return json(await keepalive());
    } catch (e) {
      return json({ ok: false, error: String((e as Error).message ?? e) }, 502);
    }
  }

  const type = clip(payload?.type, 40) || "문의";
  const fieldsIn = Array.isArray(payload?.fields) ? (payload.fields as unknown[]) : [];
  const fields: Field[] = fieldsIn
    .map((f) => f as { label?: unknown; value?: unknown })
    .filter((f) => f && String(f.value ?? "").trim() !== "")
    .map((f) => ({ label: clip(f.label, 30), value: clip(f.value, 1500) }));

  if (fields.length === 0) return json({ ok: false, error: "no_fields" }, 400);

  const now = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
  const kakaoText = `🔔 새 ${type} 신청\n` + fields.map((f) => `${f.label}: ${f.value}`).join("\n");

  const [mail, kakao] = await Promise.allSettled([
    sendMail(type, fields, now),
    sendKakao(kakaoText),
  ]);
  const why = (r: PromiseSettledResult<void>) =>
    r.status === "rejected" ? String((r.reason as Error)?.message ?? r.reason) : "";
  const warn = [
    mail.status === "rejected" ? `메일 안 감: ${why(mail)}` : "",
    kakao.status === "rejected" ? `카톡 안 감: ${why(kakao)}` : "",
  ].filter(Boolean);

  const slack = await sendSlack(type, fields, now, warn).then(
    () => true,
    () => false,
  );
  const sent = {
    slack,
    mail: mail.status === "fulfilled",
    kakao: kakao.status === "fulfilled",
  };
  const ok = sent.slack || sent.mail || sent.kakao;
  return json({ ok, sent }, ok ? 200 : 502);
});

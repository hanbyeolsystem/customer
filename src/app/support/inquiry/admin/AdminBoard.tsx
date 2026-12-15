"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SUPABASE_ANON_KEY } from "@/lib/chat";
import { callInquiry, errText, kday, type Reply, type Status } from "@/lib/inquiry";

/* 사장님 답변 화면. 로그인은 종합관리툴과 같은 계정(아이디 → 아이디@totalas.local, 6자 미만 비밀번호 덧붙이기도 같게).
   관리자인지는 inquiry 함수가 토큰으로 다시 확인한다. 이 화면이 막는 것은 없다. */

const AUTH = "https://jrzesjgyrvgvwazfajec.supabase.co/auth/v1/token?grant_type=";
const KEY = "hb_inq_admin";
type Session = { access_token: string; refresh_token: string; expires_at: number };

async function signIn(grant: "password" | "refresh_token", body: Record<string, string>): Promise<Session | null> {
  try {
    const r = await fetch(AUTH + grant, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) return null;
    const d = await r.json();
    const s = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at ?? Date.now() / 1000 + d.expires_in };
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  } catch {
    return null;
  }
}

/** 쓸 수 있는 토큰. 1시간짜리라 끝나 가면 새로 받는다. 없으면 null(로그인 화면) */
async function token(): Promise<string | null> {
  let s: Session | null = null;
  try { s = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* 없음 */ }
  if (!s) return null;
  if (s.expires_at * 1000 > Date.now() + 60_000) return s.access_token;
  return (await signIn("refresh_token", { refresh_token: s.refresh_token }))?.access_token ?? null;
}

type Row = {
  no: number; kind: string; title: string; name: string; company: string | null; phone: string;
  email: string | null; is_secret: boolean; status: Status; created_at: string; body?: string;
  ad_word: string | null;
};
const AdTag = ({ w }: { w: string | null }) =>
  w ? <span className="shrink-0 text-[13px] font-bold text-red-600 dark:text-red-400" title={`걸린 말: ${w}`}>광고 의심</span> : null;
type Api = <T>(action: string, body?: Record<string, unknown>) => Promise<T & { ok: boolean; error?: string }>;

const btn = "inline-flex items-center justify-center h-11 px-5 rounded-md font-bold text-[15px] disabled:opacity-60";
const field = "w-full px-3.5 py-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] text-[16px] text-[var(--ink)]";

export function AdminBoard() {
  const no = Number(useSearchParams().get("no")) || 0;
  const [tok, setTok] = useState<string | null | undefined>(undefined);
  const [msg, setMsg] = useState("");

  useEffect(() => { token().then(setTok); }, []);

  const api: Api = useCallback(async (action, body = {}) => {
    const t = await token();
    const r = t ? await callInquiry(action, body, t) : { ok: false, error: "not_admin" };
    if (r.error === "not_admin") {
      localStorage.removeItem(KEY);
      setMsg(errText("not_admin"));
      setTok(null);
    }
    return r as never;
  }, []);

  if (tok === undefined) return <p className="text-[var(--mute)]">확인하는 중</p>;
  if (!tok) return <Login msg={msg} onDone={(t) => { setMsg(""); setTok(t); }} />;
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-[var(--ink)]">문의 답변</h1>
        <button type="button" onClick={() => { localStorage.removeItem(KEY); setTok(null); }} className="text-[14px] text-[var(--mute)] underline">
          로그아웃
        </button>
      </div>
      {no ? <Detail key={no} no={no} api={api} /> : <AdminList api={api} />}
    </>
  );
}

function Login({ msg, onDone }: { msg: string; onDone: (t: string) => void }) {
  const [err, setErr] = useState(msg);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = String(fd.get("id") ?? "").trim();
    const pw = String(fd.get("pw") ?? "");
    setBusy(true);
    const s = await signIn("password", {
      email: id.includes("@") ? id : `${id}@totalas.local`,
      password: pw && pw.length < 6 ? pw + "#asms!pad" : pw, // 종합관리툴 login.html padPw 와 같게
    });
    setBusy(false);
    if (!s) return setErr("아이디 또는 비밀번호가 맞지 않습니다.");
    onDone(s.access_token);
  }
  return (
    <form onSubmit={onSubmit} className="max-w-sm mx-auto py-8 space-y-4">
      <h1 className="text-2xl font-black text-[var(--ink)]">문의 답변 로그인</h1>
      <p className="text-[14px] text-[var(--mute)]">종합관리툴 관리자 아이디로 들어옵니다. 한 번 들어오면 이 기기에서는 계속 열립니다.</p>
      <input name="id" autoComplete="username" placeholder="아이디" aria-label="아이디" className={field} />
      <input name="pw" type="password" autoComplete="current-password" placeholder="비밀번호" aria-label="비밀번호" className={field} />
      {err && <p role="alert" className="text-[14px] font-semibold text-red-700 dark:text-red-300">{err}</p>}
      <button type="submit" disabled={busy} className={`${btn} w-full bg-[var(--ink)] text-[var(--bg)]`}>{busy ? "확인 중" : "로그인"}</button>
    </form>
  );
}

function AdminList({ api }: { api: Api }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [all, setAll] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    api<{ items: Row[] }>("admin_list").then((r) => (r.ok ? setRows(r.items) : setErr(errText(r.error))));
  }, [api]);

  if (err) return <p role="alert" className="text-red-700 dark:text-red-300 font-semibold">{err}</p>;
  if (!rows) return <p className="text-[var(--mute)]">불러오는 중</p>;
  const wait = rows.filter((r) => r.status === "wait");
  const shown = all ? rows : wait;
  const tab = (on: boolean) => `h-10 px-4 rounded-md text-[14px] font-bold ${on ? "bg-[var(--ink)] text-[var(--bg)]" : "border border-[var(--line)] text-[var(--mute)]"}`;
  return (
    <>
      <div className="flex gap-2 mb-4">
        <button type="button" onClick={() => setAll(false)} className={tab(!all)}>답변 대기 {wait.length}</button>
        <button type="button" onClick={() => setAll(true)} className={tab(all)}>전체 {rows.length}</button>
        <Link href="/support/inquiry/" className="ml-auto self-center text-[14px] text-hb-blue">손님 화면</Link>
      </div>
      {shown.length === 0 && <p className="py-10 text-center text-[var(--mute)] border-y border-[var(--line)]">{all ? "문의가 없습니다." : "답변 기다리는 문의가 없습니다."}</p>}
      <ul className="border-t border-[var(--ink)]">
        {shown.map((r) => (
          <li key={r.no} className="border-b border-[var(--line)]">
            <Link href={`/support/inquiry/admin/?no=${r.no}`} className="block py-3 px-1 hover:bg-[var(--panel)]">
              <span className="flex items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
                <span className="text-[13px] text-[var(--mute)] w-9 shrink-0">{r.no}</span>
                <span className="truncate">{r.title}</span>
                <AdTag w={r.ad_word} />
                <span className={`ml-auto shrink-0 text-[13px] font-bold ${r.status === "done" ? "text-hb-blue" : "text-amber-700 dark:text-amber-400"}`}>
                  {r.status === "done" ? "완료" : "대기"}
                </span>
              </span>
              <span className="block pl-11 text-[13px] text-[var(--mute)]">
                {r.kind}{r.is_secret && " · 비밀글"} · {r.name}{r.company && ` (${r.company})`} · {r.phone} · {kday(r.created_at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Detail({ no, api }: { no: number; api: Api }) {
  const [data, setData] = useState<{ post: Row; replies: Reply[] } | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ post: Row; replies: Reply[] }>("admin_get", { no }).then((r) => (r.ok ? setData({ post: r.post, replies: r.replies }) : setErr(errText(r.error))));
  }, [api, no]);
  useEffect(load, [load]);

  async function answer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get("body") ?? "").trim();
    if (body.length < 2) return setNote("답변을 적어 주세요.");
    setBusy(true);
    const r = await api<{ mail: "sent" | "none" | "fail"; mail_error?: string }>("answer", { no, body });
    setBusy(false);
    if (!r.ok) return setNote(errText(r.error));
    form.reset();
    setNote(
      r.mail === "sent" ? "등록했습니다. 손님 이메일로 답변 알림을 보냈습니다."
        : r.mail === "fail" ? `등록했습니다. 메일은 못 보냈습니다(${r.mail_error ?? "이유 모름"}).`
        : "등록했습니다. 이메일이 없는 손님이라 게시판에서 직접 봅니다.",
    );
    load();
  }

  async function remove() {
    if (!confirm(`${no}번 글을 지울까요? 답변까지 모두 지워지고 되돌릴 수 없습니다.`)) return;
    const r = await api("remove", { no });
    if (!r.ok) return setNote(errText(r.error));
    location.href = "/support/inquiry/admin/";
  }

  const back = <Link href="/support/inquiry/admin/" className="inline-block mb-4 text-[15px] font-semibold text-hb-blue">← 문의 목록</Link>;
  if (!data) return <>{back}<p className="text-[var(--mute)]">{err || "불러오는 중"}</p></>;
  const { post, replies } = data;
  const info: [string, React.ReactNode][] = [
    ["분류", `${post.kind}${post.is_secret ? " · 비밀글" : " · 일반글"} · ${post.status === "done" ? "답변 완료" : "답변 대기"}`],
    ...(post.ad_word ? [["광고 의심", <span key="a" className="text-red-600 dark:text-red-400 font-bold">걸린 말 &quot;{post.ad_word}&quot;. 광고가 맞으면 아래 [글 지우기]</span>] as [string, React.ReactNode]] : []),
    ["이름", `${post.name}${post.company ? ` / ${post.company}` : ""}`],
    ["연락처", <a key="t" href={`tel:${post.phone.replace(/[^0-9+]/g, "")}`} className="text-hb-blue font-bold">{post.phone}</a>],
    ["이메일", post.email ? <a key="m" href={`mailto:${post.email}`} className="text-hb-blue">{post.email}</a> : "없음"],
    ["올린 날", kday(post.created_at)],
  ];
  return (
    <>
      {back}
      <dl className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-4 py-3 text-[14px] space-y-1">
        {info.map(([k, v]) => (
          <div key={k} className="flex gap-3"><dt className="w-14 shrink-0 text-[var(--mute)]">{k}</dt><dd className="min-w-0 break-words text-[var(--ink)]">{v}</dd></div>
        ))}
      </dl>
      <h2 className="mt-5 text-xl font-black text-[var(--ink)] break-words">{no}번 · {post.title}</h2>
      <div className="mt-3 pt-3 border-t border-[var(--line)] whitespace-pre-wrap break-words text-[16px] leading-relaxed text-[var(--ink)]">{post.body}</div>

      <div className="mt-6 space-y-3">
        {replies.map((r, i) => (
          <div key={i} className={`border-l-[3px] rounded-r-md px-4 py-3 ${r.by === "admin" ? "border-hb-blue bg-hb-blue-soft/60 dark:bg-hb-blue/10" : "border-amber-500 bg-[var(--panel)]"}`}>
            <p className="text-[13px] font-bold text-[var(--mute)]">{r.by === "admin" ? "한별시스템 답변" : "손님 이어 묻기"} · {kday(r.date)}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-[15px] text-[var(--ink)]">{r.body}</p>
          </div>
        ))}
      </div>

      <form onSubmit={answer} className="mt-6 space-y-3">
        <label className="block">
          <span className="block text-sm font-bold text-[var(--ink)] mb-1.5">답변</span>
          <textarea name="body" rows={6} maxLength={3000} className={`${field} resize-y`} placeholder="손님이 이 글에서 그대로 봅니다." />
        </label>
        {note && <p role="status" className="text-[14px] font-semibold text-[var(--ink)]">{note}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={`${btn} bg-[var(--ink)] text-[var(--bg)]`}>{busy ? "올리는 중" : "답변 등록"}</button>
          <button type="button" onClick={remove} className={`${btn} ml-auto border border-red-300 text-red-700 dark:text-red-300`}>글 지우기</button>
        </div>
      </form>
    </>
  );
}

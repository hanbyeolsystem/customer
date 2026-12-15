"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { KIND_BY_SLUG, callInquiry, errText, kday, pwKey, type ListItem, type Post, type Reply, type Status } from "@/lib/inquiry";

/* 문의 게시판 한 화면: 주소로 글목록(?p=) · 글 보기(?no=) · 글쓰기(?write=1&kind=quote|as|general) 를 고른다 */
export function InquiryBoard() {
  const q = useSearchParams();
  const no = Number(q.get("no")) || 0;
  if (q.get("write")) {
    return (
      <>
        <BackToList />
        <InquiryForm kind={KIND_BY_SLUG[q.get("kind") ?? ""]} />
      </>
    );
  }
  if (no > 0) return <PostView key={no} no={no} />;
  return <List page={Math.max(1, Number(q.get("p")) || 1)} />;
}

const btn = "inline-flex items-center justify-center h-11 px-5 rounded-md font-bold text-[15px]";
const ink = `${btn} bg-[var(--ink)] text-[var(--bg)]`;
const line = `${btn} border border-[var(--ink)] text-[var(--ink)]`;

function Lock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

function StatusTag({ s }: { s: Status }) {
  return s === "done"
    ? <span className="text-[13px] font-bold text-hb-blue whitespace-nowrap">답변 완료</span>
    : <span className="text-[13px] font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">답변 대기</span>;
}

function BackToList() {
  return <Link href="/support/inquiry/" className="inline-block mb-5 text-[15px] font-semibold text-hb-blue">← 글목록</Link>;
}

function List({ page }: { page: number }) {
  const [rows, setRows] = useState<ListItem[] | null>(null);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    callInquiry<{ items: ListItem[]; more: boolean }>("list", { page }).then((r) => {
      if (!r.ok) return setErr(errText(r.error));
      setRows(r.items);
      setMore(r.more);
    });
  }, [page]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="text-[15px] text-[var(--mute)]">견적문의, AS문의, 일반문의를 한 게시판에서 받습니다. 연락처는 화면에 나오지 않습니다.</p>
        <Link href="/support/inquiry/?write=1" className={ink}>문의 글쓰기</Link>
      </div>
      {err && <p role="alert" className="py-6 text-red-700 dark:text-red-300 font-semibold">{err}</p>}
      {!rows && !err && <p className="py-10 text-center text-[var(--mute)]">불러오는 중</p>}
      {rows && rows.length === 0 && (
        <p className="py-12 text-center text-[var(--mute)] border-y border-[var(--line)]">아직 올라온 문의가 없습니다. 첫 문의를 남겨 주세요.</p>
      )}
      {rows && rows.length > 0 && (
        <ul className="border-t border-[var(--ink)]">
          {rows.map((r) => (
            <li key={r.no} className="border-b border-[var(--line)]">
              <Link href={`/support/inquiry/?no=${r.no}`} className="flex items-center gap-3 py-3.5 px-1 hover:bg-[var(--panel)] transition">
                <span className="w-10 shrink-0 text-[13px] text-[var(--mute)]">{r.no}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
                    {r.secret ? <span className="inline-flex items-center gap-1.5 text-[var(--mute)]"><Lock />비밀글입니다</span> : <span className="truncate">{r.title}</span>}
                  </span>
                  <span className="block mt-0.5 text-[13px] text-[var(--mute)]">{r.kind} · {r.name} · {kday(r.date)}</span>
                </span>
                <StatusTag s={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {(page > 1 || more) && (
        <div className="flex justify-center gap-2 mt-6">
          {page > 1 && <Link href={`/support/inquiry/?p=${page - 1}`} className={line}>이전</Link>}
          {more && <Link href={`/support/inquiry/?p=${page + 1}`} className={line}>다음</Link>}
        </div>
      )}
    </>
  );
}

function PostView({ no }: { no: number }) {
  const [pw, setPw] = useState("");
  const [data, setData] = useState<{ post: Post; replies: Reply[] } | null>(null);
  const [gate, setGate] = useState(false);
  const [err, setErr] = useState("");

  const open = useCallback(async (tryPw: string) => {
    const r = await callInquiry<{ post: Post; replies: Reply[] }>("read", { no, pw: tryPw });
    if (r.ok) {
      setData({ post: r.post, replies: r.replies });
      setGate(false);
      setErr("");
      if (tryPw) setPw(tryPw);
      return;
    }
    if (r.error === "need_pw" || r.error === "wrong_pw" || r.error === "locked") {
      setGate(true);
      if (r.error !== "need_pw") setErr(errText(r.error));
      return;
    }
    setErr(errText(r.error));
  }, [no]);

  useEffect(() => {
    let saved = "";
    try { saved = sessionStorage.getItem(pwKey(no)) ?? ""; } catch { /* 없으면 묻는다 */ }
    open(saved);
  }, [no, open]);

  if (gate) {
    return (
      <>
        <BackToList />
        <form
          onSubmit={(e) => { e.preventDefault(); open(String(new FormData(e.currentTarget).get("pw") ?? "")); }}
          className="max-w-sm mx-auto py-10 text-center"
        >
          <p className="inline-flex items-center gap-2 font-bold text-[var(--ink)]"><Lock />{no}번 글은 비밀글입니다</p>
          <p className="mt-1 text-[14px] text-[var(--mute)]">글을 쓸 때 정한 비밀번호를 넣어 주세요.</p>
          <div className="mt-4 flex gap-2">
            <input name="pw" type="password" autoComplete="current-password" aria-label="비밀번호" className="flex-1 min-w-0 px-3.5 py-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] text-[16px] text-[var(--ink)]" />
            <button type="submit" className={ink}>열기</button>
          </div>
          {err && <p role="alert" className="mt-3 text-[14px] font-semibold text-red-700 dark:text-red-300">{err}</p>}
        </form>
      </>
    );
  }
  if (!data) return <><BackToList /><p className="py-10 text-center text-[var(--mute)]">{err || "불러오는 중"}</p></>;

  const { post, replies } = data;
  return (
    <>
      <BackToList />
      <article>
        <p className="text-[13px] text-[var(--mute)]">{post.kind} · {post.no}번{post.secret && " · 비밀글"}</p>
        <h2 className="mt-1 text-2xl font-black text-[var(--ink)] break-words">{post.title}</h2>
        <p className="mt-1 flex items-center gap-2 text-[14px] text-[var(--mute)]">{post.name} · {kday(post.date)} · <StatusTag s={post.status} /></p>
        <div className="mt-5 pt-5 border-t border-[var(--line)] whitespace-pre-wrap break-words text-[16px] leading-relaxed text-[var(--ink)]">{post.body}</div>
      </article>

      <div className="mt-8 space-y-3">
        {replies.map((r, i) => (
          <div key={i} className={r.by === "admin" ? "border-l-[3px] border-hb-blue bg-hb-blue-soft/60 dark:bg-hb-blue/10 rounded-r-md px-4 py-3" : "border-l-[3px] border-[var(--line)] bg-[var(--panel)] rounded-r-md px-4 py-3"}>
            <p className={`text-[13px] font-bold ${r.by === "admin" ? "text-hb-blue" : "text-[var(--mute)]"}`}>
              {r.by === "admin" ? "한별시스템 답변" : `${post.name} 이어 묻기`} · {kday(r.date)}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[var(--ink)]">{r.body}</p>
          </div>
        ))}
        {!replies.some((r) => r.by === "admin") && (
          <p className="text-[14px] text-[var(--mute)]">아직 답변 전입니다. 답변이 달리면 이 글에 보입니다.</p>
        )}
      </div>

      <FollowUp no={no} knownPw={pw} onDone={(p) => open(p)} />
    </>
  );
}

/** 쓴 사람만 같은 글에 이어 묻는다. 비밀글을 이미 열었으면 비밀번호를 다시 묻지 않는다 */
function FollowUp({ no, knownPw, onDone }: { no: number; knownPw: string; onDone: (pw: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body = String(fd.get("body") ?? "").trim();
    const pw = knownPw || String(fd.get("pw") ?? "");
    if (body.length < 2) return setErr(errText("body"));
    if (!pw) return setErr(errText("need_pw"));
    setBusy(true);
    const r = await callInquiry("reply", { no, pw, body });
    setBusy(false);
    if (!r.ok) return setErr(errText(r.error));
    setErr("");
    form.reset();
    onDone(pw);
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 pt-6 border-t border-[var(--line)] space-y-3">
      <label className="block">
        <span className="block text-sm font-bold text-[var(--ink)] mb-1.5">더 물어보실 내용 <span className="font-normal text-[var(--mute)]">(글쓴이만)</span></span>
        <textarea name="body" rows={3} maxLength={2000} className="w-full px-3.5 py-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] text-[16px] text-[var(--ink)] resize-y" />
      </label>
      {!knownPw && (
        <label className="block max-w-xs">
          <span className="block text-sm font-bold text-[var(--ink)] mb-1.5">글 비밀번호</span>
          <input name="pw" type="password" autoComplete="current-password" className="w-full px-3.5 py-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] text-[16px] text-[var(--ink)]" />
        </label>
      )}
      {err && <p role="alert" className="text-[14px] font-semibold text-red-700 dark:text-red-300">{err}</p>}
      <button type="submit" disabled={busy} className={`${line} disabled:opacity-60`}>{busy ? "올리는 중" : "이어 묻기"}</button>
    </form>
  );
}

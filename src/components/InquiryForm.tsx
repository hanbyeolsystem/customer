"use client";

import { useState } from "react";
import Link from "next/link";
import { site } from "@/data/site";
import { KINDS, callInquiry, errText, pwKey, type Kind } from "@/lib/inquiry";

/* 문의 게시판 글쓰기. 견적·AS 페이지와 게시판 글쓰기가 같이 쓴다(분류만 미리 골라 둠).
   글은 게시판에 바로 올라가고 사장님 카톡·슬랙으로 알림이 간다(supabase/functions/inquiry). */

const HINT: Record<Kind, { title: string; body: string }> = {
  견적문의: { title: "사무실 NAS 견적 부탁드립니다", body: "쓰는 장비, 직원 수, 고민을 적어 주시면 더 정확히 답해 드립니다." },
  AS문의: { title: "복합기 스캔이 PC 로 안 들어옵니다", body: "제품 모델명, 증상, 언제부터 그랬는지 적어 주세요. 에러 메시지가 있으면 그대로 적어 주세요." },
  일반문의: { title: "원격지원은 어떻게 받나요?", body: "궁금한 점을 편하게 적어 주세요." },
};

const input =
  "w-full px-3.5 py-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] text-[16px] text-[var(--ink)] outline-none focus:border-hb-blue focus:ring-2 focus:ring-hb-blue/20 transition";

export function InquiryForm({ kind: start = "견적문의" }: { kind?: Kind }) {
  const [kind, setKind] = useState<Kind>(start);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ no: number; secret: boolean; email: boolean } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const body = {
      kind, name: v("name"), company: v("company"), phone: v("phone"), email: v("email"),
      title: v("title"), body: v("body"), secret: fd.get("secret") === "on", pw: String(fd.get("pw") ?? ""),
      agree: fd.get("agree") === "on", website: v("website"),
    };
    // 서버도 같은 검사를 한다. 여기서는 빨리 알려 주려고 먼저 본다
    const miss = !body.name ? "name" : !body.phone ? "phone" : body.title.length < 2 ? "title"
      : body.body.length < 2 ? "body" : body.pw.length < 4 ? "pw" : !body.agree ? "agree" : "";
    if (miss) return setErr(errText(miss));
    setErr("");
    setBusy(true);
    const r = await callInquiry<{ no: number }>("write", body);
    setBusy(false);
    if (!r.ok) return setErr(errText(r.error));
    try { sessionStorage.setItem(pwKey(r.no), body.pw); } catch { /* 사생활 보호 모드면 다시 묻는다 */ }
    setDone({ no: r.no, secret: body.secret, email: !!body.email });
  }

  if (done) {
    return (
      <div className="rounded-md border border-hb-blue bg-hb-blue-soft/60 dark:bg-hb-blue/10 p-6">
        <h2 className="text-xl font-black text-[var(--ink)]">접수됐습니다. 글 번호는 {done.no}번입니다.</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]/85">
          답변은 문의 게시판의 이 글에 달립니다.{done.secret && " 비밀글이라 열 때 방금 정한 비밀번호를 넣어 주세요."}
          {done.email && " 답변이 달리면 남기신 이메일로 알려 드립니다."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={`/support/inquiry/?no=${done.no}`} className="inline-flex items-center h-11 px-5 rounded-md bg-[var(--ink)] text-[var(--bg)] font-bold">
            내 글 보기
          </Link>
          <Link href="/support/inquiry/" className="inline-flex items-center h-11 px-5 rounded-md border border-[var(--ink)] text-[var(--ink)] font-bold">
            글목록
          </Link>
        </div>
        <p className="mt-4 text-[13px] text-[var(--mute)]">
          급하시면 <a href={site.phone.mainHref} className="font-bold text-hb-blue">{site.phone.main}</a> 으로 전화 주세요.
        </p>
      </div>
    );
  }

  const hint = HINT[kind];
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <fieldset>
        <legend className="block text-sm font-bold text-[var(--ink)] mb-2">무엇을 문의하시나요?</legend>
        <div className="grid grid-cols-3 gap-2">
          {KINDS.map((k) => (
            <label key={k} className="flex items-center justify-center gap-2 min-h-12 px-2 rounded-md border border-[var(--line)] cursor-pointer text-[15px] font-semibold text-[var(--mute)] has-[:checked]:border-hb-blue has-[:checked]:bg-hb-blue-soft has-[:checked]:text-hb-primary dark:has-[:checked]:bg-hb-blue/15 dark:has-[:checked]:text-[var(--ink)] transition">
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="accent-hb-blue" />
              {k}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="이름" need><input name="name" autoComplete="name" maxLength={30} placeholder="홍길동" className={input} /></Field>
        <Field label="회사명" note="선택"><input name="company" autoComplete="organization" maxLength={60} placeholder="한별상사" className={input} /></Field>
        <Field label="연락처" need note="화면에 안 보입니다"><input name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="010-1234-5678" className={input} /></Field>
        <Field label="이메일" note="선택, 답변 알림용"><input name="email" type="email" autoComplete="email" maxLength={100} placeholder="hong@example.com" className={input} /></Field>
      </div>
      <Field label="제목" need><input name="title" maxLength={100} placeholder={hint.title} className={input} /></Field>
      <Field label="내용" need><textarea name="body" rows={6} maxLength={3000} placeholder={hint.body} className={`${input} resize-y`} /></Field>

      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <Field label="비밀번호" need note="4자리 이상, 답변 볼 때 씁니다">
          <input name="pw" type="password" autoComplete="new-password" maxLength={30} className={input} />
        </Field>
        <label className="flex items-start gap-2.5 min-h-11 text-[15px] text-[var(--ink)] cursor-pointer">
          <input type="checkbox" name="secret" defaultChecked className="mt-1 w-5 h-5 accent-hb-blue" />
          <span><b>비밀글</b><span className="block text-[13px] text-[var(--mute)]">켜 두면 쓴 분과 한별시스템만 봅니다</span></span>
        </label>
      </div>

      {/* 사람 눈에 안 보이는 칸. 광고 기계만 채운다 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px" />

      <label className="flex items-start gap-2.5 text-[14px] text-[var(--ink)] cursor-pointer">
        <input type="checkbox" name="agree" className="mt-0.5 w-5 h-5 accent-hb-blue shrink-0" />
        <span>
          개인정보 수집·이용에 동의합니다. 이름, 회사명, 연락처, 이메일, 문의 내용을 문의 답변에만 쓰고 처리 후 1년 뒤 지웁니다.{" "}
          <Link href="/privacy/" className="text-hb-blue underline">개인정보처리방침</Link>
        </span>
      </label>

      {err && <p role="alert" className="rounded-md border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">{err}</p>}

      <button type="submit" disabled={busy} className="w-full py-3.5 rounded-md bg-[var(--ink)] text-[var(--bg)] text-base font-bold disabled:opacity-60">
        {busy ? "올리는 중" : "문의 올리기"}
      </button>
      <p className="text-[13px] text-[var(--mute)] text-center">
        급한 장애는 <a href={site.phone.mainHref} className="font-bold text-hb-blue">{site.phone.main}</a> 으로 전화 주시는 편이 빠릅니다.
      </p>
    </form>
  );
}

function Field({ label, need, note, children }: { label: string; need?: boolean; note?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-bold text-[var(--ink)] mb-1.5">
        {label} {need && <span className="text-red-600">*</span>}
        {note && <span className="ml-1 font-normal text-[var(--mute)]">({note})</span>}
      </span>
      {children}
    </label>
  );
}

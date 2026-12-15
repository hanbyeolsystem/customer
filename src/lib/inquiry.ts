// 문의 게시판(견적문의·AS문의·일반문의 한 게시판). 정적 사이트라 서버가 없어 Supabase 함수 `inquiry` 가 저장·알림을 맡는다.
// 표는 화면에서 닿지 않는다(supabase/functions/inquiry/index.ts, supabase/migrations/20261215_inquiry.sql).
import { site } from "@/data/site";

export const INQUIRY_ENDPOINT = "https://jrzesjgyrvgvwazfajec.supabase.co/functions/v1/inquiry";

/** 함수의 KINDS·표 check 와 같아야 한다 */
export const KINDS = ["견적문의", "AS문의", "일반문의"] as const;
export type Kind = (typeof KINDS)[number];
/** 주소 ?kind= 값 → 분류 */
export const KIND_BY_SLUG: Record<string, Kind> = { quote: "견적문의", as: "AS문의", general: "일반문의" };

export type Status = "wait" | "done";
export type ListItem = { no: number; kind: string; title: string | null; secret: boolean; name: string; status: Status; date: string };
export type Post = { no: number; kind: string; title: string; body: string; name: string; secret: boolean; status: Status; date: string };
export type Reply = { by: "admin" | "customer"; body: string; date: string };

type Res = { ok: boolean; error?: string; [k: string]: unknown };

export async function callInquiry<T = Res>(action: string, body: Record<string, unknown> = {}, token?: string): Promise<T & Res> {
  try {
    const r = await fetch(INQUIRY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ action, ...body }),
    });
    return (await r.json()) as T & Res;
  } catch {
    return { ok: false, error: "network" } as T & Res;
  }
}

const MSG: Record<string, string> = {
  network: "연결이 잠시 끊겼습니다. 조금 뒤 다시 눌러 주세요.",
  agree: "개인정보 수집·이용에 동의해 주세요.",
  kind: "분류를 골라 주세요.",
  name: "이름을 적어 주세요.",
  phone: "연락처를 숫자로 적어 주세요.",
  email: "이메일 주소를 다시 확인해 주세요.",
  title: "제목을 두 글자 이상 적어 주세요.",
  body: "내용을 두 글자 이상 적어 주세요.",
  pw: "비밀번호를 4자리 이상 정해 주세요.",
  need_pw: "비밀번호를 넣어 주세요.",
  wrong_pw: "비밀번호가 맞지 않습니다.",
  locked: "비밀번호를 5번 틀렸습니다. 10분 뒤에 다시 넣어 주세요.",
  too_fast: "방금 글을 남기셨습니다. 1분 뒤에 다시 눌러 주세요.",
  too_many: "오늘은 더 남길 수 없습니다. 급하시면 전화 주세요.",
  not_found: "글을 찾지 못했습니다. 번호를 다시 확인해 주세요.",
  not_admin: "관리자 계정으로 로그인해 주세요.",
};
export const errText = (code?: string) =>
  MSG[code ?? ""] ?? `처리하지 못했습니다. 조금 뒤 다시 하시거나 ${site.phone.main} 으로 전화 주세요.`;

/** 한국 날짜 2026-12-15 */
export const kday = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

/** 방금 쓴 글을 바로 열 때 비밀번호를 다시 묻지 않으려고 같은 탭에서만 기억한다 */
export const pwKey = (no: number) => `hb_inq_pw_${no}`;

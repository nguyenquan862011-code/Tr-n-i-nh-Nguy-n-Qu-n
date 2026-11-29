import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// In-memory submissions log for real persistence across requests
interface ServerSubmissionItem {
  id: string;
  lessonPath: string;
  title: string;
  mode: string;
  score: number;
  rawScore: number;
  correctCount: number;
  totalQuestions: number;
  timeSpent: string;
  submittedAt: string;
  receivedAt: string;
}

const inMemorySubmissions: ServerSubmissionItem[] = [];

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);

    // 1. API endpoint for storing and retrieving student submissions & scores
    if (url.pathname === "/api/submissions") {
      const headers = new Headers({
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers });
      }

      if (request.method === "POST") {
        try {
          const body = (await request.json()) as Partial<ServerSubmissionItem>;
          const submissionItem: ServerSubmissionItem = {
            id: `SUB-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            lessonPath: body.lessonPath || "",
            title: body.title || "Bài kiểm tra Vật lý",
            mode: body.mode || "thi",
            score: typeof body.score === "number" ? body.score : 0,
            rawScore: typeof body.rawScore === "number" ? body.rawScore : 0,
            correctCount: typeof body.correctCount === "number" ? body.correctCount : 0,
            totalQuestions: typeof body.totalQuestions === "number" ? body.totalQuestions : 0,
            timeSpent: body.timeSpent || "00:00",
            submittedAt: body.submittedAt || new Date().toISOString(),
            receivedAt: new Date().toISOString(),
          };

          inMemorySubmissions.unshift(submissionItem);
          if (inMemorySubmissions.length > 200) {
            inMemorySubmissions.pop();
          }

          return new Response(
            JSON.stringify({
              success: true,
              message:
                "Bài làm đã được chấm điểm và lưu vào hệ thống Trường THPT Tam Giang thành công.",
              submissionId: submissionItem.id,
              data: submissionItem,
            }),
            { status: 200, headers },
          );
        } catch (err) {
          return new Response(
            JSON.stringify({
              success: false,
              message: "Lỗi định dạng dữ liệu bài nộp",
              error: String(err),
            }),
            { status: 400, headers },
          );
        }
      }

      // GET: return list of submissions
      const lessonQuery = url.searchParams.get("lesson");
      const filtered = lessonQuery
        ? inMemorySubmissions.filter((item) => item.lessonPath.includes(lessonQuery))
        : inMemorySubmissions;

      return new Response(
        JSON.stringify({
          success: true,
          count: filtered.length,
          submissions: filtered,
        }),
        { status: 200, headers },
      );
    }

    // 2. Seamless proxy and rebranding for interactive physics simulations
    if (url.pathname.startsWith("/api/mo-phong/")) {
      let proxyPath = url.pathname;
      const decodedTail = decodeURIComponent(proxyPath.slice("/api/mo-phong/".length));
      if (decodedTail.startsWith("https://vatly.ai/api/mo-phong/")) {
        proxyPath = "/api/mo-phong/" + decodedTail.slice("https://vatly.ai/api/mo-phong/".length);
      } else if (decodedTail.startsWith("http://vatly.ai/api/mo-phong/")) {
        proxyPath = "/api/mo-phong/" + decodedTail.slice("http://vatly.ai/api/mo-phong/".length);
      }
      const targetUrl = "https://vatly.ai" + proxyPath + url.search;
      try {
        const upstream = await fetch(targetUrl, {
          method: request.method,
          headers: {
            "User-Agent": request.headers.get("User-Agent") || "Mozilla/5.0",
            Accept: request.headers.get("Accept") || "*/*",
          },
        });

        const headers = new Headers(upstream.headers);
        headers.set("Access-Control-Allow-Origin", "*");
        // Node fetch transparently decompresses gzip/br/deflate streams, so forwarding
        // upstream Content-Encoding or Content-Length causes ERR_CONTENT_DECODING_FAILED.
        headers.delete("content-encoding");
        headers.delete("content-length");
        headers.delete("transfer-encoding");
        // Keep simulation running cleanly without third-party iframe frame-ancestor blocks
        headers.delete("X-Frame-Options");
        headers.delete("Content-Security-Policy");
        headers.delete("Content-Security-Policy-Report-Only");

        const contentType = upstream.headers.get("content-type") || "";

        // If not HTML (e.g. css, js, svg, mp3), pass through stream directly
        if (!contentType.includes("text/html")) {
          return new Response(upstream.body, {
            status: upstream.status,
            headers,
          });
        }

        // Rebrand HTML and inject submission bridge & confirm modal polyfill
        let html = await upstream.text();

        // 2a. Rebrand header logo with official Trường THPT Tam Giang emblem
        html = html.replace(
          /<span class="logo">[\s\S]*?<\/span>/gi,
          `<span class="logo" style="background:rgba(255,255,255,0.95);display:flex;align-items:center;justify-content:center;padding:3px;border-radius:9999px;box-shadow:0 2px 10px rgba(91,63,224,0.28)"><img alt="Logo Trường THPT Tam Giang" src="/logo-tamgiang.png" style="width:48px;height:48px;border-radius:50%;object-fit:cover"></span>`,
        );

        // 2b. Rebrand slogan
        html = html.replace(
          /<p class="slogan">[^<]*<\/p>/gi,
          `<p class="slogan">Trường THPT Tam Giang — Phòng Thí Nghiệm Vật Lý Số</p>`,
        );

        // 2c. Rebrand footer (both <div class="foot"> and <footer class="foot">)
        html = html.replace(
          /<(div|footer) class="foot">[\s\S]*?<\/\1>/gi,
          `<$1 class="foot"><b>Trường THPT Tam Giang — Phòng Thí Nghiệm Vật Lý Số</b><span>Cổng học tập & Khảo sát Vật lý trực quan THPT</span></$1>`,
        );

        // 2d. Clean up any remaining legacy branding, hotline, or external simulation links
        html = html.replace(/Hệ thống giáo dục Vật Lý Siêu Nhẩm/gi, "Trường THPT Tam Giang");
        html = html.replace(/Vật Lý Siêu Nhẩm/gi, "Trường THPT Tam Giang");
        html = html.replace(/VậtLý\.ai|VatLy\.ai/gi, "Trường THPT Tam Giang");
        html = html.replace(
          /Hotline:\s*0978\s*650\s*726\s*-\s*0326\s*425\s*111/gi,
          "Trường THPT Tam Giang",
        );
        html = html.replace(/https?:\/\/vatly\.ai\/api\/mo-phong\//gi, "/api/mo-phong/");
        html = html.replace(/<script[^>]*cloudflareinsights\.com[^>]*>[\s\S]*?<\/script>/gi, "");
        html = html.replace(/<script[^>]*>[\s\S]*?\/cdn-cgi\/rum[\s\S]*?<\/script>/gi, "");

        // 2e. Inject TamGiang Lavender-Purple & Deep-Navy Skin + Submission Bridge
        const lavenderThemeStyle = `
<style id="tamgiang-lavender-theme">
  /* 1. Exercise / Quiz Pages (.wrap) — Calm Muted Lavender + Crisp Cards + Deep Navy Text */
  body:has(.wrap) {
    color-scheme: light;
    --page: #e4e0f3;
    --board: #faf9fe;
    --board-2: #ffffff;
    --wood: #cdc5e8;
    --wood-dark: #bfb5e0;
    --line: #d4cce9;
    --chalk: #181f44;
    --chalk-dim: #52577a;
    --yellow: #5b3fe0;
    --blue: #5b3fe0;
    --pink: #dc2626;
    --green: #169e7b;
    background: #e4e0f3 !important;
    color: #181f44 !important;
  }
  body:has(.wrap) .wrap {
    max-width: 1120px;
    padding: 14px 18px 28px;
  }
  body:has(.wrap) .top {
    position: relative;
    overflow: hidden;
    background:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120' fill='none' stroke='%235b3fe0' stroke-opacity='0.14' stroke-width='2'%3E%3Cellipse cx='60' cy='60' rx='46' ry='18' transform='rotate(30 60 60)'/%3E%3Cellipse cx='60' cy='60' rx='46' ry='18' transform='rotate(-30 60 60)'/%3E%3Cellipse cx='60' cy='60' rx='46' ry='18' transform='rotate(90 60 60)'/%3E%3Ccircle cx='60' cy='60' r='5' fill='%235b3fe0' fill-opacity='0.18'/%3E%3C/svg%3E") right 18px center / 92px 92px no-repeat,
      linear-gradient(115deg, #e7e3f8 0%, #f7f5fd 52%, #cfc6f5 100%) !important;
    border: 1px solid #cbc3e8 !important;
    border-radius: 16px;
    padding: 13px 18px !important;
    margin-bottom: 12px !important;
    box-shadow: 0 6px 20px -10px rgba(68, 46, 178, 0.22);
  }
  body:has(.wrap) .top .slogan {
    color: #139472 !important;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  body:has(.wrap) .top h1 {
    color: #181f44 !important;
    font-weight: 800;
    font-size: 1.22rem;
    letter-spacing: -0.01em;
  }
  body:has(.wrap) .card {
    background: #faf9fe !important;
    border: 1px solid #d3cce9 !important;
    border-radius: 16px !important;
    box-shadow: 0 6px 20px -10px rgba(24, 31, 68, 0.14) !important;
    color: #181f44 !important;
    padding: 18px 20px !important;
    margin: 12px 0 !important;
  }
  body:has(.wrap) .board {
    border: 1.5px solid #d3cce9 !important;
    box-shadow: 0 8px 24px -12px rgba(91, 63, 224, 0.16) !important;
  }
  body:has(.wrap) .bar {
    background: rgba(250, 249, 254, 0.97) !important;
    backdrop-filter: blur(10px);
    border: 1px solid #ccc4e6 !important;
    border-radius: 16px;
    margin: 0 0 14px 0 !important;
    padding: 10px 16px !important;
    box-shadow: 0 6px 18px -8px rgba(24, 31, 68, 0.12);
  }
  body:has(.wrap) .bar .st { color: #52577a !important; font-size: 0.88rem; }
  body:has(.wrap) .bar .st b { color: #181f44 !important; }
  body:has(.wrap) .btn {
    border: 1px solid #cbc3e6 !important;
    background: #f5f3fc !important;
    color: #1e254d !important;
    border-radius: 9999px !important;
    padding: 6px 14px !important;
    font-weight: 700;
    font-size: 0.84rem;
    transition: all 0.15s ease;
  }
  body:has(.wrap) .btn:hover {
    border-color: #6b4eeb !important;
    background: #eae5fb !important;
  }
  body:has(.wrap) .bar-row .btn:not(.pri) {
    background: linear-gradient(135deg, #27206a, #3d3198) !important;
    border-color: #3d3198 !important;
    color: #ffffff !important;
    box-shadow: 0 3px 10px -3px rgba(39, 32, 106, 0.45);
  }
  body:has(.wrap) .bar-row .btn:not(.pri):hover {
    filter: brightness(1.1);
  }
  body:has(.wrap) .btn.pri {
    background: linear-gradient(135deg, #4b30c7, #7255f6) !important;
    border-color: #5b3fe0 !important;
    color: #ffffff !important;
    box-shadow: 0 4px 14px -4px rgba(91, 63, 224, 0.5);
  }
  body:has(.wrap) .nav {
    gap: 6px !important;
    padding: 8px 0 2px !important;
    align-items: center;
  }
  body:has(.wrap) .nav .gl {
    color: #d97706 !important;
    font-size: 0.78rem !important;
    font-weight: 800;
    margin-right: 4px;
  }
  body:has(.wrap) .nav a {
    border: 1px solid #d1cae8 !important;
    background: #f4f1fc !important;
    color: #252b54 !important;
    width: 28px !important;
    height: 28px !important;
    font-size: 0.78rem !important;
    font-weight: 700 !important;
    border-radius: 9999px !important;
    transition: all 0.14s ease;
  }
  body:has(.wrap) .nav a:hover {
    border-color: #6b4eeb !important;
    background: #e7e1fc !important;
  }
  body:has(.wrap) .nav a.done {
    background: linear-gradient(135deg, #5336db, #7b5ff7) !important;
    border-color: #5b3fe0 !important;
    color: #ffffff !important;
    box-shadow: 0 2px 8px rgba(91, 63, 224, 0.35);
  }
  body:has(.wrap) .nav a.ok {
    background: #169e7b !important;
    border-color: #169e7b !important;
    color: #ffffff !important;
  }
  body:has(.wrap) .nav a.bad {
    background: #dc2626 !important;
    border-color: #dc2626 !important;
    color: #ffffff !important;
  }
  body:has(.wrap) .part-h {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(circle at 92% 35%, rgba(255, 255, 255, 0.22) 0, rgba(255, 255, 255, 0.04) 55px, transparent 56px),
      linear-gradient(135deg, #3f27b5 0%, #5e41e4 55%, #846af8 100%);
    color: #ffffff !important;
    padding: 14px 20px 14px 58px;
    border-radius: 16px;
    margin: 20px 0 8px !important;
    font-size: 1.06rem !important;
    letter-spacing: 0.02em;
    box-shadow: 0 8px 22px -8px rgba(68, 46, 178, 0.45);
  }
  body:has(.wrap) .part-h::before {
    content: "";
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none' stroke='%23ffffff' stroke-width='2.6'%3E%3Cellipse cx='32' cy='32' rx='24' ry='10' transform='rotate(30 32 32)'/%3E%3Cellipse cx='32' cy='32' rx='24' ry='10' transform='rotate(-30 32 32)'/%3E%3Cellipse cx='32' cy='32' rx='24' ry='10' transform='rotate(90 32 32)'/%3E%3Ccircle cx='32' cy='32' r='3.5' fill='%23fcd34d' stroke='none'/%3E%3C/svg%3E") center / contain no-repeat;
  }
  body:has(.wrap) .part-note {
    color: #42476e !important;
    background: rgba(250, 249, 254, 0.72);
    border: 1px solid #d3cce9;
    border-radius: 12px;
    padding: 6px 14px;
    margin: 0 0 12px !important;
    font-size: 0.88rem !important;
    font-weight: 500;
  }
  body:has(.wrap) .guide {
    border-left: 3px solid #5b3fe0 !important;
    background: #ece8fb !important;
    color: #181f44 !important;
    border-radius: 0 12px 12px 0;
  }
  body:has(.wrap) .q .stem {
    font-size: 1rem;
    line-height: 1.55;
    color: #181f44;
    font-weight: 500;
  }
  body:has(.wrap) .qn {
    color: #d97706 !important;
    background: #fef3c7;
    border: 1px solid #fde68a;
    padding: 2px 10px;
    border-radius: 9px;
    margin-right: 8px;
    font-weight: 800;
    font-size: 0.92rem;
  }
  body:has(.wrap) .opts {
    gap: 10px !important;
    margin: 12px 0 6px !important;
  }
  body:has(.wrap) .opt {
    border: 1px solid #d5cee9 !important;
    background: #f4f1fc !important;
    color: #181f44 !important;
    border-radius: 14px !important;
    padding: 10px 14px !important;
    min-height: 46px !important;
    align-items: center !important;
    gap: 10px !important;
    transition: all 0.15s ease;
  }
  body:has(.wrap) .opt:hover:not(:disabled) {
    border-color: #6b4eeb !important;
    background: #eae4fd !important;
    transform: translateY(-1px);
  }
  body:has(.wrap) .opt .l {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 9999px;
    background: linear-gradient(135deg, #5336db, #7658f6);
    color: #ffffff !important;
    font-size: 0.78rem;
    font-weight: 800;
    box-shadow: 0 2px 6px rgba(91, 63, 224, 0.28);
  }
  body:has(.wrap) .opt.sel {
    border-color: #5b3fe0 !important;
    background: #e5dffd !important;
    box-shadow: 0 0 0 2px rgba(91, 63, 224, 0.16);
  }
  body:has(.wrap) .opt.ok {
    border-color: #169e7b !important;
    background: #e4f5ee !important;
  }
  body:has(.wrap) .opt.ok .l { background: #169e7b; }
  body:has(.wrap) .opt.bad {
    border-color: #dc2626 !important;
    background: #feeceb !important;
  }
  body:has(.wrap) .opt.bad .l { background: #dc2626; }
  body:has(.wrap) .item {
    border: 1px solid #d4cce9 !important;
    background: #f5f3fc !important;
    border-radius: 12px !important;
  }
  body:has(.wrap) .item .it b { color: #5b3fe0 !important; }
  body:has(.wrap) .ds button {
    border: 1px solid #d1cae8 !important;
    background: #faf9fe !important;
    color: #181f44 !important;
    border-radius: 8px !important;
  }
  body:has(.wrap) .ds button.sel {
    border-color: #5b3fe0 !important;
    background: #5b3fe0 !important;
    color: #ffffff !important;
  }
  body:has(.wrap) .ds button.ok {
    border-color: #169e7b !important;
    background: #169e7b !important;
    color: #ffffff !important;
  }
  body:has(.wrap) .ds button.bad {
    border-color: #dc2626 !important;
    background: #dc2626 !important;
    color: #ffffff !important;
  }
  body:has(.wrap) .ans input {
    background: #ffffff !important;
    border: 1.5px solid #c6bee3 !important;
    color: #181f44 !important;
    border-radius: 10px !important;
  }
  body:has(.wrap) .ans input:focus {
    border-color: #5b3fe0 !important;
    outline: none;
  }
  body:has(.wrap) .hint {
    background: #ece8fb !important;
    border-color: #7055f0 !important;
    color: #181f44 !important;
  }
  body:has(.wrap) .sol {
    background: #f3f0fc !important;
    border: 1px solid #d4cce9 !important;
    color: #181f44 !important;
    border-radius: 12px !important;
  }
  body:has(.wrap) .sol h4 { color: #5b3fe0 !important; }
  body:has(.wrap) .mode {
    background: #f5f3fc !important;
    border: 1.5px solid #d1cae8 !important;
    color: #181f44 !important;
    border-radius: 14px !important;
  }
  body:has(.wrap) .mode:hover {
    border-color: #5b3fe0 !important;
    background: #eae5fb !important;
  }
  body:has(.wrap) .mode b { color: #5b3fe0 !important; }
  body:has(.wrap) .mode span { color: #52577a !important; }
  body:has(.wrap) .fig {
    background: #14193a;
    border: 1px solid #2f3770;
    border-radius: 14px;
    padding: 12px 16px;
  }
  body:has(.wrap) .fig figcaption { color: #d5d7f0 !important; }
  body:has(.wrap) .foot {
    border-top: 1px solid #ccc4e6 !important;
    color: #52577a !important;
  }
  body:has(.wrap) .foot b { color: #5b3fe0 !important; }

  /* 2. Dark Mode Override for Exercise Pages (.wrap) */
  html.tg-dark body:has(.wrap) {
    color-scheme: dark;
    background: #0e1126 !important;
    color: #edebf8 !important;
    --chalk: #edebf8;
    --chalk-dim: #a2a6c8;
    --yellow: #a794ff;
    --green: #28c194;
  }
  html.tg-dark body:has(.wrap) .top {
    background: linear-gradient(120deg, #171d45 0%, #2b2968 65%, #5b3fe0 100%) !important;
    border-color: #343b70 !important;
  }
  html.tg-dark body:has(.wrap) .top h1 { color: #ffffff !important; }
  html.tg-dark body:has(.wrap) .top .slogan { color: #34d399 !important; }
  html.tg-dark body:has(.wrap) .card,
  html.tg-dark body:has(.wrap) .bar {
    background: #191e3f !important;
    border-color: #2d335e !important;
    color: #edebf8 !important;
  }
  html.tg-dark body:has(.wrap) .bar .st { color: #a2a6c8 !important; }
  html.tg-dark body:has(.wrap) .bar .st b { color: #ffffff !important; }
  html.tg-dark body:has(.wrap) .btn,
  html.tg-dark body:has(.wrap) .nav a,
  html.tg-dark body:has(.wrap) .opt,
  html.tg-dark body:has(.wrap) .item,
  html.tg-dark body:has(.wrap) .mode,
  html.tg-dark body:has(.wrap) .ds button,
  html.tg-dark body:has(.wrap) .ans input {
    background: #141834 !important;
    border-color: #303766 !important;
    color: #edebf8 !important;
  }
  html.tg-dark body:has(.wrap) .opt.sel {
    border-color: #7d65f6 !important;
    background: #27225c !important;
  }
  html.tg-dark body:has(.wrap) .opt.ok {
    border-color: #28c194 !important;
    background: #12362d !important;
  }
  html.tg-dark body:has(.wrap) .sol,
  html.tg-dark body:has(.wrap) .guide,
  html.tg-dark body:has(.wrap) .hint {
    background: #141834 !important;
    color: #edebf8 !important;
  }
  html.tg-dark body:has(.wrap) .foot {
    border-top-color: #2d335e !important;
    color: #a2a6c8 !important;
  }
  html.tg-dark body:has(.wrap) .foot b { color: #a794ff !important; }

  /* 3. Interactive Simulation & Theory Pages (.app) — Indigo Slate + Purple Tabs (Preserves Canvas Chalk Readability!) */
  body:has(.app) {
    background: #10142d !important;
    color: #f3f2fc !important;
    --board: #141938;
    --board-2: #1b224b;
    --wood: #363e75;
    --wood-dark: #232954;
    --yellow: #c4b5fd;
    --blue: #93c5fd;
    --chalk: #f3f2fc;
    --chalk-dim: #b4b8da;
  }
  body:has(.app) .top {
    border-bottom: 2px solid #5b3fe0 !important;
  }
  body:has(.app) .top .slogan {
    color: #34d399 !important;
  }
  body:has(.app) .tabs button[aria-selected="true"] {
    background: linear-gradient(135deg, #5b3fe0, #7055f0) !important;
    border-color: #7055f0 !important;
    color: #ffffff !important;
  }
  body:has(.app) .tabs button:hover,
  body:has(.app) .ctrl button:hover {
    border-color: #a794ff !important;
  }
  body:has(.app) .board {
    border-color: #363e75 !important;
    border-radius: 16px !important;
    box-shadow: inset 0 0 0 2px #232954, 0 12px 30px -10px rgba(0, 0, 0, 0.45) !important;
  }
  body:has(.app) .foot {
    border-top-color: #2d335e !important;
  }
  body:has(.app) .foot b { color: #a794ff !important; }

  /* Critical: Protect all raw physics canvases, SVGs, and media */
  canvas, svg, video { filter: none !important; }
</style>
`;

        const bridgeScript = `
${lavenderThemeStyle}
<script id="tamgiang-submission-bridge">
(function() {
  // Sync Dark/Light theme from parent app storage
  function syncTgTheme() {
    try {
      var t = localStorage.getItem('tamgiang_theme');
      if (t === 'dark') {
        document.documentElement.classList.add('tg-dark');
      } else {
        document.documentElement.classList.remove('tg-dark');
      }
    } catch(e) {}
  }
  syncTgTheme();
  window.addEventListener('storage', syncTgTheme);
  setInterval(syncTgTheme, 1200);

  // 1. Safe confirm polyfill so sandboxed iframes without native modal dialogs don't block submission
  var _origConfirm = window.confirm;
  window.confirm = function(msg) {
    try {
      if (typeof _origConfirm === 'function') {
        var res = _origConfirm(msg);
        if (typeof res === 'boolean') return res;
      }
    } catch(e) {
      console.warn('[TamGiang] Sandboxed confirm intercepted, auto-confirming:', e);
    }
    return true;
  };

  // 2. Submission Listener and Bridge
  function attachTamGiangBridge() {
    var submitB = document.getElementById('submitB');
    if (!submitB || submitB.__tgHooked) return;
    submitB.__tgHooked = true;

    var prevOnClick = submitB.onclick;
    submitB.onclick = function(e) {
      var isSubmitting = submitB.getAttribute('data-submitting') === 'true';
      if (isSubmitting) return;

      submitB.setAttribute('data-submitting', 'true');
      var originalText = submitB.textContent;
      submitB.textContent = 'Đang nộp bài...';

      try {
        if (typeof prevOnClick === 'function') {
          prevOnClick.call(submitB, e);
        }
      } catch (err) {
        console.error('[TamGiang] Error in original submission handler:', err);
      }

      setTimeout(function() {
        submitB.removeAttribute('data-submitting');
        submitB.textContent = originalText;

        try {
          if (typeof scoreNow === 'function' && typeof S !== 'undefined') {
            var r = scoreNow();
            var timeStr = (typeof clock === 'function') ? clock() : '00:00';
            var p1Len = (typeof P1 !== 'undefined' && Array.isArray(P1)) ? P1.length : 0;
            var p2Len = (typeof P2 !== 'undefined' && Array.isArray(P2)) ? P2.reduce(function(acc, q){ return acc + (q.it ? q.it.length : 0); }, 0) : 0;
            var p3Len = (typeof P3 !== 'undefined' && Array.isArray(P3)) ? P3.length : 0;
            var totalQ = p1Len + (typeof P2 !== 'undefined' ? P2.length : 0) + p3Len;

            var payload = {
              lessonPath: window.location.pathname.replace(/^\\/api\\/mo-phong\\/?/, ''),
              title: document.title || 'Bài tập Vật lý',
              mode: S.mode || 'thi',
              score: r ? r.ten : 0,
              rawScore: r ? r.raw : 0,
              correctCount: r ? (r.c1 + r.c2 + r.c3) : 0,
              totalQuestions: totalQ,
              p1: r ? { correct: r.c1, total: p1Len } : null,
              p2: r ? { correct: r.c2, total: p2Len } : null,
              p3: r ? { correct: r.c3, total: p3Len } : null,
              timeSpent: timeStr,
              submittedAt: new Date().toISOString()
            };

            // Post to parent window for react viewer modal & local persistence
            if (window.parent && window.parent !== window) {
              window.parent.postMessage({
                type: 'TAMGIANG_SUBMISSION_RESULT',
                payload: payload
              }, '*');
            }

            // Post to server storage API
            fetch('/api/submissions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            }).catch(function(err) {
              console.warn('[TamGiang] Could not post to /api/submissions:', err);
            });
          }
        } catch(ex) {
          console.error('[TamGiang] Error calculating submission data:', ex);
        }
      }, 150);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachTamGiangBridge);
  } else {
    attachTamGiangBridge();
  }
  setInterval(attachTamGiangBridge, 1000);
})();
</script>
`;

        if (html.includes("</head>")) {
          html = html.replace("</head>", bridgeScript + "</head>");
        } else if (html.includes("</body>")) {
          html = html.replace("</body>", bridgeScript + "</body>");
        } else {
          html += bridgeScript;
        }

        return new Response(html, {
          status: 200,
          headers,
        });
      } catch (err) {
        console.error("Simulation proxy error for", targetUrl, err);
      }
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

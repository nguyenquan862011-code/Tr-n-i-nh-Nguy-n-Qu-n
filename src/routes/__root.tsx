import { useMatches as useImportedMatches, useRouterState } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { audioManager } from "../lib/audio-manager";
import { AutoplayPromptBanner } from "../components/audio-controller";
import { APP_CONFIG } from "../lib/config";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-lg">
        <span className="inline-flex rounded-xl bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary">
          HTTP 404
        </span>
        <h1 className="mt-3 text-6xl font-extrabold tracking-tight text-foreground">404</h1>
        <h2 className="mt-3 text-xl font-bold text-foreground">Trang không tồn tại</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Đường dẫn bạn yêu cầu không tồn tại hoặc đã được di chuyển.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-[#7055F0]"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-lg">
        <h1 className="text-xl font-bold tracking-tight text-foreground">Không thể tải trang</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Đã xảy ra lỗi trong quá trình xử lý. Bạn có thể tải lại trang hoặc quay về trang chủ.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[#7055F0]"
          >
            Thử lại
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-input bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Về trang chủ
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Trường THPT Tam Giang — Nền tảng học tập & mô phỏng Vật lý hiện đại" },
      {
        name: "description",
        content:
          "Trường THPT Tam Giang: Nền tảng học tập và khám phá Vật lý trực quan, hiện đại mang phong cách phòng thí nghiệm kỹ thuật số.",
      },
      { name: "author", content: "Trường THPT Tam Giang" },
      {
        property: "og:title",
        content: "Trường THPT Tam Giang — Nền tảng học tập & mô phỏng Vật lý hiện đại",
      },
      {
        property: "og:description",
        content:
          "Trường THPT Tam Giang: Nền tảng học tập và khám phá Vật lý trực quan, hiện đại mang phong cách phòng thí nghiệm kỹ thuật số.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "icon", type: "image/png", href: "/logo-tamgiang.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    importedDocument?: {
      html?: import("react").HTMLAttributes<HTMLHtmlElement> & Record<`data-${string}`, string>;
      body?: import("react").HTMLAttributes<HTMLBodyElement> & Record<`data-${string}`, string>;
    };
  }
}

function RootShell({ children }: { children: ReactNode }) {
  const importedDocument = useImportedMatches({
    select: (matches) => matches.at(-1)?.staticData.importedDocument,
  });
  const htmlProps = importedDocument?.html;
  const htmlClassName = [htmlProps?.className].filter(Boolean).join(" ");

  return (
    <html lang="vi" suppressHydrationWarning {...htmlProps} className={htmlClassName || undefined}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('tamgiang_theme');
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {
                document.documentElement.classList.remove('dark');
              }
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Trường THPT Tam Giang — Phòng thí nghiệm Vật lý số",
              applicationCategory: "EducationalApplication",
              operatingSystem: "All",
              inLanguage: "vi",
              description:
                "Nền tảng học tập và mô phỏng Vật lý THPT trực quan gồm 777 bài học, 30 thí nghiệm kinh điển và sổ tay công thức.",
              provider: {
                "@type": "EducationalOrganization",
                name: "Trường THPT Tam Giang",
              },
            }),
          }}
        />
        <HeadContent />
      </head>
      <body
        {...importedDocument?.body}
        className="min-h-screen bg-background text-foreground antialiased selection:bg-[#5B3FE0]/20 selection:text-[#181F44] dark:selection:bg-[#7D65F6]/30 dark:selection:text-[#EDEBF8]"
      >
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Intelligent Background Audio Synchronization with route changes
  useEffect(() => {
    audioManager.onRouteChanged(pathname);
  }, [pathname]);

  // Attempt gentle autoplay when visiting homepage initially (if not disabled by user)
  useEffect(() => {
    if (pathname === "/" && typeof window !== "undefined") {
      try {
        const isExplicitlyDisabled =
          localStorage.getItem(APP_CONFIG.backgroundAudio.storageKeyEnabled) === "false";
        if (!isExplicitlyDisabled) {
          audioManager.play().catch((err) => {
            console.debug("[TamGiang Audio] Initial autoplay blocked by browser policy:", err);
          });
        }
      } catch (err) {
        console.warn("[TamGiang Audio] Storage read notice:", err);
      }
    }
  }, [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <AutoplayPromptBanner />
    </QueryClientProvider>
  );
}

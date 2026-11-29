import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { getLessonByPath } from "@/data/curriculum";
import { LessonHeader } from "@/components/lesson-header";
import { CurriculumSidebar } from "@/components/curriculum-sidebar";
import { SimulationViewer } from "@/components/simulation-viewer";
import { AlertCircle, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/mo-phong_/$")({
  head: ({ params }) => {
    const lesson = getLessonByPath(params._splat || "");
    const title = lesson
      ? `${lesson.name} — Mô phỏng Vật Lý | Trường THPT Tam Giang`
      : "Mô phỏng Vật Lý | Trường THPT Tam Giang";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: lesson
            ? `${lesson.name} - ${lesson.topic} (${lesson.grade}). Nền tảng học tập & mô phỏng Vật lý tương tác Trường THPT Tam Giang.`
            : "Nền tảng học tập & mô phỏng Vật lý tương tác Trường THPT Tam Giang",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: lesson
            ? `${lesson.name} - ${lesson.topic} (${lesson.grade}). Nền tảng học tập & mô phỏng Vật lý tương tác Trường THPT Tam Giang.`
            : "Nền tảng học tập & mô phỏng Vật lý tương tác Trường THPT Tam Giang",
        },
      ],
    };
  },
  component: DynamicLessonRoute,
});

function DynamicLessonRoute() {
  const { _splat } = Route.useParams();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const lesson = getLessonByPath(_splat || "");

  if (!lesson) {
    return (
      <div className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-background p-2 sm:p-2.5 lg:p-3 text-foreground">
        <LessonHeader
          onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
          isSidebarOpen={isSidebarOpen}
        />
        <div className="relative flex flex-1 min-h-0 gap-2.5">
          <CurriculumSidebar
            currentPath={_splat || ""}
            isOpen={isSidebarOpen}
            onToggle={() => setIsSidebarOpen((v) => !v)}
          />
          <main className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border bg-card/70 p-6 text-center shadow-sm">
            <div className="max-w-md space-y-4 rounded-3xl border border-border bg-card p-8 shadow-md">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#5B3FE0]/12 text-[#5B3FE0]">
                <AlertCircle className="size-6" />
              </div>
              <h1 className="text-xl font-bold">Không tìm thấy bài học</h1>
              <p className="text-xs text-muted-foreground">
                Đường dẫn{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">
                  /mo-phong/{_splat}
                </code>{" "}
                không khớp với bài học nào trong giáo trình 777 bài.
              </p>
              <div className="pt-2">
                <Link
                  to="/mo-phong"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-[#7055F0]"
                >
                  <ArrowLeft className="size-4" />
                  Quay lại Thư viện mô phỏng
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-background p-2 sm:p-2.5 lg:p-3 text-foreground">
      <LessonHeader
        lesson={lesson}
        onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
        isSidebarOpen={isSidebarOpen}
      />
      <div className="relative flex min-h-0 flex-1 gap-2.5">
        <CurriculumSidebar
          currentPath={lesson.fullPath}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen((v) => !v)}
        />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col" id="simulation-content">
          <SimulationViewer lesson={lesson} onToggleSidebar={() => setIsSidebarOpen((v) => !v)} />
        </main>
      </div>
    </div>
  );
}

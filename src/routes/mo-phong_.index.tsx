import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { Footer } from "@/components/footer";
import { AudioController } from "@/components/audio-controller";
import { ThemeToggle } from "@/components/theme-toggle";
import { curriculum, searchLessons, type CurriculumNode, type LessonMeta } from "@/data/curriculum";
import {
  getLessonKindMeta,
  getTopicVisual,
  HERO_LAB_BENCH_IMAGE,
  SIDEBAR_LAB_CARD_IMAGE,
} from "@/data/topic-visuals";
import { getDefaultLearningState, subscribeLearningState } from "@/lib/learning-store";
import {
  PanelLeft,
  Home,
  BookOpen,
  Search,
  X,
  ArrowRight,
  ListChecks,
  Calculator,
  Keyboard,
  Compass,
  Play,
  FlaskConical,
  Clock,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/mo-phong_/")({
  head: () => ({
    meta: [{ title: "Phòng thí nghiệm Vật lý số (777+ Mô phỏng) | Trường THPT Tam Giang" }],
  }),
  component: MoPhongCurriculumHub,
});

function resolveGradeSlugFromPreference(pref: string): string {
  if (pref === "Lớp 11") return "lop-11";
  if (pref === "Lớp 12") return "lop-12";
  return "lop-10";
}

interface ComputedTopicSummary {
  gradeSlug: string;
  gradeName: string;
  partSlug: string;
  partName: string;
  topicSlug: string;
  topicName: string;
  firstLessonPath: string | null;
  totalCount: number;
  theoryCount: number;
  exampleCount: number;
  exerciseCount: number;
  practiceCount: number;
}

function collectTopicSummaries(gradeNode: CurriculumNode): ComputedTopicSummary[] {
  const allLessons = Object.values(curriculum.lessons);
  const summaries: ComputedTopicSummary[] = [];

  for (const part of gradeNode.children || []) {
    for (const topic of part.children || []) {
      const matching = allLessons
        .filter(
          (l) =>
            l.gradeSlug === gradeNode.slug &&
            l.partSlug === part.slug &&
            l.topicSlug === topic.slug,
        )
        .sort((a, b) => a.index - b.index);

      let theoryCount = 0;
      let exampleCount = 0;
      let exerciseCount = 0;
      let practiceCount = 0;

      for (const item of matching) {
        if (item.kind === "theory") theoryCount += 1;
        else if (item.kind === "example") exampleCount += 1;
        else if (item.kind === "exercise") exerciseCount += 1;
        else if (item.kind === "practice") practiceCount += 1;
      }

      summaries.push({
        gradeSlug: gradeNode.slug,
        gradeName: gradeNode.name,
        partSlug: part.slug,
        partName: part.name,
        topicSlug: topic.slug,
        topicName: topic.name,
        firstLessonPath: matching[0]?.fullPath || null,
        totalCount: matching.length,
        theoryCount,
        exampleCount,
        exerciseCount,
        practiceCount,
      });
    }
  }

  return summaries;
}

function MoPhongCurriculumHub() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeGradeSlug, setActiveGradeSlug] = useState("lop-10");
  const [hubGradeFilter, setHubGradeFilter] = useState<string>("all");
  const [topicFilterQuery, setTopicFilterQuery] = useState("");
  const [highlightedTopicKey, setHighlightedTopicKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [learningState, setLearningState] = useState(getDefaultLearningState);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const syncedPrefRef = useRef(false);

  useEffect(() => {
    return subscribeLearningState((st) => {
      setLearningState(st);
      if (!syncedPrefRef.current) {
        syncedPrefRef.current = true;
        if (st.preferences.grade !== "all") {
          setActiveGradeSlug(resolveGradeSlugFromPreference(st.preferences.grade));
        }
      }
    });
  }, []);

  const handleFocusSearch = () => {
    setIsSidebarOpen(true);
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  const handleOpenTopic = (gradeSlug: string, partSlug: string, topicSlug: string) => {
    setIsSidebarOpen(true);
    setActiveGradeSlug(gradeSlug);
    const key = `${partSlug}/${topicSlug}`;
    setHighlightedTopicKey(key);
    setSearchQuery("");
    requestAnimationFrame(() => {
      document.getElementById(`sidebar-topic-${topicSlug}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        setIsSidebarOpen(true);
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchLessons(searchQuery).slice(0, 60);
  }, [searchQuery]);

  const activeGradeNode = useMemo(() => {
    return curriculum.tree.find((g) => g.slug === activeGradeSlug) || curriculum.tree[0];
  }, [activeGradeSlug]);

  const gradeSections = useMemo(() => {
    return curriculum.tree.map((grade) => ({
      grade,
      topics: collectTopicSummaries(grade),
    }));
  }, []);

  const resumeLesson = useMemo(() => {
    const firstViewed = learningState.viewedLessons[0];
    return firstViewed ? curriculum.lessons[firstViewed] || null : null;
  }, [learningState.viewedLessons]);

  const favoriteLessonItems = useMemo(() => {
    return learningState.favoriteLessons
      .map((path) => curriculum.lessons[path])
      .filter((item): item is LessonMeta => Boolean(item))
      .slice(0, 4);
  }, [learningState.favoriteLessons]);

  const filteredGradeSections = useMemo(() => {
    const q = topicFilterQuery.trim().toLowerCase();
    return gradeSections
      .filter(({ grade }) => hubGradeFilter === "all" || grade.slug === hubGradeFilter)
      .map(({ grade, topics }) => ({
        grade,
        topics: q
          ? topics.filter(
              (t) => t.topicName.toLowerCase().includes(q) || t.partName.toLowerCase().includes(q),
            )
          : topics,
      }))
      .filter(({ topics }) => topics.length > 0);
  }, [gradeSections, hubGradeFilter, topicFilterQuery]);

  const kindTotals = useMemo(() => {
    const all = Object.values(curriculum.lessons);
    let theory = 0;
    let example = 0;
    let exercise = 0;
    let practice = 0;
    for (const l of all) {
      if (l.kind === "theory") theory += 1;
      else if (l.kind === "example") example += 1;
      else if (l.kind === "exercise") exercise += 1;
      else if (l.kind === "practice") practice += 1;
    }
    return { theory, example, exercise, practice };
  }, []);

  return (
    <div
      className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-background p-2 sm:p-2.5 lg:p-3 text-foreground"
      lang="vi"
    >
      {/* Header Row: Left Brand Capsule Aligned with Sidebar + Right Frosted Lavender Capsule */}
      <header className="flex shrink-0 items-stretch gap-2.5 text-foreground">
        <div
          className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-[#343C75] bg-gradient-to-r from-[#13183A] via-[#1B2150] to-[#262E69] px-2.5 py-1.5 text-white shadow-sm transition-all duration-200 ${
            isSidebarOpen ? "md:w-[19rem] lg:w-[20rem]" : "w-auto"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className={`flex size-8.5 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                isSidebarOpen
                  ? "border-[#8B75FF]/60 bg-gradient-to-br from-[#5B3FE0] to-[#7D65F6] text-white shadow-[0_2px_10px_rgba(91,63,224,0.45)]"
                  : "border-white/15 bg-white/10 text-indigo-100 hover:bg-white/20 hover:text-white"
              }`}
              title="Ẩn / hiện thanh giáo trình (Phím B)"
              aria-label="Ẩn / hiện thanh giáo trình"
            >
              <PanelLeft className="size-4" />
            </button>

            <Link
              to="/"
              className="flex shrink-0 items-center gap-2 rounded-xl pr-1 focus-visible:ring-2 focus-visible:ring-[#7055F0]"
              title="Trường THPT Tam Giang — Về trang chủ"
            >
              <Logo size="sm" />
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border border-[#C6BEE3] bg-[#F1EEF9]/95 dark:border-[#2D335E] dark:bg-[#141936]/95 px-3 py-1.5 shadow-xs backdrop-blur-md">
          <span className="truncate text-xs sm:text-[13px] font-bold text-[#5B3FE0] dark:text-[#A794FF]">
            Thư viện Giáo trình & Phòng Thí Nghiệm Số ({curriculum.total} bài)
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            <AudioController />
            <ThemeToggle className="!size-8.5 !rounded-xl !border-[#D2CCE9] !bg-[#FAF9FE] dark:!border-[#2D335E] dark:!bg-[#1B2145]" />
            <Link
              to="/cong-thuc"
              className="hidden lg:flex h-8.5 items-center gap-1.5 rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-xs font-semibold text-[#3D2BA6] hover:border-[#5B3FE0]/45 hover:bg-secondary dark:border-[#2D335E] dark:bg-[#1B2145] dark:text-[#C4B8FF] transition-colors"
            >
              <Calculator className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
              <span>Công thức</span>
            </Link>
            <Link
              to="/tai-lieu"
              className="hidden sm:flex h-8.5 items-center gap-1.5 rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-xs font-semibold text-[#3D2BA6] hover:border-[#5B3FE0]/45 hover:bg-secondary dark:border-[#2D335E] dark:bg-[#1B2145] dark:text-[#C4B8FF] transition-colors"
            >
              <BookOpen className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
              <span>Tài liệu</span>
            </Link>
            <Link
              to="/"
              className="flex h-8.5 items-center gap-1.5 rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-xs font-semibold text-foreground hover:border-[#5B3FE0]/45 hover:bg-secondary dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors"
              title="Về trang chủ"
            >
              <Home className="size-3.5" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 gap-2.5">
        {/* Mobile Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#10142D]/55 backdrop-blur-xs md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Collapsible Deep-Indigo Curriculum Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[19rem] max-w-[88vw] shrink-0 flex-col border border-[#2D356A] bg-gradient-to-b from-[#13183B] via-[#171E47] to-[#1D2454] text-[#ECEAF8] shadow-lg transition-[transform,width] duration-300 ease-out md:static md:z-auto md:w-[19rem] lg:w-[20rem] md:rounded-2xl md:overflow-hidden ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full md:hidden"
          }`}
          aria-label="Giáo trình 777 bài mô phỏng"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-[#A794FF]" />
              <h2 className="text-xs font-bold tracking-wider text-white uppercase">
                Giáo trình ({curriculum.total} bài)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="flex size-7 items-center justify-center rounded-lg text-indigo-200 hover:bg-white/10 md:hidden"
              aria-label="Đóng giáo trình"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="px-3 pt-3 pb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-indigo-300/75" />
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Tìm bài học, chủ đề (Phím /)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8.5 w-full rounded-xl border border-white/15 bg-[#0F1430]/80 pr-7 pl-8 text-xs text-white placeholder:text-indigo-200/55 focus:border-[#7055F0] focus:bg-[#0D1129] focus:outline-hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-indigo-200/70 hover:text-white"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {!searchQuery && (
            <div className="grid grid-cols-3 gap-1.5 px-3 pb-2.5 text-xs border-b border-white/10">
              {curriculum.tree.map((grade) => {
                const isActive = grade.slug === activeGradeSlug;
                return (
                  <button
                    key={grade.slug}
                    type="button"
                    onClick={() => {
                      setActiveGradeSlug(grade.slug);
                      setHighlightedTopicKey(null);
                    }}
                    className={`rounded-xl py-2 font-semibold transition-all whitespace-nowrap ${
                      isActive
                        ? "bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] text-white shadow-sm"
                        : "border border-white/12 bg-white/6 text-indigo-100/80 hover:bg-white/12 hover:text-white"
                    }`}
                  >
                    {grade.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {searchQuery ? (
              <div className="space-y-1.5">
                <div className="px-1.5 text-[11px] font-semibold text-indigo-200/80">
                  Tìm thấy {searchResults.length} bài
                </div>
                {searchResults.length === 0 ? (
                  <p className="px-2 py-6 text-center text-xs text-indigo-200/70">
                    Không có bài học nào khớp từ khóa.
                  </p>
                ) : (
                  searchResults.map((lesson) => {
                    const badge = getLessonKindMeta(lesson.kind);
                    return (
                      <Link
                        key={lesson.fullPath}
                        to="/mo-phong/$"
                        params={{ _splat: lesson.fullPath }}
                        className="flex flex-col gap-0.5 rounded-xl border border-transparent px-2.5 py-2 text-xs transition-colors hover:border-white/15 hover:bg-white/8"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate font-medium text-white">{lesson.name}</span>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.2 font-mono text-[9px] ${badge.badgeClass}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <span className="truncate text-[10px] text-indigo-200/70">
                          {lesson.grade} · {lesson.topic}
                        </span>
                      </Link>
                    );
                  })
                )}
              </div>
            ) : (
              activeGradeNode?.children?.map((part) => (
                <div key={part.slug} className="space-y-3">
                  <div className="px-1 text-[10px] font-bold tracking-wider text-[#A794FF] uppercase">
                    {part.name}
                  </div>
                  {part.children?.map((topic) => {
                    const topicKey = `${part.slug}/${topic.slug}`;
                    const isHighlighted = highlightedTopicKey === topicKey;
                    return (
                      <div
                        key={topic.slug}
                        id={`sidebar-topic-${topic.slug}`}
                        className="space-y-2 scroll-mt-3"
                      >
                        <div
                          className={`sticky top-0 z-10 rounded-xl border px-2.5 py-1.5 backdrop-blur-xs ${
                            isHighlighted
                              ? "border-[#4CE0B3] bg-[#22B88D]/20"
                              : "border-white/12 bg-[#1B2252]/95"
                          }`}
                        >
                          <h3 className="text-[11px] font-bold leading-snug text-white">
                            {topic.name}
                          </h3>
                        </div>

                        <div className="space-y-2.5 pl-1">
                          {topic.children?.map((bai) => (
                            <div key={bai.slug} className="space-y-1">
                              <div className="px-2 py-0.5 text-[11px] font-semibold text-indigo-100/90 truncate">
                                {bai.name}
                              </div>
                              <div className="space-y-0.5">
                                {bai.children?.map((item) => {
                                  const slugPath = item.slugPath || [
                                    activeGradeNode.slug,
                                    part.slug,
                                    topic.slug,
                                    bai.slug,
                                    item.slug,
                                  ];
                                  const fullPath = slugPath.join("/");
                                  const meta: LessonMeta | undefined = curriculum.lessons[fullPath];
                                  const badge = getLessonKindMeta(meta?.kind || "other");
                                  return (
                                    <Link
                                      key={fullPath}
                                      to="/mo-phong/$"
                                      params={{ _splat: fullPath }}
                                      className="flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-indigo-100/85 hover:bg-[#5B3FE0] hover:text-white transition-colors"
                                    >
                                      <span className="flex min-w-0 items-center gap-1.5">
                                        <span
                                          className={`size-1.5 shrink-0 rounded-full ${badge.dotClass}`}
                                          title={badge.label}
                                        />
                                        <span className="truncate">{item.name}</span>
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          <div className="shrink-0 border-t border-white/10 bg-[#111636]/90 p-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-gradient-to-br from-[#232A63]/90 to-[#181E4A]/95 p-2.5 shadow-2xs">
              <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#121638]">
                <img
                  src={SIDEBAR_LAB_CARD_IMAGE.src}
                  alt={SIDEBAR_LAB_CARD_IMAGE.alt}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-bold text-white">
                  Phòng Thí Nghiệm Vật Lý Số
                </div>
                <div className="truncate text-[10px] text-indigo-200/80">
                  Khám phá - Thực hành - Sáng tạo
                </div>
                <Link
                  to="/thi-nghiem-kinh-dien"
                  className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#53D5A5] hover:underline"
                >
                  <FlaskConical className="size-3" />
                  <span>Xem 30+ Thí nghiệm Kinh điển</span>
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Scrollable Curriculum Hub Content */}
        <main
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#C6BEE3] dark:border-[#2D335E] shadow-sm"
          id="simulation-content"
        >
          <div className="min-h-0 flex-1 overflow-y-auto bg-card/45 dark:bg-background">
            {/* Hero Banner */}
            <section className="relative overflow-hidden border-b border-border bg-[#14193E] text-white">
              <img
                src={HERO_LAB_BENCH_IMAGE.src}
                alt={HERO_LAB_BENCH_IMAGE.alt}
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full object-cover opacity-40"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#13183A]/95 via-[#1C2258]/88 to-[#31287A]/68"
              />

              <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl space-y-3">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6BCFF]">
                      Trường THPT Tam Giang · Chương trình Vật lý phổ thông
                    </p>
                    <h1 className="text-balance text-2xl font-extrabold tracking-tight sm:text-4xl">
                      Kho {curriculum.total}+ Mô Phỏng & Bài Học Tương Tác
                    </h1>
                    <p className="text-xs sm:text-sm leading-relaxed text-indigo-100/90">
                      Chọn chuyên đề Lớp 10, Lớp 11, Lớp 12 hoặc tìm nhanh theo từ khóa. Mỗi bài học
                      đi kèm hình ảnh phòng thí nghiệm thực tế, mô phỏng trực quan và bài tập tự
                      kiểm tra.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={handleFocusSearch}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 transition-all"
                      >
                        <Search className="size-3.5" />
                        <span>Tìm bài học nhanh (Phím /)</span>
                      </button>

                      {curriculum.tree.map((g) => (
                        <button
                          key={g.slug}
                          type="button"
                          onClick={() => {
                            setActiveGradeSlug(g.slug);
                            setHubGradeFilter(g.slug);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                        >
                          <span>{g.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Curriculum Kind Stats */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 shrink-0 tabular-nums">
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                      <div className="font-mono text-lg font-extrabold text-[#A794FF]">
                        {kindTotals.theory}
                      </div>
                      <div className="text-[11px] text-indigo-100">Lý thuyết</div>
                    </div>
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                      <div className="font-mono text-lg font-extrabold text-amber-300">
                        {kindTotals.example}
                      </div>
                      <div className="text-[11px] text-indigo-100">Ví dụ minh họa</div>
                    </div>
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                      <div className="font-mono text-lg font-extrabold text-[#4CE0B3]">
                        {kindTotals.exercise}
                      </div>
                      <div className="text-[11px] text-indigo-100">Bài tập</div>
                    </div>
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                      <div className="font-mono text-lg font-extrabold text-violet-300">
                        {kindTotals.practice}
                      </div>
                      <div className="text-[11px] text-indigo-100">Luyện tập</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Main Curriculum Workspace */}
            <div className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8">
              {/* Quick Resume & Saved Favorites Strip */}
              {(resumeLesson || favoriteLessonItems.length > 0) && (
                <section aria-label="Học tiếp và bài đã lưu" className="grid gap-3 md:grid-cols-2">
                  {resumeLesson && (
                    <Link
                      to="/mo-phong/$"
                      params={{ _splat: resumeLesson.fullPath }}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#169E7B]/35 bg-[#E6F4F0] dark:bg-[#169E7B]/16 px-4 py-3 text-left transition-colors hover:border-[#169E7B]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#169E7B] text-white">
                          <Clock className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#117A5F] dark:text-[#4CE0B3]">
                            Tiếp tục bài gần nhất
                          </div>
                          <div className="truncate text-xs font-bold text-foreground">
                            {resumeLesson.name}
                          </div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {resumeLesson.grade} · {resumeLesson.topic}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-[#117A5F] dark:text-[#4CE0B3]" />
                    </Link>
                  )}

                  {favoriteLessonItems.length > 0 && (
                    <div className="flex flex-col justify-center rounded-2xl border border-border bg-card px-4 py-3 shadow-2xs">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          <Star className="size-3.5 fill-amber-400 text-amber-500" />
                          Bài học đã lưu ({learningState.favoriteLessons.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {favoriteLessonItems.map((fav) => (
                          <Link
                            key={fav.fullPath}
                            to="/mo-phong/$"
                            params={{ _splat: fav.fullPath }}
                            className="inline-flex max-w-[14rem] items-center gap-1 truncate rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-[#5B3FE0] hover:bg-secondary transition-colors"
                          >
                            <span className="truncate">{fav.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Grade & Topic Quick Filter Bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Lọc theo khối lớp"
                >
                  {[
                    { slug: "all", label: "Tất cả khối" },
                    ...curriculum.tree.map((g) => ({ slug: g.slug, label: g.name })),
                  ].map((item) => {
                    const active = hubGradeFilter === item.slug;
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          setHubGradeFilter(item.slug);
                          if (item.slug !== "all") {
                            setActiveGradeSlug(item.slug);
                          }
                        }}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#5B3FE0] text-white shadow-2xs"
                            : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={topicFilterQuery}
                    onChange={(e) => setTopicFilterQuery(e.target.value)}
                    placeholder="Lọc nhanh tên chủ đề..."
                    className="h-9 w-full rounded-xl border border-border bg-background pr-8 pl-8.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#5B3FE0] focus:outline-hidden"
                  />
                  {topicFilterQuery && (
                    <button
                      type="button"
                      onClick={() => setTopicFilterQuery("")}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label="Xóa lọc chủ đề"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {filteredGradeSections.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-xs text-muted-foreground">
                  Không tìm thấy chủ đề phù hợp với từ khóa "{topicFilterQuery}".{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setTopicFilterQuery("");
                      setHubGradeFilter("all");
                    }}
                    className="font-semibold text-[#5B3FE0] hover:underline"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              )}

              {/* Dynamic Grade 10, 11, 12 Topic Catalogs with Real Physics Photos */}
              {filteredGradeSections.map(({ grade, topics }) => {
                return (
                  <section
                    key={grade.slug}
                    id={grade.slug}
                    aria-labelledby={`heading-${grade.slug}`}
                    className="space-y-5 scroll-mt-6"
                  >
                    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-3">
                      <div>
                        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                          Chương trình GDPT Mới
                        </span>
                        <h2
                          id={`heading-${grade.slug}`}
                          className="text-2xl font-extrabold tracking-tight text-foreground"
                        >
                          {grade.name}
                        </h2>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {topics.length} chủ đề · {topics.reduce((acc, t) => acc + t.totalCount, 0)}{" "}
                        bài mô phỏng
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                      {topics.map((topic) => {
                        const visual = getTopicVisual(
                          `${topic.gradeName} ${topic.partName} ${topic.topicName}`,
                        );
                        const total = Math.max(1, topic.totalCount);
                        const pTheory = (topic.theoryCount / total) * 100;
                        const pExample = (topic.exampleCount / total) * 100;
                        const pExercise = (topic.exerciseCount / total) * 100;
                        const pPractice = (topic.practiceCount / total) * 100;

                        return (
                          <article
                            key={`${topic.partSlug}/${topic.topicSlug}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B3FE0]/55 hover:shadow-md"
                          >
                            {/* Topic Real Lab Photo Cover */}
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#14193E]">
                              <img
                                src={visual.imageSrc}
                                alt={visual.imageAlt}
                                referrerPolicy="no-referrer"
                                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#121636]/85 via-[#121636]/25 to-transparent" />
                              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                <span
                                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold shadow-xs ${visual.badgeClass}`}
                                >
                                  {visual.domainLabel}
                                </span>
                              </div>
                              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-200">
                                  {topic.partName}
                                </span>
                                <span className="font-mono text-xs font-bold tabular-nums text-[#4CE0B3]">
                                  {topic.totalCount} bài
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                              <h3 className="text-base font-bold leading-snug text-foreground group-hover:text-[#5B3FE0] dark:group-hover:text-[#A794FF] transition-colors">
                                {topic.topicName}
                              </h3>
                              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                {visual.summaryHint}
                              </p>

                              {/* Proportional 4-step Ratio Bar */}
                              <div className="mt-4 flex h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                                <div
                                  style={{ width: `${pTheory}%` }}
                                  className="bg-[#5B3FE0]"
                                  title={`${topic.theoryCount} Lý thuyết`}
                                />
                                <div
                                  style={{ width: `${pExample}%` }}
                                  className="bg-amber-500"
                                  title={`${topic.exampleCount} Ví dụ`}
                                />
                                <div
                                  style={{ width: `${pExercise}%` }}
                                  className="bg-[#169E7B]"
                                  title={`${topic.exerciseCount} Bài tập`}
                                />
                                <div
                                  style={{ width: `${pPractice}%` }}
                                  className="bg-violet-500"
                                  title={`${topic.practiceCount} Luyện tập`}
                                />
                              </div>

                              <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 pb-4 text-[11px] text-muted-foreground tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <span className="size-1.5 rounded-full bg-[#5B3FE0]" />
                                  {topic.theoryCount} lý thuyết
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="size-1.5 rounded-full bg-amber-500" />
                                  {topic.exampleCount} ví dụ
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="size-1.5 rounded-full bg-[#169E7B]" />
                                  {topic.exerciseCount} bài tập
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="size-1.5 rounded-full bg-violet-500" />
                                  {topic.practiceCount} luyện tập
                                </span>
                              </div>

                              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
                                {topic.firstLessonPath ? (
                                  <Link
                                    to="/mo-phong/$"
                                    params={{ _splat: topic.firstLessonPath }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B3FE0] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7055F0] transition-colors"
                                  >
                                    <Play className="size-3 fill-current" />
                                    <span>Bắt đầu</span>
                                  </Link>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    Đang cập nhật
                                  </span>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenTopic(
                                      topic.gradeSlug,
                                      topic.partSlug,
                                      topic.topicSlug,
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/60 px-3 py-2 text-xs font-medium text-foreground hover:border-[#5B3FE0] hover:bg-secondary transition-colors"
                                  aria-label={`Xem danh sách bài của ${topic.topicName} trong giáo trình`}
                                >
                                  <ListChecks className="size-3.5 text-[#5B3FE0]" />
                                  <span>Danh sách bài</span>
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {/* 4-Step Learning Roadmap + Keyboard Shortcuts */}
              <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
                <section
                  className="rounded-3xl border border-border bg-card p-6 shadow-xs"
                  aria-labelledby="path-title"
                >
                  <h2 className="text-lg font-bold tracking-tight" id="path-title">
                    Lộ trình 4 bước trong mỗi bài
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Giáo trình sắp xếp theo trình tự khám phá trực quan — phân biệt nhanh bằng mã
                    màu.
                  </p>
                  <ol className="mt-6 grid gap-4 sm:grid-cols-4 sm:gap-3">
                    {[
                      {
                        step: 1,
                        title: "Lý thuyết",
                        count: kindTotals.theory,
                        desc: "Quan sát hiện tượng, hiểu bản chất",
                        color: "bg-[#5B3FE0]",
                      },
                      {
                        step: 2,
                        title: "Ví dụ",
                        count: kindTotals.example,
                        desc: "Phân tích từng bước qua mô phỏng",
                        color: "bg-amber-500",
                      },
                      {
                        step: 3,
                        title: "Bài tập",
                        count: kindTotals.exercise,
                        desc: "Tự tái hiện và kiểm chứng",
                        color: "bg-[#169E7B]",
                      },
                      {
                        step: 4,
                        title: "Luyện tập",
                        count: kindTotals.practice,
                        desc: "Vận dụng theo mức độ P1 → P3",
                        color: "bg-violet-500",
                      },
                    ].map((s) => (
                      <li
                        key={s.step}
                        className="flex gap-3 sm:flex-col sm:items-center sm:text-center"
                      >
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold text-white shadow-xs ${s.color}`}
                        >
                          {s.step}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-foreground">
                            {s.title}{" "}
                            <span className="ml-1 font-mono text-[11px] font-normal text-muted-foreground tabular-nums">
                              ({s.count})
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                            {s.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                <section
                  className="rounded-3xl border border-border bg-card p-6 shadow-xs"
                  aria-labelledby="shortcut-heading"
                >
                  <h2 className="flex items-center gap-2 text-lg font-bold" id="shortcut-heading">
                    <Keyboard className="size-5 text-[#5B3FE0] dark:text-[#A794FF]" />
                    <span>Phím tắt trong Phòng Lab</span>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Thao tác nhanh khi đang chạy mô phỏng bài học:
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    {[
                      { k: "B", label: "Đóng / mở giáo trình" },
                      { k: "/", label: "Tìm nhanh bài học" },
                      { k: "[", label: "Bài học trước" },
                      { k: "]", label: "Bài học sau" },
                      { k: "R", label: "Tải lại mô phỏng" },
                      { k: "F", label: "Toàn màn hình" },
                    ].map((item) => (
                      <div
                        key={item.k}
                        className="flex items-center justify-between rounded-xl border border-border bg-secondary/45 px-3 py-2"
                      >
                        <span className="text-[11px] text-muted-foreground">{item.label}</span>
                        <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                          {item.k}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Lab Guide Banner */}
              <aside
                className="relative overflow-hidden rounded-3xl border border-[#343C78] bg-gradient-to-r from-[#14193E] via-[#1C2358] to-[#3B2E8C] p-8 text-white shadow-md"
                aria-labelledby="lab-guide-title"
              >
                <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-xl space-y-2">
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-[#C6BCFF] uppercase">
                      Phòng Thí Nghiệm Số · Trường THPT Tam Giang
                    </p>
                    <h2
                      className="text-xl font-bold tracking-tight md:text-2xl"
                      id="lab-guide-title"
                    >
                      Học thông qua quan sát và tương tác
                    </h2>
                    <p className="text-xs leading-relaxed text-indigo-100/90">
                      Toàn bộ {curriculum.total} bài học và mô phỏng được biên soạn bám sát chương
                      trình giáo dục phổ thông mới, giúp học sinh nhìn thấy chuyển động, sóng và
                      trường lực một cách sống động.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <Link
                      to="/tai-lieu"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] px-4 py-2.5 text-xs font-bold text-white hover:brightness-110 transition-all"
                    >
                      <BookOpen className="size-4" />
                      <span>Mở Kho tài liệu Vật lý</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                    <Link
                      to="/"
                      hash="phuong-phap"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      <Compass className="size-4" />
                      <span>Phương pháp 4 bước</span>
                    </Link>
                  </div>
                </div>
              </aside>
            </div>

            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
}

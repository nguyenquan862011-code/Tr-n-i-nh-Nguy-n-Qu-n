import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { ExperimentPhoto } from "@/components/experiment-photo";
import { LabWorkbench } from "@/components/lab-workbench";
import { getLessonByPath } from "@/data/curriculum";
import {
  THPT_LABS,
  computeLabMeasurementStats,
  countLabsByGrade,
  getLabsByDomain,
  getLabsByGrade,
  type ThptGrade,
  type ThptLab,
} from "@/lib/thpt-labs";
import { SIMULATION_DOMAINS, type SimulationDomainId } from "@/lib/physics-simulations";
import {
  getDefaultLearningState,
  markLabCompleted,
  subscribeLearningState,
  toggleFavoriteItem,
  type LearningState,
} from "@/lib/learning-store";
import {
  FlaskConical,
  GraduationCap,
  Target,
  Wrench,
  ListChecks,
  CheckCircle2,
  Circle,
  Calculator,
  Star,
  BookOpen,
  Clock,
  Sigma,
  RotateCcw,
  TrendingUp,
  Info,
  Printer,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/thi-nghiem-thpt")({
  head: () => ({
    meta: [
      {
        title: "Phòng thí nghiệm THPT — 9 bài thực hành Vật lý | Trường THPT Tam Giang",
      },
      {
        name: "description",
        content:
          "Danh mục 9 bài thực hành Vật lý THPT theo chương trình GDPT 2018 (Lớp 10, 11, 12): mục tiêu, dụng cụ, các bước tiến hành, công thức, máy tính sai số theo chuẩn thực hành.",
      },
      {
        property: "og:title",
        content: "Phòng thí nghiệm THPT — 9 bài thực hành Vật lý | Trường THPT Tam Giang",
      },
      {
        property: "og:description",
        content:
          "9 bài thực hành Vật lý THPT gắn với mô phỏng tương tác, kèm máy tính sai số ΔA = ΔĀ + Δ_dc.",
      },
    ],
  }),
  component: ThptLabPage,
});

const GRADE_OPTIONS: { id: "all" | ThptGrade; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "Lớp 10", label: "Lớp 10" },
  { id: "Lớp 11", label: "Lớp 11" },
  { id: "Lớp 12", label: "Lớp 12" },
];

const DOMAIN_OPTIONS: { id: "all" | SimulationDomainId; label: string }[] = [
  { id: "all", label: "Tất cả lĩnh vực" },
  ...SIMULATION_DOMAINS.map((d) => ({ id: d.id, label: d.shortTitle })),
];

function getDomainMeta(domain: SimulationDomainId) {
  return SIMULATION_DOMAINS.find((d) => d.id === domain) ?? SIMULATION_DOMAINS[0]!;
}

function formatNumber(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function ThptLabPage() {
  const [gradeFilter, setGradeFilter] = useState<"all" | ThptGrade>("all");
  const [domainFilter, setDomainFilter] = useState<"all" | SimulationDomainId>("all");
  const [selectedLabId, setSelectedLabId] = useState<string>(THPT_LABS[0]!.id);
  const [learningState, setLearningState] = useState<LearningState>(() =>
    getDefaultLearningState(),
  );

  // Sổ số liệu của bài đang chọn — nguồn dữ liệu duy nhất cho máy tính sai số.
  // Khởi tạo bằng số liệu gợi ý để bảng có nội dung ngay lần render đầu (kể cả SSR).
  const [readingsByLab, setReadingsByLab] = useState<Record<string, number[]>>(() => ({
    [THPT_LABS[0]!.id]: [...THPT_LABS[0]!.sampleReadings],
  }));
  const [instrumentError, setInstrumentError] = useState<number>(
    () => THPT_LABS[0]!.defaultInstrumentError,
  );
  const [loadedLabId, setLoadedLabId] = useState<string>(THPT_LABS[0]!.id);

  useEffect(() => {
    setLearningState(getDefaultLearningState());
    return subscribeLearningState(setLearningState);
  }, []);

  const counts = useMemo(() => countLabsByGrade(), []);

  const filteredLabs = useMemo(() => {
    let labs = THPT_LABS;
    if (gradeFilter !== "all") labs = labs.filter((l) => l.grade === gradeFilter);
    if (domainFilter !== "all") labs = labs.filter((l) => l.domain === domainFilter);
    return labs;
  }, [gradeFilter, domainFilter]);

  const activeLab = useMemo(
    () => filteredLabs.find((l) => l.id === selectedLabId) ?? filteredLabs[0] ?? THPT_LABS[0]!,
    [filteredLabs, selectedLabId],
  );

  // Khi chọn bài khác: nạp bộ số liệu gợi ý của bài đó (giữ số liệu đã đo của bài cũ)
  useEffect(() => {
    if (loadedLabId === activeLab.id) return;
    setLoadedLabId(activeLab.id);
    setReadingsByLab((prev) =>
      prev[activeLab.id] ? prev : { ...prev, [activeLab.id]: [...activeLab.sampleReadings] },
    );
    setInstrumentError(activeLab.defaultInstrumentError);
  }, [activeLab, loadedLabId]);

  const readings = useMemo(
    () => readingsByLab[activeLab.id] ?? [],
    [readingsByLab, activeLab.id],
  );

  const setReadings = (next: number[] | ((prev: number[]) => number[])) => {
    setReadingsByLab((prev) => {
      const current = prev[activeLab.id] ?? [];
      const value = typeof next === "function" ? next(current) : next;
      return { ...prev, [activeLab.id]: value };
    });
  };

  const parsedReadings = useMemo(
    () => readings.filter((v) => Number.isFinite(v)),
    [readings],
  );

  const stats = useMemo(
    () => computeLabMeasurementStats(parsedReadings, instrumentError),
    [parsedReadings, instrumentError],
  );

  const isCompleted = learningState.completedLabs.includes(activeLab.id);
  const isFavorite = learningState.favoriteExperiments.includes(activeLab.id);
  const relatedLesson = activeLab.relatedLessonPath
    ? getLessonByPath(activeLab.relatedLessonPath)
    : undefined;
  const domainMeta = getDomainMeta(activeLab.domain);

  const handleResetReadings = () => {
    setReadings([...activeLab.sampleReadings]);
    setInstrumentError(activeLab.defaultInstrumentError);
  };

  const handleAddReading = (value: number) => {
    setReadings((prev) => [...prev, value]);
  };

  const handleClearReadings = () => {
    setReadings([]);
  };

  const handleApplyAllReadings = (values: number[]) => {
    setReadings(values);
  };

  const handleMarkCompleted = () => {
    markLabCompleted(activeLab.id);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader currentPath="/thi-nghiem-thpt" />

      <main className="flex-1 pb-16">
        {/* Hero */}
        <section className="border-b border-border bg-gradient-to-b from-[#EAE8F5] via-[#F3F2FA] to-background px-4 py-10 sm:px-6 lg:px-8 dark:from-[#151B3F] dark:via-background dark:to-background">
          <div className="mx-auto max-w-7xl">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#5B3FE0] uppercase dark:text-[#A794FF]">
              <FlaskConical className="size-3.5" />
              <span>Thực hành Vật lý · Chương trình GDPT 2018</span>
            </p>
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Phòng Thí Nghiệm THPT — {THPT_LABS.length} Bài Thực Hành Có Hướng Dẫn
            </h1>
            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Mỗi bài gồm mục tiêu, dụng cụ, các bước tiến hành, công thức liên quan và liên kết
              trực tiếp tới mô phỏng tương tác tương ứng. Nhập số liệu đo của bạn để tính ngay giá
              trị trung bình và sai số theo chuẩn thực hành phổ thông.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {(
                [
                  { label: "Lớp 10", value: counts["Lớp 10"], tone: "indigo" },
                  { label: "Lớp 11", value: counts["Lớp 11"], tone: "emerald" },
                  { label: "Lớp 12", value: counts["Lớp 12"], tone: "amber" },
                ] as const
              ).map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold shadow-2xs"
                >
                  <GraduationCap className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
                  {item.label}
                  <span className="font-mono text-[#169E7B] dark:text-[#4CE0B3]">
                    {item.value} bài
                  </span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {GRADE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGradeFilter(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    gradeFilter === opt.id
                      ? "bg-[#5B3FE0] font-semibold text-white shadow-xs"
                      : "border border-border bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {DOMAIN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDomainFilter(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    domainFilter === opt.id
                      ? "bg-[#169E7B] font-semibold text-white shadow-xs"
                      : "border border-border bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main stage */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Lab list */}
            <div className="space-y-2 lg:col-span-4">
              <h2 className="mb-2 px-1 font-mono text-xs tracking-wider text-muted-foreground uppercase">
                Danh mục bài thực hành ({filteredLabs.length})
              </h2>

              <div className="max-h-[760px] space-y-2 overflow-y-auto pr-1">
                {filteredLabs.length === 0 ? (
                  <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
                    Không có bài thực hành nào khớp với bộ lọc hiện tại.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setGradeFilter("all");
                        setDomainFilter("all");
                      }}
                      className="font-semibold text-[#5B3FE0] underline dark:text-[#A794FF]"
                    >
                      Xóa bộ lọc
                    </button>
                  </div>
                ) : (
                  filteredLabs.map((lab) => {
                    const isSelected = lab.id === activeLab.id;
                    const done = learningState.completedLabs.includes(lab.id);
                    const fav = learningState.favoriteExperiments.includes(lab.id);
                    return (
                      <div
                        key={lab.id}
                        className={`rounded-xl border p-3.5 transition-all ${
                          isSelected
                            ? "border-[#5B3FE0] bg-[#5B3FE0]/10 shadow-sm dark:border-[#7055F0] dark:bg-[#5B3FE0]/20"
                            : "border-border bg-card hover:border-[#5B3FE0]/45"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedLabId(lab.id)}
                            className="flex-1 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span className="rounded-md border border-[#5B3FE0]/25 bg-[#5B3FE0]/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                                {lab.grade}
                              </span>
                              <span className="truncate text-[10px] text-muted-foreground">
                                {getDomainMeta(lab.domain).shortTitle}
                              </span>
                              {done && (
                                <CheckCircle2 className="size-3.5 shrink-0 text-[#169E7B] dark:text-[#4CE0B3]" />
                              )}
                            </div>
                            <h3 className="mt-1 text-sm font-semibold text-foreground">
                              {lab.title}
                            </h3>
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              {lab.topic}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                              <Clock className="size-3" /> ~{lab.estimatedMinutes} phút
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteItem("favoriteExperiments", lab.id)}
                            aria-label={fav ? `Bỏ lưu ${lab.title}` : `Lưu ${lab.title}`}
                            className={`self-start rounded-md p-1.5 transition-colors ${
                              fav
                                ? "text-amber-500 hover:bg-amber-500/10"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            }`}
                          >
                            <Star className={`size-4 ${fav ? "fill-amber-400" : ""}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active lab detail */}
            <div className="space-y-6 lg:col-span-8">
              <div className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#5B3FE0]/25 bg-[#5B3FE0]/12 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#5B3FE0] uppercase dark:text-[#A794FF]">
                        {activeLab.grade}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        · {domainMeta.shortTitle} · {activeLab.topic}
                      </span>
                    </div>
                    <h2 className="mt-1 text-xl font-bold text-foreground">{activeLab.title}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleMarkCompleted}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isCompleted
                          ? "border-[#169E7B]/45 bg-[#169E7B]/12 text-[#117A5F] dark:text-[#4CE0B3]"
                          : "border-border bg-secondary text-foreground hover:bg-muted"
                      }`}
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>{isCompleted ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteItem("favoriteExperiments", activeLab.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isFavorite
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                          : "border-border bg-secondary text-foreground hover:bg-muted"
                      }`}
                    >
                      <Star className={`size-3.5 ${isFavorite ? "fill-amber-400" : ""}`} />
                      <span>{isFavorite ? "Đã yêu thích" : "Yêu thích"}</span>
                    </button>
                  </div>
                </div>

                {/* Objectives + Equipment */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-border bg-secondary/35 p-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
                      <Target className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
                      Mục tiêu
                    </h3>
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {activeLab.objectives.map((obj) => (
                        <li key={obj} className="flex gap-1.5">
                          <Circle className="mt-1 size-1.5 shrink-0 fill-[#5B3FE0]/60 text-transparent" />
                          <span className="leading-relaxed">{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 rounded-xl border border-border bg-secondary/35 p-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
                      <Wrench className="size-3.5 text-[#169E7B] dark:text-[#4CE0B3]" />
                      Dụng cụ
                    </h3>
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {activeLab.equipment.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <Circle className="mt-1 size-1.5 shrink-0 fill-[#169E7B]/70 text-transparent" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Procedure */}
                <div className="space-y-3">
                  <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
                    <ListChecks className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
                    Các bước tiến hành ({activeLab.procedure.length})
                  </h3>
                  <ol className="space-y-2">
                    {activeLab.procedure.map((step, idx) => (
                      <li
                        key={step.title}
                        className="flex gap-3 rounded-xl border border-border bg-background/60 p-3"
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#5B3FE0]/12 font-mono text-[11px] font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-semibold text-foreground">{step.title}</p>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {step.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Formula + expected result */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5 rounded-xl border border-[#5B3FE0]/25 bg-[#5B3FE0]/8 p-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-[#5B3FE0] uppercase dark:text-[#A794FF]">
                      <Sigma className="size-3.5" />
                      Công thức sử dụng
                    </h3>
                    <p className="font-mono text-sm font-bold text-foreground">
                      {activeLab.relatedFormula}
                    </p>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-[#169E7B]/25 bg-[#169E7B]/8 p-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-[#117A5F] uppercase dark:text-[#4CE0B3]">
                      <TrendingUp className="size-3.5" />
                      Kết quả mong đợi
                    </h3>
                    <p className="text-xs leading-relaxed text-foreground">
                      {activeLab.expectedResult}
                    </p>
                  </div>
                </div>

                {/* Real-world photo */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    <span>Ảnh minh họa thực tế</span>
                    <span>{domainMeta.shortTitle}</span>
                  </div>
                  <ExperimentPhoto photoId={activeLab.domain} aspectClassName="aspect-[16/7]" />
                </div>

                {/* Simulation link */}
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/35 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <FlaskConical className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
                      Mô phỏng tương tác: {domainMeta.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{domainMeta.formula}</p>
                  </div>
                  <Link
                    to="/mo-phong"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#5B3FE0] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7055F0]"
                  >
                    Mở phòng Lab
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                {relatedLesson && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                    <div className="min-w-0 space-y-0.5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <BookOpen className="size-3.5 text-[#169E7B] dark:text-[#4CE0B3]" />
                        Bài lý thuyết liên quan
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{relatedLesson.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {relatedLesson.grade} · {relatedLesson.topic}
                      </p>
                    </div>
                    <Link
                      to="/mo-phong/$"
                      params={{ _splat: relatedLesson.fullPath }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      Học lý thuyết
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Lab workbench: run the model, record readings */}
              <LabWorkbench
                lab={activeLab}
                instrumentError={instrumentError}
                onInstrumentErrorChange={setInstrumentError}
                readings={readings}
                onAddReading={handleAddReading}
                onClearReadings={handleClearReadings}
                onLoadSampleData={handleResetReadings}
                onApplyAllReadings={handleApplyAllReadings}
              />

              {/* Measurement & uncertainty calculator */}
              <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-2 border-b border-border pb-3 sm:flex-row sm:items-center">
                  <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
                    <Calculator className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
                    Xử lý số liệu & tính sai số
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetReadings}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
                    >
                      <RotateCcw className="size-3" /> Nạp số liệu gợi ý
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
                    >
                      <Printer className="size-3" /> In báo cáo
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Số liệu <strong className="text-foreground">{activeLab.measurementName}</strong> (đơn
                  vị <span className="font-mono">{activeLab.measurementUnit}</span>) được lấy trực
                  tiếp từ <em>Sổ ghi số liệu</em> ở máy chạy thí nghiệm phía trên — mỗi lần bấm “Đo”
                  là một dòng được thêm vào. Số liệu mẫu chỉ là gợi ý minh họa.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1 rounded-lg border border-border bg-secondary/35 p-2.5 sm:col-span-2">
                    <span className="block text-xs font-medium text-foreground">
                      Sổ số liệu hiện tại ({parsedReadings.length} lần đo)
                    </span>
                    <p className="font-mono text-[11px] leading-relaxed break-all text-muted-foreground">
                      {parsedReadings.length === 0
                        ? "— chưa có số liệu —"
                        : parsedReadings.map((v) => v.toLocaleString("vi-VN")).join(" · ")}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-xs font-medium text-foreground">
                      Sai số dụng cụ Δ<sub>dc</sub>
                    </span>
                    <div className="rounded-lg border border-border bg-secondary/45 px-2.5 py-1.5 font-mono text-xs font-bold text-foreground tabular-nums">
                      {instrumentError.toLocaleString("vi-VN")} {activeLab.measurementUnit}
                    </div>
                    <span className="block text-[10px] text-muted-foreground">
                      Chỉnh ở máy chạy thí nghiệm phía trên · gợi ý{" "}
                      {activeLab.defaultInstrumentError} {activeLab.measurementUnit}
                    </span>
                  </div>
                </div>

                {parsedReadings.length === 0 || !stats ? (
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                    <Info className="size-4 shrink-0" />
                    Chưa có số liệu. Hãy bấm “Đo 1 lần” hoặc “Đo 10 lần” ở máy chạy thí nghiệm phía trên.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2.5 tabular-nums sm:grid-cols-4">
                      <div className="rounded-xl border border-border bg-secondary/30 p-3">
                        <div className="truncate text-[11px] text-muted-foreground">Số lần đo</div>
                        <div className="mt-0.5 font-mono text-base font-bold text-foreground">
                          {stats.count}
                        </div>
                      </div>
                      <div className="rounded-xl border border-border bg-secondary/30 p-3">
                        <div className="truncate text-[11px] text-muted-foreground">
                          Trung bình Ā
                        </div>
                        <div className="mt-0.5 font-mono text-base font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                          {formatNumber(stats.mean, 3)}
                          <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                            {activeLab.measurementUnit}
                          </span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-border bg-secondary/30 p-3">
                        <div className="truncate text-[11px] text-muted-foreground">Sai số ΔA</div>
                        <div className="mt-0.5 font-mono text-base font-bold text-amber-600 dark:text-amber-300">
                          {formatNumber(stats.totalAbsoluteError, 3)}
                          <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                            {activeLab.measurementUnit}
                          </span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-border bg-secondary/30 p-3">
                        <div className="truncate text-[11px] text-muted-foreground">Sai số tỉ đối</div>
                        <div className="mt-0.5 font-mono text-base font-bold text-[#169E7B] dark:text-[#4CE0B3]">
                          {formatNumber(stats.relativeErrorPercent, 2)}
                          <span className="ml-1 text-[11px] font-normal text-muted-foreground">%</span>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="border-b border-border bg-secondary/45 font-mono text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2">Lần</th>
                            <th className="px-3 py-2">Giá trị Aᵢ</th>
                            <th className="px-3 py-2">|Ā − Aᵢ|</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {parsedReadings.map((value, idx) => (
                            <tr key={`${idx}-${value}`}>
                              <td className="px-3 py-1.5 text-muted-foreground">{idx + 1}</td>
                              <td className="px-3 py-1.5 font-mono font-semibold text-foreground">
                                {formatNumber(value, 3)}
                              </td>
                              <td className="px-3 py-1.5 font-mono text-muted-foreground">
                                {formatNumber(Math.abs(stats.mean - value), 3)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="space-y-1 rounded-xl border border-[#5B3FE0]/25 bg-[#5B3FE0]/8 p-3.5 font-mono text-[11px] leading-relaxed text-foreground">
                      <p>
                        Ā = {formatNumber(stats.mean, 3)} {activeLab.measurementUnit}
                      </p>
                      <p>
                        ΔĀ = {formatNumber(stats.meanAbsoluteError, 3)} {activeLab.measurementUnit}{" "}
                        <span className="text-muted-foreground">(sai số ngẫu nhiên trung bình)</span>
                      </p>
                      <p>
                        Δ<sub>dc</sub> = {formatNumber(stats.instrumentError, 3)}{" "}
                        {activeLab.measurementUnit}{" "}
                        <span className="text-muted-foreground">(sai số dụng cụ)</span>
                      </p>
                      <p className="font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                        Kết quả: A = {formatNumber(stats.mean, 3)} ±{" "}
                        {formatNumber(stats.totalAbsoluteError, 3)} {activeLab.measurementUnit}
                      </p>
                      <p className="font-bold text-[#169E7B] dark:text-[#4CE0B3]">
                        Sai số tỉ đối δA = {formatNumber(stats.relativeErrorPercent, 2)}%
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Cross-navigation */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              to="/thi-nghiem-kinh-dien"
              className="group flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-[#5B3FE0]/50"
            >
              <div>
                <p className="text-xs font-bold text-foreground">Thí nghiệm kinh điển</p>
                <p className="text-[11px] text-muted-foreground">Galilei, Newton, Young, Faraday</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[#5B3FE0] transition-transform group-hover:translate-x-0.5 dark:text-[#A794FF]" />
            </Link>
            <Link
              to="/thiet-ke-thi-nghiem"
              className="group flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-[#169E7B]/50"
            >
              <div>
                <p className="text-xs font-bold text-foreground">Thiết kế Lab & Sai số</p>
                <p className="text-[11px] text-muted-foreground">Tự lập giả thuyết và hồi quy</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[#169E7B] transition-transform group-hover:translate-x-0.5 dark:text-[#4CE0B3]" />
            </Link>
            <Link
              to="/cong-thuc"
              className="group flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-[#6D28D9]/50"
            >
              <div>
                <p className="text-xs font-bold text-foreground">Sổ tay công thức</p>
                <p className="text-[11px] text-muted-foreground">Tra cứu nhanh kèm đơn vị SI</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[#6D28D9] transition-transform group-hover:translate-x-0.5 dark:text-[#C4B5FD]" />
            </Link>
          </div>
        </section>

        {/* Helper section: how many labs per domain */}
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border bg-secondary/35 p-5">
            <h2 className="font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
              Phân bố bài thực hành theo lĩnh vực
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {SIMULATION_DOMAINS.map((domain) => {
                const labs = getLabsByDomain(domain.id);
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => {
                      setDomainFilter(domain.id);
                      setGradeFilter("all");
                    }}
                    className="rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-[#5B3FE0]/50"
                  >
                    <p className="truncate text-xs font-semibold text-foreground">
                      {domain.shortTitle}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#5B3FE0] dark:text-[#A794FF]">
                      {labs.length} bài · {domain.grade}
                    </p>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Tổng: {getLabsByGrade("Lớp 10").length} bài Lớp 10 ·{" "}
              {getLabsByGrade("Lớp 11").length} bài Lớp 11 · {getLabsByGrade("Lớp 12").length} bài
              Lớp 12 — tất cả đều liên kết với mô phỏng trong Phòng Lab số.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

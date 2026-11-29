import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Trophy,
  History,
  X,
  FileCheck,
  AlertCircle,
  Trash2,
  HelpCircle,
  RefreshCw,
  Star,
  StickyNote,
  BookOpen,
  FlaskConical,
  Calculator,
  Clock,
  Play,
  Pause,
  Download,
  Copy,
  Check,
} from "lucide-react";
import type { LessonMeta } from "@/data/curriculum";
import { FORMULA_DATABASE } from "@/data/formulas";
import { getLessonKindMeta, getLessonVisual } from "@/data/topic-visuals";
import {
  saveSubmission,
  getSubmissionsHistory,
  clearSubmissionsHistory,
  type StoredSubmission,
  type SubmissionPayload,
} from "@/lib/submission-service";
import {
  getLearningState,
  markLessonViewed,
  saveStudyNote,
  subscribeLearningState,
  toggleFavoriteItem,
} from "@/lib/learning-store";

interface SimulationViewerProps {
  lesson: LessonMeta;
  onToggleSidebar?: () => void;
}

function getRelevantFormulaDomain(lesson: LessonMeta): string {
  const hay = `${lesson.part} ${lesson.topic} ${lesson.name}`.toLowerCase();
  if (hay.includes("quang") || hay.includes("lăng kính") || hay.includes("thấu kính")) {
    return "Quang học";
  }
  if (hay.includes("từ") || hay.includes("cảm ứng") || hay.includes("điện")) {
    return "Điện & Từ";
  }
  if (hay.includes("nhiệt") || hay.includes("khí")) {
    return "Nhiệt học";
  }
  if (hay.includes("dao động") || hay.includes("sóng") || hay.includes("giao thoa")) {
    return "Dao động & Sóng";
  }
  return "Cơ học";
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function SimulationViewer({ lesson, onToggleSidebar }: SimulationViewerProps) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Compact overlay drawers (kept closed by default so full viewport goes to the experiment!)
  const [showOverviewDrawer, setShowOverviewDrawer] = useState(false);
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [thumbImgError, setThumbImgError] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  // Inline Study Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Submissions and Grading state
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [activeResult, setActiveResult] = useState<StoredSubmission | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteFormulaIds, setFavoriteFormulaIds] = useState<string[]>([]);
  const [noteDraft, setNoteDraft] = useState("");

  useEffect(() => {
    setSubmissions(getSubmissionsHistory(lesson.fullPath));
    markLessonViewed(lesson.fullPath);
    setThumbImgError(false);
    setShowOverviewDrawer(false);
    const sync = (st: ReturnType<typeof getLearningState>) => {
      setIsFavorite(st.favoriteLessons.includes(lesson.fullPath));
      setFavoriteFormulaIds(st.favoriteFormulas);
      setNoteDraft(st.notes[`lesson:${lesson.fullPath}`]?.content ?? "");
    };
    return subscribeLearningState(sync);
  }, [lesson.fullPath]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    setHasError(false);
    setLoadTimedOut(false);

    const checkIframeReady = (): boolean => {
      const iframe = iframeRef.current;
      if (!iframe) return false;
      try {
        const doc = iframe.contentDocument;
        if (
          doc &&
          doc.URL &&
          doc.URL.includes("/api/mo-phong/") &&
          (doc.readyState === "complete" ||
            (doc.readyState === "interactive" && (doc.body?.innerText?.trim().length ?? 0) > 20))
        ) {
          setIsLoading(false);
          setLoadTimedOut(false);
          return true;
        }
      } catch {
        // Ignore transient access error
      }
      return false;
    };

    if (checkIframeReady()) {
      return;
    }

    setIsLoading(true);

    const pollInterval = setInterval(() => {
      if (checkIframeReady()) {
        clearInterval(pollInterval);
      }
    }, 120);

    const timer = setTimeout(() => {
      if (!checkIframeReady()) {
        setLoadTimedOut(true);
      }
    }, 12000);

    return () => {
      clearInterval(pollInterval);
      clearTimeout(timer);
    };
  }, [lesson.fullPath, reloadKey]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (e.key === "[" && lesson.prevLessonPath) {
        e.preventDefault();
        navigate({ to: "/mo-phong/$", params: { _splat: lesson.prevLessonPath } });
      } else if (e.key === "]" && lesson.nextLessonPath) {
        e.preventDefault();
        navigate({ to: "/mo-phong/$", params: { _splat: lesson.nextLessonPath } });
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        onToggleSidebar?.();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleRetry();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "?") {
        e.preventDefault();
        setShowHelpModal((v) => !v);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lesson, navigate, onToggleSidebar]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== "object") return;

      if (
        e.data.type === "TAMGIANG_SUBMISSION_RESULT" ||
        e.data.type === "VATLY_SUBMIT_RESULT" ||
        e.data.type === "EXAM_SUBMISSION_RESULT"
      ) {
        const payload = e.data.payload as SubmissionPayload;
        if (payload) {
          const stored = saveSubmission({
            ...payload,
            lessonPath: payload.lessonPath || lesson.fullPath,
          });
          setSubmissions((prev) => [stored, ...prev.filter((s) => s.id !== stored.id)]);
          setActiveResult(stored);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [lesson.fullPath]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch((err) => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen?.().catch((err) => {
        console.error("Exit fullscreen error:", err);
      });
    }
  };

  const handleRetry = () => {
    setHasError(false);
    setLoadTimedOut(false);
    setIsLoading(true);
    setReloadKey((k) => k + 1);
  };

  const handleDownloadNote = () => {
    const content = `BÀI HỌC: ${lesson.name}\nCHỦ ĐỀ: ${lesson.topic} (${lesson.grade})\n----------------------------\n${noteDraft || "(Chưa có nội dung ghi chú)"}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ghi-chu-bai-${lesson.index}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyNote = async () => {
    try {
      await navigator.clipboard.writeText(noteDraft);
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const proxiedSimulationUrl = `/api/mo-phong/${lesson.fullPath}`;
  const latestAttempt = submissions[0];
  const lessonVisual = getLessonVisual(lesson);
  const kindMeta = getLessonKindMeta(lesson.kind);
  const targetDomain = getRelevantFormulaDomain(lesson);

  const relatedFormulas = useMemo(() => {
    const matched = FORMULA_DATABASE.filter((f) =>
      f.domain.toLowerCase().includes(targetDomain.split(" ")[0]!.toLowerCase()),
    );
    return (matched.length > 0 ? matched : FORMULA_DATABASE).slice(0, 6);
  }, [targetDomain]);

  return (
    <div
      ref={containerRef}
      className={`relative flex min-h-0 flex-1 flex-col gap-2 bg-transparent text-foreground ${
        isFullscreen ? "h-screen w-screen bg-background p-2.5" : "h-full"
      }`}
    >
      {/* Sleek Single-Row Lesson Action Bar */}
      <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C6BEE3] bg-[#F4F2FB]/95 dark:border-[#2D335E] dark:bg-[#171C40]/95 px-3 py-1.5 shadow-xs">
        {/* Left: Mini real thumbnail + kind badge + title */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowOverviewDrawer((v) => !v)}
            className="hidden sm:block size-8 shrink-0 overflow-hidden rounded-full border border-border bg-secondary hover:border-[#5B3FE0] transition-colors"
            title="Xem ảnh minh họa & tóm tắt bài học"
          >
            {!thumbImgError ? (
              <img
                src={lessonVisual.imageSrc}
                alt={lessonVisual.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setThumbImgError(true)}
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-[#5B3FE0]">
                <FlaskConical className="size-3.5" />
              </span>
            )}
          </button>

          <span
            className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${kindMeta.badgeClass}`}
          >
            {kindMeta.label}
          </span>

          <h1
            className="truncate text-xs sm:text-sm font-bold text-foreground"
            title={`${lesson.name} — ${lesson.grade}`}
          >
            {lesson.name}
          </h1>

          <span className="hidden lg:inline shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
            · #{lesson.index}/777
          </span>
        </div>

        {/* Right: Compact Interactive Tools (Overview, Quick Formulas, Study Timer, Save, Notes) */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Overview & Photo Toggle */}
          <button
            type="button"
            onClick={() => setShowOverviewDrawer((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showOverviewDrawer
                ? "border-[#5B3FE0] bg-[#5B3FE0] text-white"
                : "border-border bg-secondary/65 text-foreground hover:border-[#5B3FE0]/40 hover:bg-secondary"
            }`}
            title="Mở / đóng thẻ giới thiệu & ảnh minh họa thực tế"
          >
            <BookOpen className="size-3" />
            <span className="hidden md:inline">Ảnh & Tổng quan</span>
          </button>

          {/* Quick Formulas Modal Trigger */}
          <button
            type="button"
            onClick={() => setShowFormulaModal(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-border bg-secondary/65 px-2.5 text-[11px] font-semibold text-foreground hover:border-[#5B3FE0]/40 hover:bg-secondary transition-colors whitespace-nowrap shrink-0"
            title="Tra nhanh công thức vật lý liên quan"
          >
            <Calculator className="size-3 text-[#5B3FE0] dark:text-[#A794FF]" />
            <span className="hidden sm:inline">Công thức</span>
          </button>

          {/* Inline Compact Study Timer */}
          <div
            className="hidden sm:inline-flex h-8 items-center gap-1 rounded-xl border border-border bg-secondary/65 px-2.5 text-[11px] font-mono tabular-nums"
            title="Đồng hồ bấm giờ tự học tại phòng thí nghiệm"
          >
            <Clock className="size-3 text-muted-foreground" />
            <span className="text-foreground font-semibold">{formatTimer(elapsedSeconds)}</span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="ml-0.5 rounded p-0.5 text-[#169E7B] dark:text-[#34D399] hover:bg-card"
              aria-label={timerRunning ? "Tạm dừng đồng hồ" : "Bắt đầu tính giờ"}
            >
              {timerRunning ? <Pause className="size-3" /> : <Play className="size-3" />}
            </button>
            {elapsedSeconds > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
                className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                aria-label="Đặt lại đồng hồ"
              >
                <RotateCcw className="size-2.5" />
              </button>
            )}
          </div>

          {/* Save Bookmark */}
          <button
            type="button"
            onClick={() => toggleFavoriteItem("favoriteLessons", lesson.fullPath)}
            className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isFavorite
                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-border bg-secondary/65 text-muted-foreground hover:text-foreground"
            }`}
            title="Đánh dấu bài học yêu thích"
          >
            <Star className={`size-3 ${isFavorite ? "fill-amber-400 text-amber-500" : ""}`} />
            <span className="hidden sm:inline">{isFavorite ? "Đã lưu" : "Lưu bài"}</span>
          </button>

          {/* Personal Note */}
          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-border bg-secondary/65 px-2.5 text-[11px] font-semibold text-[#169E7B] dark:text-[#34D399] hover:bg-secondary transition-colors whitespace-nowrap shrink-0"
            title="Ghi chú cá nhân cho bài học này"
          >
            <StickyNote className="size-3" />
            <span className="hidden sm:inline">Ghi chú</span>
          </button>
        </div>
      </div>

      {/* Main Experiment Viewport Area */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* Optional Floating Overview & Illustrated Photo Drawer */}
        {showOverviewDrawer && (
          <div className="absolute inset-x-3 top-3 z-20 mx-auto max-w-4xl rounded-2xl border border-border bg-card/98 p-4 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
              <div className="min-w-0">
                <div className="text-[11px] font-mono font-semibold text-[#5B3FE0] dark:text-[#A794FF]">
                  {lesson.grade} · {lesson.part} · {lesson.topic}
                </div>
                <h2 className="text-sm font-bold text-foreground">{lesson.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowOverviewDrawer(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Đóng bảng tóm tắt"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
              <div className="overflow-hidden rounded-xl border border-border bg-secondary sm:col-span-5 aspect-[16/9]">
                <img
                  src={lessonVisual.imageSrc}
                  alt={lessonVisual.imageAlt}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              </div>
              <div className="space-y-2 sm:col-span-7">
                <div className="text-xs font-bold text-[#169E7B] dark:text-[#34D399]">
                  {lessonVisual.domainLabel}
                </div>
                <p className="text-xs leading-relaxed text-foreground/90">
                  {lessonVisual.summaryHint}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Ảnh minh họa: {lessonVisual.imageAlt}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowOverviewDrawer(false);
                      setShowFormulaModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#5B3FE0] px-3 py-1.5 font-semibold text-white hover:bg-[#7055F0]"
                  >
                    <Calculator className="size-3" />
                    <span>Xem công thức liên quan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOverviewDrawer(false);
                      setShowNoteModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-secondary px-3 py-1.5 font-medium text-foreground hover:bg-muted"
                  >
                    <StickyNote className="size-3 text-[#169E7B]" />
                    <span>Ghi chú quan sát</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Crisp Simulation Frame */}
        <div className="relative size-full overflow-hidden rounded-2xl border border-[#C6BEE3] bg-[#F7F5FC] dark:border-[#2D335E] dark:bg-[#141834] shadow-sm">
          {/* Loading overlay */}
          {isLoading && !hasError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/95 backdrop-blur-sm">
              <div className="flex max-w-md flex-col items-center gap-3 px-4 text-center">
                <Loader2 className="size-8 animate-spin text-[#5B3FE0]" />
                <p className="font-mono text-xs font-medium text-foreground">
                  Đang khởi tạo buồng thí nghiệm Vật lý số...
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {lesson.name} · {lesson.grade}
                </p>

                {loadTimedOut && (
                  <div className="mt-3 space-y-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
                    <p>
                      Nguồn mô phỏng trực tuyến phản hồi chậm. Bạn có thể thử tải lại hoặc mở trực
                      tiếp trong tab mới.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="rounded-lg border border-amber-500/30 bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
                      >
                        Thử tải lại
                      </button>
                      <a
                        href={proxiedSimulationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5B3FE0] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#7055F0]"
                      >
                        Mở tab mới <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Fallback Viewport */}
          {hasError ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card p-6 text-center">
              <div className="max-w-md space-y-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
                <AlertCircle className="mx-auto size-10 text-red-500" />
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    Không thể tải mô phỏng trực tuyến
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Đường truyền máy chủ nguồn tạm gián đoạn. Vui lòng thử tải lại hoặc mở trực tiếp
                    trong tab mới.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
                  >
                    <RefreshCw className="size-3.5" /> Thử lại
                  </button>
                  <a
                    href={proxiedSimulationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B3FE0] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#7055F0]"
                  >
                    <ExternalLink className="size-3.5" /> Mở trực tiếp
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              key={`${lesson.fullPath}-${reloadKey}`}
              src={proxiedSimulationUrl}
              title={lesson.name}
              onLoad={() => {
                setIsLoading(false);
                setLoadTimedOut(false);
              }}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
              className="simulation-canvas size-full border-0 bg-background"
              sandbox="allow-scripts allow-popups allow-forms allow-pointer-lock allow-same-origin allow-modals allow-downloads"
              allow="fullscreen; autoplay"
            />
          )}
        </div>
      </div>

      {/* Bottom control & intuitive Prev/Next navigation toolbar */}
      <footer className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C6BEE3] bg-[#F4F2FB]/95 dark:border-[#2D335E] dark:bg-[#171C40]/95 px-3 py-1.5 text-xs text-foreground shadow-xs">
        {/* Left: Navigation previous / next */}
        <div className="flex items-center gap-2">
          {lesson.prevLessonPath ? (
            <Link
              to="/mo-phong/$"
              params={{ _splat: lesson.prevLessonPath }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D2CCE9] bg-[#FAF9FE] px-3.5 font-semibold text-foreground hover:border-[#5B3FE0]/45 hover:bg-secondary dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors"
              title="Bài trước (Phím [)"
            >
              <ChevronLeft className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
              <span>Bài trước</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D2CCE9]/60 bg-[#FAF9FE]/55 px-3.5 font-medium text-muted-foreground/50 cursor-not-allowed dark:border-[#2D335E]/60 dark:bg-[#1B2145]/45"
            >
              <ChevronLeft className="size-3.5" />
              <span>Bài trước</span>
            </button>
          )}

          {lesson.nextLessonPath ? (
            <Link
              to="/mo-phong/$"
              params={{ _splat: lesson.nextLessonPath }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4E33CF] to-[#7458F5] px-4 font-semibold text-white shadow-[0_3px_12px_rgba(91,63,224,0.35)] hover:brightness-105 transition-all"
              title="Bài sau (Phím ])"
            >
              <span>Bài sau</span>
              <ChevronRight className="size-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-border/50 bg-secondary/30 px-4 font-medium text-muted-foreground/50 cursor-not-allowed"
            >
              <span>Bài sau</span>
              <ChevronRight className="size-4" />
            </button>
          )}

          <span className="hidden md:inline pl-2 text-[11px] text-muted-foreground">
            Phím:{" "}
            <kbd className="rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-mono">
              [
            </kbd>{" "}
            <kbd className="rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-mono">
              ]
            </kbd>
          </span>
        </div>

        {/* Center: Submission and Lesson index info */}
        <div className="flex items-center gap-2">
          {latestAttempt ? (
            <button
              type="button"
              onClick={() => setActiveResult(latestAttempt)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#169E7B]/35 bg-[#E6F4F0] dark:bg-[#169E7B]/15 px-3 py-1 text-[11px] font-semibold text-[#117A5F] dark:text-[#34D399] hover:brightness-95 transition-all tabular-nums"
            >
              <Trophy className="size-3 text-amber-500" />
              <span>Điểm gần nhất: {latestAttempt.score.toFixed(1)}/10</span>
            </button>
          ) : (
            <span className="hidden lg:inline font-mono text-[11px] text-muted-foreground tabular-nums">
              Bài: #{lesson.index} / 777 · {lesson.grade}
            </span>
          )}
        </div>

        {/* Right: Actions (History, Help, Reload, Fullscreen, Open external) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#169E7B]/30 bg-[#E6F4F0] dark:bg-[#169E7B]/15 px-3 text-[#117A5F] dark:text-[#34D399] hover:brightness-95 transition-colors cursor-pointer"
            title="Xem lịch sử bài làm"
          >
            <History className="size-3.5" />
            <span className="hidden sm:inline text-xs font-semibold">Lịch sử</span>
            {submissions.length > 0 && (
              <span className="rounded-full bg-[#169E7B] px-1.5 py-0.2 text-[10px] font-bold text-white tabular-nums">
                {submissions.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="flex size-8 items-center justify-center rounded-full border border-[#D2CCE9] bg-[#FAF9FE] text-muted-foreground hover:bg-secondary hover:text-foreground dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors cursor-pointer"
            title="Phím tắt & Hướng dẫn (Phím ?)"
            aria-label="Hướng dẫn phím tắt"
          >
            <HelpCircle className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={handleRetry}
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors cursor-pointer"
            title="Tải lại mô phỏng (Phím R)"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden sm:inline text-xs font-medium">Tải lại</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors cursor-pointer"
            title={isFullscreen ? "Thu nhỏ (Phím F)" : "Toàn màn hình (Phím F)"}
          >
            {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
            <span className="hidden sm:inline text-xs font-medium">
              {isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
            </span>
          </button>

          <a
            href={proxiedSimulationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-8 items-center justify-center rounded-full border border-[#D2CCE9] bg-[#FAF9FE] text-muted-foreground hover:bg-secondary hover:text-foreground dark:border-[#2D335E] dark:bg-[#1B2145] transition-colors"
            title="Mở trong tab mới"
          >
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </footer>

      {/* Quick Formula Lookup Modal */}
      {showFormulaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1029]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowFormulaModal(false)}
        >
          <div
            className="w-full max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="size-5 text-[#5B3FE0] dark:text-[#A794FF]" />
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    Công thức nhanh · {targetDomain}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Gợi ý tự động theo chuyên đề bài học hiện tại
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
                aria-label="Đóng công thức"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="grid max-h-[55vh] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2 pr-1">
              {relatedFormulas.map((f) => {
                const isStarred = favoriteFormulaIds.includes(f.id);
                return (
                  <div
                    key={f.id}
                    className="flex flex-col justify-between rounded-xl border border-border bg-secondary/45 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleFavoriteItem("favoriteFormulas", f.id)}
                        className="shrink-0 text-muted-foreground hover:text-amber-500"
                        title="Lưu vào Sổ tay công thức"
                      >
                        <Star
                          className={`size-3.5 ${isStarred ? "fill-amber-400 text-amber-500" : ""}`}
                        />
                      </button>
                    </div>
                    <div className="rounded-lg border border-border/70 bg-card px-2.5 py-1.5 font-mono text-sm font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                      {f.expression}
                    </div>
                    <div className="text-[11px] text-muted-foreground">{f.meaning}</div>
                    <div className="font-mono text-[10px] text-[#169E7B] dark:text-[#34D399]">
                      Đơn vị: {f.siUnit} · Thứ nguyên: {f.dimension}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <Link
                to="/cong-thuc"
                className="inline-flex items-center gap-1 font-semibold text-[#5B3FE0] dark:text-[#A794FF] hover:underline"
              >
                <span>Mở toàn bộ Sổ tay Công thức & Máy tính SI</span>
                <ExternalLink className="size-3" />
              </Link>
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="rounded-xl bg-[#5B3FE0] px-4 py-1.5 font-semibold text-white hover:bg-[#7055F0]"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help Modal */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1029]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 text-[#5B3FE0] dark:text-[#A794FF]">
                <HelpCircle className="size-5" />
                <h3 className="text-base font-bold text-foreground">Phím tắt phòng Lab</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-border/60 py-1.5">
                <span className="text-muted-foreground">Chuyển sang bài trước</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  [
                </kbd>
              </div>
              <div className="flex items-center justify-between border-b border-border/60 py-1.5">
                <span className="text-muted-foreground">Chuyển sang bài sau</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  ]
                </kbd>
              </div>
              <div className="flex items-center justify-between border-b border-border/60 py-1.5">
                <span className="text-muted-foreground">Đóng/Mở thanh giáo trình</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  B
                </kbd>
              </div>
              <div className="flex items-center justify-between border-b border-border/60 py-1.5">
                <span className="text-muted-foreground">Tải lại mô phỏng hiện tại</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  R
                </kbd>
              </div>
              <div className="flex items-center justify-between border-b border-border/60 py-1.5">
                <span className="text-muted-foreground">Toàn màn hình / Thu nhỏ</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  F
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Hiện bảng phím tắt này</span>
                <kbd className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[#5B3FE0] dark:text-[#A794FF]">
                  ?
                </kbd>
              </div>
            </div>

            <div className="border-t border-border pt-3 text-right">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="rounded-xl bg-[#5B3FE0] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#7055F0]"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Success & Result Modal */}
      {activeResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1029]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg space-y-5 rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-full bg-[#169E7B]/15 text-[#169E7B] dark:text-[#34D399]">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    NỘP BÀI THÀNH CÔNG & ĐÃ CHẤM ĐIỂM
                  </h3>
                  <p className="font-mono text-xs text-[#169E7B] dark:text-[#34D399]">
                    Hệ thống Trường THPT Tam Giang đã ghi nhận bài làm
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveResult(null)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-1 rounded-xl border border-[#5B3FE0]/25 bg-secondary/60 p-5 text-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#169E7B] dark:text-[#34D399]">
                KẾT QUẢ ĐẠT ĐƯỢC
              </span>
              <div className="text-4xl font-extrabold tabular-nums text-foreground">
                {activeResult.score.toFixed(1)}{" "}
                <span className="text-xl text-[#5B3FE0] dark:text-[#A794FF]">/ 10</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Thang điểm 10 chuẩn THPT · Chế độ:{" "}
                <strong className="text-foreground">
                  {activeResult.mode === "thi" ? "Thi thật có bấm giờ" : "Ôn luyện"}
                </strong>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs tabular-nums">
              <div className="rounded-xl border border-border bg-secondary/45 p-3">
                <span className="block text-[11px] text-muted-foreground">Số câu đúng</span>
                <span className="text-base font-bold text-[#169E7B] dark:text-[#34D399]">
                  {activeResult.correctCount}
                </span>
              </div>
              <div className="rounded-xl border border-border bg-secondary/45 p-3">
                <span className="block text-[11px] text-muted-foreground">Tổng số câu</span>
                <span className="text-base font-bold text-foreground">
                  {activeResult.totalQuestions}
                </span>
              </div>
              <div className="rounded-xl border border-border bg-secondary/45 p-3">
                <span className="block text-[11px] text-muted-foreground">Thời gian làm</span>
                <span className="font-mono text-base font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                  {activeResult.timeSpent || "00:00"}
                </span>
              </div>
            </div>

            {(activeResult.p1 || activeResult.p2 || activeResult.p3) && (
              <div className="space-y-1.5 rounded-xl border border-border bg-secondary/35 p-3 text-xs">
                <span className="block text-[11px] font-semibold uppercase text-[#5B3FE0] dark:text-[#A794FF]">
                  Chi tiết từng phần:
                </span>
                {activeResult.p1 && (
                  <div className="flex justify-between text-foreground/85">
                    <span>Phần I: Trắc nghiệm</span>
                    <span className="font-mono tabular-nums">
                      {activeResult.p1.correct} / {activeResult.p1.total} câu
                    </span>
                  </div>
                )}
                {activeResult.p2 && (
                  <div className="flex justify-between text-foreground/85">
                    <span>Phần II: Đúng / Sai</span>
                    <span className="font-mono tabular-nums">
                      {activeResult.p2.correct} / {activeResult.p2.total} ý
                    </span>
                  </div>
                )}
                {activeResult.p3 && (
                  <div className="flex justify-between text-foreground/85">
                    <span>Phần III: Trả lời ngắn</span>
                    <span className="font-mono tabular-nums">
                      {activeResult.p3.correct} / {activeResult.p3.total} câu
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border pt-4 text-xs">
              <span className="text-[11px] text-muted-foreground">
                Mã bài nộp: <span className="font-mono">{activeResult.id}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveResult(null)}
                className="rounded-xl bg-[#5B3FE0] px-4 py-2 font-semibold text-white hover:bg-[#7055F0] transition-colors"
              >
                Đóng & Xem đáp án
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submissions History Dialog */}
      {showHistoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1029]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowHistoryModal(false)}
        >
          <div
            className="w-full max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <History className="size-5 text-[#5B3FE0] dark:text-[#A794FF]" />
                <h3 className="text-base font-bold text-foreground">
                  Lịch sử làm bài: {lesson.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            {submissions.length === 0 ? (
              <div className="space-y-2 rounded-xl border border-border bg-secondary/45 p-8 text-center">
                <FileCheck className="mx-auto size-8 text-[#5B3FE0]/50" />
                <p className="text-sm font-semibold text-foreground">
                  Chưa có bài nộp nào cho bài học này
                </p>
                <p className="text-xs text-muted-foreground">
                  Hãy hoàn thành các câu hỏi trong mô phỏng bài tập và nhấn &ldquo;Nộp bài&rdquo; để
                  lưu kết quả.
                </p>
              </div>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {submissions.map((sub, idx) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary/35 p-3.5 transition-colors hover:border-[#5B3FE0]/50"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                          Lần #{submissions.length - idx}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(sub.submittedAt).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          ·{" "}
                          {new Date(sub.submittedAt).toLocaleDateString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Đúng {sub.correctCount} / {sub.totalQuestions} câu · Thời gian làm:{" "}
                        {sub.timeSpent}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-lg border border-[#169E7B]/30 bg-[#169E7B]/15 px-2.5 py-1 text-sm font-extrabold tabular-nums text-[#117A5F] dark:text-[#34D399]">
                        {sub.score.toFixed(1)}/10
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowHistoryModal(false);
                          setActiveResult(sub);
                        }}
                        className="text-xs font-semibold text-[#5B3FE0] dark:text-[#A794FF] hover:underline"
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-[11px] text-muted-foreground">
                Tổng cộng {submissions.length} lần nộp bài được lưu
              </span>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Xóa toàn bộ lịch sử làm bài trong trình duyệt này?")) {
                    clearSubmissionsHistory();
                    setSubmissions([]);
                  }
                }}
                className="flex items-center gap-1 text-xs text-red-500 hover:underline"
              >
                <Trash2 className="size-3" />
                Xóa lịch sử bài học này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Personal Lesson Note Modal with Copy & Download Export */}
      {showNoteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1029]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowNoteModal(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="size-4 text-[#169E7B] dark:text-[#34D399]" />
                <h3 className="text-sm font-bold text-foreground">Ghi chú bài học</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">{lesson.name}</p>
            <textarea
              rows={6}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Ghi lại hiện tượng quan sát được, công thức hoặc lỗi hay gặp..."
              className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground outline-none focus:border-[#5B3FE0]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyNote}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {copiedNote ? (
                    <Check className="size-3 text-[#169E7B]" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>{copiedNote ? "Đã chép" : "Sao chép"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadNote}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Download className="size-3" />
                  <span>Tải .txt</span>
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="rounded-xl border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveStudyNote(`lesson:${lesson.fullPath}`, lesson.name, noteDraft);
                    setShowNoteModal(false);
                  }}
                  className="rounded-xl bg-[#5B3FE0] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#7055F0]"
                >
                  Lưu ghi chú
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

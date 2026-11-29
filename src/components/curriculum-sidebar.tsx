import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  X,
  BookOpen,
  FlaskConical,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { curriculum, type LessonMeta } from "@/data/curriculum";
import { getLessonKindMeta, SIDEBAR_LAB_CARD_IMAGE } from "@/data/topic-visuals";

interface CurriculumSidebarProps {
  currentPath: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function CurriculumSidebar({ currentPath, isOpen, onToggle }: CurriculumSidebarProps) {
  const currentLesson = curriculum.lessons[currentPath];
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGradeSlug, setActiveGradeSlug] = useState<string>(
    currentLesson?.gradeSlug || "lop-10",
  );
  const [cardImgError, setCardImgError] = useState(false);
  const activeItemRef = useRef<HTMLAnchorElement | null>(null);

  // Auto-switch grade tab when navigating to a lesson in another grade
  useEffect(() => {
    if (currentLesson) {
      setActiveGradeSlug(currentLesson.gradeSlug);
    }
  }, [currentPath, currentLesson]);

  // Scroll active lesson into view cleanly
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [currentPath, isOpen, activeGradeSlug]);

  // Search results across all 777 lessons
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return Object.values(curriculum.lessons).filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.lesson.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        l.grade.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const activeGradeNode = useMemo(() => {
    return curriculum.tree.find((g) => g.slug === activeGradeSlug) || curriculum.tree[0];
  }, [activeGradeSlug]);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0D1029]/60 backdrop-blur-xs md:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[19rem] max-w-[88vw] shrink-0 flex-col border border-[#2D356A] bg-gradient-to-b from-[#13183B] via-[#171E47] to-[#1D2454] text-[#E8E7F6] shadow-lg transition-[transform,width] duration-300 ease-out md:static md:z-auto md:w-[19rem] lg:w-[20rem] md:rounded-2xl md:overflow-hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full md:hidden"
        }`}
        aria-label="Giáo trình mô phỏng Vật Lý"
      >
        {/* Top title */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#101535]/75 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-[#A794FF]" />
            <h2 className="text-xs font-extrabold tracking-wider text-white uppercase">
              Giáo trình ({curriculum.total} bài)
            </h2>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="flex size-7 items-center justify-center rounded-lg text-[#B6B9DB] hover:bg-[#252D66] hover:text-white md:hidden"
            aria-label="Đóng giáo trình"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search input */}
        <div className="px-3 pt-2.5 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#959AC4]" />
            <input
              type="text"
              placeholder="Tìm bài học, mô phỏng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8.5 w-full rounded-xl border border-[#323A74] bg-[#0F1432] pr-7 pl-8 text-xs text-[#F1F0FB] placeholder:text-[#8E93BD] focus:border-[#7055F0] focus:bg-[#14193E] focus:ring-1 focus:ring-[#7055F0] focus:outline-hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#959AC4] hover:text-white"
                aria-label="Xóa từ khóa"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Three Grade Selection Buttons: Lớp 10, Lớp 11, Lớp 12 */}
        {!searchQuery && (
          <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 px-3 pb-2.5 text-xs">
            {curriculum.tree.map((grade) => {
              const isActive = grade.slug === activeGradeSlug;
              return (
                <button
                  key={grade.slug}
                  type="button"
                  onClick={() => setActiveGradeSlug(grade.slug)}
                  className={`rounded-full py-1.5 font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-[#5D41E5] to-[#7D63F7] text-white shadow-[0_2px_14px_rgba(112,85,240,0.45)]"
                      : "border border-[#343C75] bg-[#19204C] text-[#B8BCE0] hover:bg-[#252D66] hover:text-white"
                  }`}
                >
                  {grade.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Direct Flat-Grouped Lesson List */}
        <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-3.5">
          {searchQuery ? (
            <div className="space-y-1.5">
              <div className="px-1.5 text-[11px] font-semibold text-[#A2A6C8]">
                Tìm thấy {searchResults.length} bài học
              </div>
              {searchResults.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-[#959AC4]">
                  Không tìm thấy bài học nào phù hợp.
                </p>
              ) : (
                searchResults.map((lesson) => {
                  const isCurrent = lesson.fullPath === currentPath;
                  const badge = getLessonKindMeta(lesson.kind);
                  return (
                    <Link
                      key={lesson.fullPath}
                      to="/mo-phong/$"
                      params={{ _splat: lesson.fullPath }}
                      onClick={() => {
                        if (window.innerWidth < 768) onToggle();
                      }}
                      className={`group flex flex-col gap-0.5 rounded-xl border px-2.5 py-2 text-xs transition-colors ${
                        isCurrent
                          ? "border-[#5BE0B0]/70 bg-gradient-to-r from-[#6CE5B9] to-[#39CC99] text-[#052318] font-bold shadow-xs"
                          : "border-transparent text-[#E2E3F4] hover:border-[#3A437E] hover:bg-[#232B5E]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate font-medium">{lesson.name}</span>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.2 font-mono text-[9px] border ${
                            isCurrent
                              ? "border-[#052318]/20 bg-white/35 text-[#052318]"
                              : "border-white/15 bg-white/10 text-[#C4B8FF]"
                          }`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <span
                        className={`truncate text-[10px] ${
                          isCurrent ? "text-[#052318]/75" : "text-[#959AC4]"
                        }`}
                      >
                        {lesson.grade} · {lesson.topic}
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          ) : (
            activeGradeNode?.children?.map((part) => (
              <div key={part.slug} className="space-y-2.5">
                {/* Part group title */}
                <div className="px-1 text-[10px] font-bold tracking-wider text-[#5BE0B0] uppercase">
                  {part.name}
                </div>

                {part.children?.map((chude) => (
                  <div key={chude.slug} className="space-y-2">
                    {/* Chapter / Topic styled box matching reference */}
                    <div className="sticky top-0 z-10 flex items-center justify-between gap-2 rounded-xl border border-[#3E4787] bg-[#22295E]/95 px-2.5 py-2 shadow-xs backdrop-blur-xs">
                      <h3 className="text-[11px] font-bold leading-snug text-[#F3F2FC]">
                        {chude.name}
                      </h3>
                      <ChevronDown className="size-3.5 shrink-0 text-[#A794FF]" />
                    </div>

                    {/* Direct list of lessons inside the topic */}
                    <div className="space-y-2 pl-0.5">
                      {chude.children?.map((bai) => {
                        const isLessonGroupActive = currentLesson?.lessonSlug === bai.slug;
                        return (
                          <div key={bai.slug} className="space-y-1">
                            {/* Lesson group sub-header */}
                            <div
                              className={`flex items-center justify-between gap-1.5 px-2 py-0.5 text-[11px] font-bold ${
                                isLessonGroupActive ? "text-white" : "text-[#D4D6EE]"
                              }`}
                            >
                              <span className="truncate">{bai.name}</span>
                              {isLessonGroupActive && (
                                <CheckCircle2
                                  className="size-3.5 shrink-0 text-[#4CE0B3]"
                                  aria-label="Bài đang học"
                                />
                              )}
                            </div>

                            {/* All sub-lessons directly clickable */}
                            <div className="space-y-0.5">
                              {bai.children?.map((item) => {
                                const slugPath = item.slugPath || [
                                  activeGradeNode.slug,
                                  part.slug,
                                  chude.slug,
                                  bai.slug,
                                  item.slug,
                                ];
                                const itemFullPath = slugPath.join("/");
                                const isCurrent = itemFullPath === currentPath;
                                const itemMeta: LessonMeta | undefined =
                                  curriculum.lessons[itemFullPath];
                                const badge = getLessonKindMeta(itemMeta?.kind || "other");

                                return (
                                  <Link
                                    key={itemFullPath}
                                    to="/mo-phong/$"
                                    params={{ _splat: itemFullPath }}
                                    ref={isCurrent ? activeItemRef : null}
                                    onClick={() => {
                                      if (window.innerWidth < 768) onToggle();
                                    }}
                                    aria-current={isCurrent ? "page" : undefined}
                                    className={`flex items-center justify-between gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] transition-colors ${
                                      isCurrent
                                        ? "bg-gradient-to-r from-[#6CE5B9] to-[#39CC99] text-[#052318] font-bold shadow-xs"
                                        : "text-[#D5D7F0]/90 hover:bg-[#252D66] hover:text-white"
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <span
                                        className={`size-2 shrink-0 rounded-full ${
                                          isCurrent ? "bg-[#052318]" : badge.dotClass
                                        }`}
                                        title={badge.label}
                                      />
                                      <span className="truncate">{item.name}</span>
                                    </span>
                                    {isCurrent && (
                                      <span className="shrink-0 rounded-full bg-[#052318]/12 px-2 py-0.5 text-[9px] font-bold text-[#052318]">
                                        Đang học
                                      </span>
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Bottom Lab Quick Access Card */}
        <div className="shrink-0 border-t border-white/10 bg-gradient-to-br from-[#232A60] via-[#2F2B76] to-[#1D2250] p-2.5">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 p-2 shadow-sm">
            <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#121638]">
              {!cardImgError ? (
                <img
                  src={SIDEBAR_LAB_CARD_IMAGE.src}
                  alt={SIDEBAR_LAB_CARD_IMAGE.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setCardImgError(true)}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-[#5B3FE0]/20 text-[#A794FF]">
                  <FlaskConical className="size-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11px] font-bold text-white">
                Phòng Thí Nghiệm Vật Lý Số
              </div>
              <div className="truncate text-[10px] text-[#C8CBE8]">
                Khám phá - Thực hành - Sáng tạo
              </div>
              <Link
                to="/mo-phong"
                className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#5BE0B0] hover:underline"
              >
                <span>Vào phòng thí nghiệm</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

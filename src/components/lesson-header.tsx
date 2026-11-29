import React from "react";
import { Link } from "@tanstack/react-router";
import { PanelLeft, ChevronRight, Home, FlaskConical, BookOpen, Calculator } from "lucide-react";
import type { LessonMeta } from "@/data/curriculum";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AudioController } from "@/components/audio-controller";

interface LessonHeaderProps {
  lesson?: LessonMeta;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export function LessonHeader({ lesson, onToggleSidebar, isSidebarOpen }: LessonHeaderProps) {
  return (
    <header className="flex shrink-0 items-stretch gap-2.5 text-[#181F44] dark:text-[#EDEBF8] transition-colors">
      {/* Left Brand Capsule: Aligns flush with the Curriculum Sidebar directly below */}
      <div
        className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-[#343C75] bg-gradient-to-r from-[#13183A] via-[#1B2150] to-[#262E69] px-2.5 py-1.5 text-white shadow-sm transition-all duration-200 ${
          isSidebarOpen ? "md:w-[19rem] lg:w-[20rem]" : "w-auto"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`flex size-8.5 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
              isSidebarOpen
                ? "border-[#8B75FF]/60 bg-gradient-to-br from-[#5B3FE0] to-[#7D65F6] text-white shadow-[0_2px_10px_rgba(91,63,224,0.45)]"
                : "border-white/15 bg-white/10 text-indigo-100 hover:bg-white/20 hover:text-white"
            }`}
            title="Ẩn / hiện giáo trình (Phím B)"
            aria-label="Ẩn / hiện giáo trình"
          >
            <PanelLeft className="size-4" />
          </button>

          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7055F0]"
            title="Trường THPT Tam Giang — Về trang chủ"
          >
            <Logo size="sm" />
          </Link>
        </div>
      </div>

      {/* Right Frosted Lavender-White Header Capsule: Aligned over the Exercise Workspace */}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border border-[#C6BEE3] bg-[#F1EEF9]/95 dark:border-[#2D335E] dark:bg-[#141936]/95 px-3 py-1.5 shadow-xs backdrop-blur-md">
        {/* Breadcrumbs */}
        <div className="min-w-0 flex-1">
          {lesson ? (
            <nav className="min-w-0" aria-label="Vị trí bài học">
              <ol className="flex min-w-0 items-center gap-1.5 text-xs">
                <li className="hidden items-center gap-1.5 xl:flex shrink-0 font-bold text-[#5D6286] dark:text-[#A2A6C8] uppercase tracking-wide text-[11px]">
                  <span className="max-w-36 truncate">{lesson.part}</span>
                  <ChevronRight className="size-3.5 opacity-55" />
                </li>
                <li className="hidden items-center gap-1.5 md:flex shrink-0 font-semibold text-[#3C4166] dark:text-[#C5C8E6]">
                  <span className="max-w-44 truncate">{lesson.lesson}</span>
                  <ChevronRight className="size-3.5 opacity-55" />
                </li>
                <li className="flex min-w-0 items-center font-bold">
                  <span
                    className="truncate text-xs sm:text-[13px] font-bold text-[#5B3FE0] dark:text-[#A794FF]"
                    title={lesson.name}
                  >
                    {lesson.name}
                  </span>
                </li>
              </ol>
            </nav>
          ) : (
            <span className="text-xs font-bold text-[#5B3FE0] dark:text-[#A794FF]">
              Phòng Thí Nghiệm Vật Lý Số
            </span>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <AudioController />
          <ThemeToggle className="!size-8.5 !rounded-xl !border-[#D2CCE9] !bg-[#FAF9FE] dark:!border-[#2D335E] dark:!bg-[#1B2145]" />
          <Link
            to="/cong-thuc"
            className="hidden lg:flex h-8.5 items-center gap-1.5 rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-xs font-semibold text-[#3D2BA6] shadow-2xs hover:border-[#5B3FE0]/45 hover:bg-[#EAE8F5] dark:border-[#2D335E] dark:bg-[#1B2145] dark:text-[#C4B8FF] dark:hover:bg-[#232A5C] transition-colors whitespace-nowrap shrink-0"
            title="Sổ tay công thức"
          >
            <Calculator className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
            <span>Công thức</span>
          </Link>
          <Link
            to="/tai-lieu"
            className="hidden sm:flex h-8.5 items-center gap-1.5 rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] px-2.5 text-xs font-semibold text-[#3D2BA6] shadow-2xs hover:border-[#5B3FE0]/45 hover:bg-[#EAE8F5] dark:border-[#2D335E] dark:bg-[#1B2145] dark:text-[#C4B8FF] dark:hover:bg-[#232A5C] transition-colors whitespace-nowrap shrink-0"
            title="Kho tài liệu Vật lý"
          >
            <BookOpen className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
            <span>Tài liệu</span>
          </Link>
          <Link
            to="/mo-phong"
            className="flex h-8.5 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5BE0B0] to-[#32C28F] px-3 text-xs font-bold text-[#052418] shadow-xs hover:brightness-105 transition-all whitespace-nowrap shrink-0"
            title="Tất cả mô phỏng"
          >
            <FlaskConical className="size-3.5" />
            <span className="hidden sm:inline">Phòng Lab</span>
          </Link>
          <Link
            to="/"
            className="flex size-8.5 items-center justify-center rounded-xl border border-[#D2CCE9] bg-[#FAF9FE] text-[#181F44] shadow-2xs hover:border-[#5B3FE0]/45 hover:bg-[#EAE8F5] dark:border-[#2D335E] dark:bg-[#1B2145] dark:text-[#EDEBF8] dark:hover:bg-[#232A5C] transition-colors"
            title="Về trang chủ"
            aria-label="Về trang chủ"
          >
            <Home className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

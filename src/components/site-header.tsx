import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AudioController } from "@/components/audio-controller";
import { GlobalSearchModal } from "@/components/global-search-modal";
import { StudyAssistantDrawer } from "@/components/study-assistant-drawer";
import {
  FlaskConical,
  BookOpen,
  Menu,
  X,
  Play,
  Calculator,
  Search,
  Trophy,
  Home,
  FolderOpen,
  GraduationCap,
} from "lucide-react";

interface SiteHeaderProps {
  currentPath?: string;
}

const SAMPLE_FIRST_LESSON =
  "lop-10/co-hoc-phan-1/chu-de-1-gioi-thieu-muc-dich-hoc-tap-mon-vat-ly/bai-1-lam-quen-voi-mon-vat-ly/1-ly-thuyet-lam-quen-voi-mon-vat-ly";

export function SiteHeader({ currentPath }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const routerPath = useRouterState({ select: (s) => s.location.pathname });
  const activePath = currentPath || routerPath;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navLinks = [
    { href: "/", label: "Trang chủ", icon: Home, matchExact: true },
    { href: "/mo-phong", label: "Phòng Lab", icon: FlaskConical, matchExact: true },
    {
      href: "/thi-nghiem-thpt",
      label: "Thực hành THPT",
      icon: GraduationCap,
      matchPrefix: "/thi-nghiem-thpt",
    },
    {
      href: "/mo-phong/$" as const,
      splat: SAMPLE_FIRST_LESSON,
      label: "Bài học",
      icon: BookOpen,
      matchPrefix: "/mo-phong/",
    },
    {
      href: "/thi-nghiem-kinh-dien",
      label: "Luyện tập",
      icon: Play,
      matchPrefix: "/thi-nghiem-kinh-dien",
    },
    { href: "/cong-thuc", label: "Công thức", icon: Calculator, matchPrefix: "/cong-thuc" },
    { href: "/tai-lieu", label: "Tài liệu", icon: FolderOpen, matchPrefix: "/tai-lieu" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--header-border)] bg-[#ECE9F7]/95 dark:bg-[#121632]/95 text-[#181F44] dark:text-[#EDEBF8] shadow-xs backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Brand Lockup + Desktop Navigation */}
        <div className="flex min-w-0 items-center gap-3 lg:gap-4">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#141A3D] to-[#202759] px-2.5 py-1.5 text-white shadow-xs ring-1 ring-[#353E78]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FE0]"
            title="Trường THPT Tam Giang — Về trang chủ"
          >
            <Logo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Điều hướng chính">
            {navLinks.map((item) => {
              const isActive = item.matchExact
                ? activePath === item.href
                : item.matchPrefix
                  ? activePath.startsWith(item.matchPrefix)
                  : activePath.startsWith(item.href);
              const Icon = item.icon;

              const linkClass = `inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? "bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] text-white shadow-xs"
                  : "text-[#181F44]/80 hover:bg-[#EAE8F5] hover:text-[#5B3FE0] dark:text-[#D5D6EE] dark:hover:bg-[#232A5C] dark:hover:text-white"
              }`;

              const iconClass = `size-3.5 ${
                isActive ? "text-white" : "text-[#5B3FE0] dark:text-[#A794FF]"
              }`;

              if ("splat" in item && item.splat) {
                return (
                  <Link
                    key={item.label}
                    to="/mo-phong/$"
                    params={{ _splat: item.splat }}
                    className={linkClass}
                  >
                    <Icon className={iconClass} />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.label}
                  to={
                    item.href as
                      | "/"
                      | "/mo-phong"
                      | "/thi-nghiem-thpt"
                      | "/thi-nghiem-kinh-dien"
                      | "/cong-thuc"
                      | "/tai-lieu"
                  }
                  className={linkClass}
                >
                  <Icon className={iconClass} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#181F44]/80 hover:bg-[#EAE8F5] hover:text-[#169E7B] dark:text-[#D5D6EE] dark:hover:bg-[#232A5C] dark:hover:text-[#34D399] transition-all whitespace-nowrap shrink-0"
              title="Xem Thành tích, Tiến độ & Sổ tay ghi chú"
            >
              <Trophy className="size-3.5 text-[#169E7B] dark:text-[#34D399]" />
              <span>Thành tích</span>
            </button>
          </nav>
        </div>

        {/* Right utilities: Search Bar Trigger + Audio + Theme Toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-xl border border-[#DCD8EE] bg-white px-3 text-xs text-[#5D6286] shadow-2xs hover:border-[#5B3FE0]/50 hover:text-[#181F44] dark:border-[#2D335E] dark:bg-[#191E3F] dark:text-[#C4C7E5] dark:hover:border-[#7D65F6]/60 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            title="Tìm kiếm thí nghiệm, bài học (Ctrl+K)"
            aria-label="Tìm kiếm thí nghiệm, bài học"
          >
            <Search className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
            <span className="hidden md:inline">Tìm thí nghiệm, bài học...</span>
            <kbd className="hidden lg:inline rounded-md border border-[#DCD8EE] bg-[#F3F2FA] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5B3FE0] dark:border-[#2D335E] dark:bg-[#121632] dark:text-[#A794FF]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setNotesOpen(true)}
            className="flex xl:hidden h-9 items-center gap-1.5 rounded-xl border border-[#169E7B]/35 bg-[#E6F4F0] px-2.5 text-xs font-semibold text-[#117A5F] hover:bg-[#D5EFE8] dark:border-[#28C194]/35 dark:bg-[#169E7B]/15 dark:text-[#34D399] transition-colors whitespace-nowrap shrink-0"
            title="Mở Thành tích & Sổ tay"
            aria-label="Mở Thành tích & Sổ tay"
          >
            <Trophy className="size-3.5" />
            <span className="hidden sm:inline">Thành tích</span>
          </button>

          {/* Background Audio Controller */}
          <AudioController />

          {/* Light / Dark Mode Toggle */}
          <ThemeToggle />

          {/* Mobile hamburger menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex size-9 items-center justify-center rounded-xl border border-[#DCD8EE] bg-white text-[#181F44] hover:bg-[#EAE8F5] dark:border-[#2D335E] dark:bg-[#191E3F] dark:text-[#EDEBF8] dark:hover:bg-[#232A5C] xl:hidden"
            aria-label="Mở menu chuyển trang"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="border-b border-[#DFDBF0] bg-[#F7F6FC] dark:border-[#2D335E] dark:bg-[#121632] px-4 py-3 xl:hidden">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
            {navLinks.map((item) => {
              const isActive = item.matchExact
                ? activePath === item.href
                : item.matchPrefix
                  ? activePath.startsWith(item.matchPrefix)
                  : activePath.startsWith(item.href);
              const Icon = item.icon;

              const mClass = `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                isActive
                  ? "bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] text-white shadow-xs"
                  : "text-[#181F44]/85 hover:bg-[#EAE8F5] hover:text-[#5B3FE0] dark:text-[#E8E7F6] dark:hover:bg-[#232A5C]"
              }`;
              const mIcon = `size-4 ${isActive ? "text-white" : "text-[#5B3FE0] dark:text-[#A794FF]"}`;

              if ("splat" in item && item.splat) {
                return (
                  <Link
                    key={item.label}
                    to="/mo-phong/$"
                    params={{ _splat: item.splat }}
                    onClick={() => setMobileMenuOpen(false)}
                    className={mClass}
                  >
                    <Icon className={mIcon} />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.label}
                  to={
                    item.href as
                      "/" | "/mo-phong" | "/thi-nghiem-kinh-dien" | "/cong-thuc" | "/tai-lieu"
                  }
                  onClick={() => setMobileMenuOpen(false)}
                  className={mClass}
                >
                  <Icon className={mIcon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setNotesOpen(true);
              }}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#181F44]/85 hover:bg-[#EAE8F5] dark:text-[#E8E7F6] dark:hover:bg-[#232A5C]"
            >
              <Trophy className="size-4 text-[#169E7B] dark:text-[#34D399]" />
              <span>Thành tích & Sổ tay</span>
            </button>
            <Link
              to="/thi-nghiem-thpt"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#5B3FE0] py-2 text-xs font-bold text-white hover:bg-[#7055F0]"
            >
              <GraduationCap className="size-4" />
              <span>9 bài thực hành THPT</span>
            </Link>
            <Link
              to="/thiet-ke-thi-nghiem"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#22B88D] py-2 text-xs font-bold text-[#06241B] hover:bg-[#34D399]"
            >
              <FlaskConical className="size-4" />
              <span>Thiết kế Lab & Sai số</span>
            </Link>
          </nav>
        </div>
      )}
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <StudyAssistantDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
    </header>
  );
}

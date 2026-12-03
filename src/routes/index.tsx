import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { UniformCircularMotionExperiment } from "@/components/circular-motion-experiment";
import { ExperimentPhoto } from "@/components/experiment-photo";
import { ShowcaseTopics } from "@/components/showcase-topics";
import { curriculum, searchLessons, type LessonMeta } from "@/data/curriculum";
import { CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { FORMULA_DATABASE } from "@/data/formulas";
import { getExperimentPhoto } from "@/data/experiment-photos";
import { HERO_LAB_BENCH_IMAGE, HOME_DOMAIN_CARDS } from "@/data/topic-visuals";
import { getSubmissionsHistory, type StoredSubmission } from "@/lib/submission-service";
import {
  getDefaultLearningState,
  subscribeLearningState,
  updateStudyPreferences,
  type GradePreference,
  type LearningState,
  type StudyLevel,
} from "@/lib/learning-store";
import {
  ArrowRight,
  Compass,
  BookOpen,
  Activity,
  Zap,
  Radio,
  Sliders,
  CheckCircle2,
  Search,
  X,
  History,
  Calculator,
  Trophy,
  Waves,
  Orbit,
  GraduationCap,
  FlaskConical,
  Atom,
  ChevronRight,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TAMGIANG PHYSICS — Trường THPT Tam Giang | Phòng thí nghiệm Vật lý số" },
      {
        name: "description",
        content:
          "TAMGIANG PHYSICS – Trường THPT Tam Giang: Không gian học tập thực nghiệm không cần đăng nhập với hơn 777+ mô phỏng Vật lý, chuyển động tròn đều và kho học liệu THPT.",
      },
      {
        property: "og:title",
        content: "TAMGIANG PHYSICS — Trường THPT Tam Giang | Phòng thí nghiệm Vật lý số",
      },
      {
        property: "og:description",
        content:
          "Đừng chỉ học công thức. Hãy quan sát cách thế giới vận hành. Trải nghiệm mô phỏng tương tác trực tiếp dành riêng cho học sinh Trường THPT Tam Giang.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

interface FeaturedLabExperiment {
  id: string;
  photoId: string;
  title: string;
  domain: string;
  grade: "Lớp 10" | "Lớp 11" | "Lớp 12";
  level: StudyLevel;
  description: string;
  splat: string;
  icon: typeof Waves;
}

const LAB_EXPERIMENTS: FeaturedLabExperiment[] = [
  {
    id: "circular-motion",
    photoId: "circular-motion",
    title: "Chuyển động tròn đều – Gia tốc hướng tâm",
    domain: "Động học & Lực hướng tâm",
    grade: "Lớp 10",
    level: "co-ban",
    description:
      "Khảo sát quỹ đạo tròn tâm O, vectơ vận tốc tiếp tuyến v, gia tốc hướng tâm aht và góc quay φ theo bán kính R và tốc độ góc ω.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-2-mo-ta-chuyen-dong/bai-1-do-dich-chuyen-quang-duong-di-duoc/1-ly-thuyet-do-dich-chuyen-quang-duong-di-duoc",
    icon: Orbit,
  },
  {
    id: "water-interference",
    photoId: "water-interference",
    title: "Giao thoa sóng nước – Chồng chất hai nguồn",
    domain: "Sóng cơ & Giao thoa",
    grade: "Lớp 11",
    level: "thong-hieu",
    description:
      "Quan sát hai nguồn sóng kết hợp trên mặt nước, điều chỉnh bước sóng λ, tần số f, biên độ a và đo hiệu đường đi d₂ − d₁.",
    splat:
      "lop-11/song/chu-de-3-giao-thoa-song/bai-1-giao-thoa-song-co/1-ly-thuyet-giao-thoa-song-co",
    icon: Waves,
  },
  {
    id: "pendulum",
    photoId: "pendulum",
    title: "Đo chu kì con lắc đơn & Bảo toàn cơ năng",
    domain: "Dao động & Thực hành",
    grade: "Lớp 10",
    level: "co-ban",
    description:
      "Tương tác với chiều dài dây, gia tốc trọng trường g và đồng hồ bấm giờ để xác định chu kỳ dao động và sai số phép đo.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-1-gioi-thieu-muc-dich-hoc-tap-mon-vat-ly/bai-3-sai-so-trong-phep-do/2-vd6-do-chu-ki-con-lac-don",
    icon: Activity,
  },
  {
    id: "projectile",
    photoId: "projectile",
    title: "Chuyển động ném xiên trong trọng trường",
    domain: "Cơ học",
    grade: "Lớp 10",
    level: "thong-hieu",
    description:
      "Phân tích quỹ đạo parabol, tầm bay xa, tầm bay cao phụ thuộc vào vận tốc đầu v₀ và góc ném α.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-2-mo-ta-chuyen-dong/bai-6-chuyen-dong-nem/1-ly-thuyet-chuyen-dong-nem",
    icon: Compass,
  },
  {
    id: "newton",
    photoId: "newton",
    title: "Ba định luật Newton & Gia tốc",
    domain: "Động lực học",
    grade: "Lớp 10",
    level: "co-ban",
    description:
      "Khảo sát mối quan hệ giữa hợp lực tác dụng, khối lượng quán tính và gia tốc chuyển động của vật rắn trên đệm khí.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-3-luc-va-chuyen-dong/bai-2-ba-dinh-luat-newton/1-ly-thuyet-ba-dinh-luat-newton",
    icon: Sliders,
  },
  {
    id: "standing-wave",
    photoId: "standing-wave",
    title: "Sóng dừng trên dây đàn hồi",
    domain: "Sóng cơ",
    grade: "Lớp 11",
    level: "thong-hieu",
    description:
      "Quan sát các nút sóng, bụng sóng và điều kiện hình thành sóng dừng trên sợi dây hai đầu cố định.",
    splat: "lop-11/song/chu-de-4-song-dung/bai-1-song-dung/1-ly-thuyet-song-dung",
    icon: Radio,
  },
  {
    id: "lorentz",
    photoId: "lorentz",
    title: "Proton trong điện trường & từ trường",
    domain: "Từ trường & Điện tích",
    grade: "Lớp 12",
    level: "nang-cao",
    description:
      "Khảo sát quỹ đạo chuyển động của hạt mang điện dưới tác dụng đồng thời của lực điện và lực từ Lorentz.",
    splat:
      "lop-12/tu-truong/chu-de-1-tu-truong/bai-2-luc-tu/2-vd9-proton-trong-dien-truong-va-tu-truong",
    icon: Zap,
  },
  {
    id: "ripple-diffraction",
    photoId: "ripple-diffraction",
    title: "Nhiễu xạ & Truyền sóng trên mặt nước",
    domain: "Sóng cơ",
    grade: "Lớp 11",
    level: "thong-hieu",
    description:
      "Theo dõi sự truyền pha sóng phẳng qua khe hẹp và vật cản trong bể gợn sóng quang học.",
    splat: "lop-11/song/chu-de-1-song-co/bai-1-mo-ta-song/1-ly-thuyet-mo-ta-song",
    icon: Waves,
  },
];

const ECOSYSTEM_MODULES = [
  {
    to: "/thi-nghiem-thpt" as const,
    title: "9 Bài thực hành THPT",
    subtitle: "Lớp 10 · 11 · 12 — mục tiêu, dụng cụ, sai số",
    accentClass: "text-[#169E7B] dark:text-[#4CE0B3] bg-[#169E7B]/12 border-[#169E7B]/25",
    icon: GraduationCap,
  },
  {
    to: "/thi-nghiem-kinh-dien" as const,
    title: "30 Thí nghiệm Kinh điển",
    subtitle: "Galilei, Newton, Young, Faraday, Einstein",
    accentClass: "text-[#5B3FE0] dark:text-[#A794FF] bg-[#5B3FE0]/12 border-[#5B3FE0]/25",
    icon: History,
  },
  {
    to: "/thiet-ke-thi-nghiem" as const,
    title: "Thiết kế Lab & Sai số",
    subtitle: "Biến ý tưởng thành thí nghiệm có thể kiểm chứng",
    accentClass: "text-[#169E7B] dark:text-[#4CE0B3] bg-[#169E7B]/12 border-[#169E7B]/25",
    icon: Sliders,
  },
  {
    to: "/cong-thuc" as const,
    title: "Sổ tay Công thức",
    subtitle: "Mỗi công thức là một câu chuyện của tự nhiên",
    accentClass: "text-[#6D28D9] dark:text-[#C4B5FD] bg-violet-500/12 border-violet-500/25",
    icon: Calculator,
  },
  {
    to: "/tai-lieu" as const,
    title: "Kho Tài liệu THPT",
    subtitle: "Chuyên đề, bài tập & đề kiểm tra chuẩn",
    accentClass: "text-amber-600 dark:text-amber-300 bg-amber-500/12 border-amber-500/25",
    icon: BookOpen,
  },
];

const FOCUS_TOPIC_OPTIONS = [
  { id: "all", label: "Mọi chuyên đề" },
  { id: "cơ học", label: "Cơ học & Chuyển động" },
  { id: "sóng", label: "Dao động & Sóng nước" },
  { id: "điện", label: "Điện trường & Dòng điện" },
  { id: "từ", label: "Từ trường & Cảm ứng" },
  { id: "nhiệt", label: "Nhiệt học & Chất khí" },
];

const LEVEL_OPTIONS: { id: StudyLevel; label: string }[] = [
  { id: "co-ban", label: "Cơ bản" },
  { id: "thong-hieu", label: "Thông hiểu" },
  { id: "nang-cao", label: "Nâng cao" },
];

function getKindLabel(kind: LessonMeta["kind"]) {
  switch (kind) {
    case "theory":
      return "Lý thuyết";
    case "example":
      return "Ví dụ";
    case "exercise":
      return "Bài tập";
    case "practice":
      return "Luyện tập";
    default:
      return "Bài học";
  }
}

function Index() {
  const [quickQuery, setQuickQuery] = useState("");
  const [recentSubmissions, setRecentSubmissions] = useState<StoredSubmission[]>([]);
  const [learningState, setLearningState] = useState<LearningState>(getDefaultLearningState);

  useEffect(() => {
    setRecentSubmissions(getSubmissionsHistory().slice(0, 3));
    return subscribeLearningState(setLearningState);
  }, []);

  const searchResults = useMemo(() => {
    const trimmed = quickQuery.trim();
    if (trimmed.length < 2) return [];
    return searchLessons(trimmed).slice(0, 6);
  }, [quickQuery]);

  const { preferences } = learningState;

  const personalizedLessons = useMemo(() => {
    const allLessons = Object.values(curriculum.lessons);
    const filtered = allLessons.filter((lesson) => {
      const gradeOk = preferences.grade === "all" || lesson.grade === preferences.grade;
      const topicOk =
        preferences.focusTopic === "all" ||
        `${lesson.part} ${lesson.topic} ${lesson.name}`
          .toLowerCase()
          .includes(preferences.focusTopic);
      const levelOk =
        preferences.level === "co-ban"
          ? lesson.kind === "theory"
          : preferences.level === "nang-cao"
            ? lesson.kind === "exercise" || lesson.kind === "practice"
            : true;
      return gradeOk && topicOk && levelOk;
    });
    return filtered.slice(0, 4);
  }, [preferences]);

  const displayedExperiments = useMemo(() => {
    if (preferences.grade === "all" && preferences.focusTopic === "all") {
      return LAB_EXPERIMENTS;
    }
    return [...LAB_EXPERIMENTS].sort((a, b) => {
      const aMatch =
        (preferences.grade === "all" || a.grade === preferences.grade ? 2 : 0) +
        (preferences.focusTopic !== "all" &&
        `${a.domain} ${a.title}`.toLowerCase().includes(preferences.focusTopic)
          ? 2
          : 0) +
        (a.level === preferences.level ? 1 : 0);
      const bMatch =
        (preferences.grade === "all" || b.grade === preferences.grade ? 2 : 0) +
        (preferences.focusTopic !== "all" &&
        `${b.domain} ${b.title}`.toLowerCase().includes(preferences.focusTopic)
          ? 2
          : 0) +
        (b.level === preferences.level ? 1 : 0);
      return bMatch - aMatch;
    });
  }, [preferences]);

  const featuredRealPhotos = useMemo(() => {
    return [
      getExperimentPhoto("water-interference"),
      getExperimentPhoto("pendulum"),
      getExperimentPhoto("lorentz"),
      getExperimentPhoto("ripple-diffraction"),
    ].filter((p): p is NonNullable<typeof p> => p !== null);
  }, []);

  const savedTotal =
    learningState.favoriteExperiments.length +
    learningState.favoriteFormulas.length +
    learningState.favoriteLessons.length +
    learningState.favoriteDocs.length;

  const notesCount = Object.keys(learningState.notes).length;
  const lastViewedLesson = useMemo(() => {
    const lastPath = learningState.viewedLessons[0];
    return lastPath ? curriculum.lessons[lastPath] : undefined;
  }, [learningState.viewedLessons]);

  // Progress ring percentage across curriculum exploration & notes
  const progressPercent = Math.min(
    100,
    Math.round(
      ((learningState.viewedLessons.length * 4 + notesCount * 10 + savedTotal * 5) / 100) * 10,
    ),
  );
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progressPercent / 100) * ringCircumference;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-200">
      <SiteHeader currentPath="/" />

      <main className="flex-1">
        {/* Bright Scientific Panoramic Hero Section */}
        <section
          aria-labelledby="hero-title"
          className="relative border-b border-border bg-gradient-to-b from-[#CFC8E8] via-[#DDD8EF] to-background dark:from-[#151B3F] dark:via-background dark:to-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
              {/* Left Vertical Scientific Highlights Column */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-1">
                <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#5B3FE0]/12 text-[#5B3FE0] dark:text-[#A794FF]">
                      <Atom className="size-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                      Khối 10 · 11 · 12
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#181F44] dark:text-[#EDEBF8]">
                      {curriculum.total}+
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                      Thí nghiệm & Bài mô phỏng
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-[#5B3FE0]/30 bg-gradient-to-br from-[#5B3FE0] via-[#4C35C4] to-[#262066] p-5 text-white shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-[#4CE0B3]">
                      <FlaskConical className="size-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#4CE0B3]">
                      Mở tự do
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="text-base font-bold leading-snug">Học qua thực hành</div>
                    <p className="mt-1 text-xs text-indigo-100/90">
                      {CLASSIC_EXPERIMENTS.length} thí nghiệm kinh điển · {FORMULA_DATABASE.length}{" "}
                      công thức SI
                    </p>
                  </div>
                </div>
              </div>

              {/* Main Panoramic Hero Showcase Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-[#343C78]/40 bg-[#14193E] shadow-lg lg:col-span-9 min-h-[21rem] sm:min-h-[24rem] flex items-center">
                <img
                  src={HERO_LAB_BENCH_IMAGE.src}
                  alt={HERO_LAB_BENCH_IMAGE.alt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 size-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#13183A]/95 via-[#1B2254]/82 to-[#2B256B]/30"
                />

                <div className="relative z-10 max-w-2xl space-y-5 p-6 sm:p-10 text-white">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#C6BCFF] uppercase">
                    <span>Trường THPT Tam Giang · Phòng thí nghiệm Vật lý số</span>
                  </p>

                  <h1
                    id="hero-title"
                    className="text-balance text-2xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
                  >
                    Đừng chỉ học công thức.{" "}
                    <span className="text-[#4CE0B3]">Hãy quan sát cách thế giới</span> vận hành.
                  </h1>

                  <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-indigo-100/90">
                    Mỗi hiện tượng được tái hiện thành mô phỏng thực nghiệm trực quan để học sinh
                    THPT Tam Giang tự thay đổi thông số, đối chiếu hình ảnh thực tế và làm chủ kiến
                    thức — không cần đăng nhập.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to="/mo-phong"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B3FE0] to-[#7055F0] px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.99] whitespace-nowrap shrink-0"
                    >
                      <Compass className="size-4" />
                      <span>Vào phòng thí nghiệm</span>
                      <ArrowRight className="size-4" />
                    </Link>

                    <a
                      href="#mo-phong-tieu-bieu"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20 whitespace-nowrap shrink-0"
                    >
                      <span>Khám phá mô phỏng</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 6-Card "Chủ đề thí nghiệm" Visual Photo Strip */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Atom className="size-4 text-[#5B3FE0] dark:text-[#A794FF]" />
                  <h2 className="text-sm sm:text-base font-bold text-foreground">
                    Chủ đề thí nghiệm
                  </h2>
                </div>
                <Link
                  to="/mo-phong"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3FE0] dark:text-[#A794FF] hover:underline"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {HOME_DOMAIN_CARDS.map((card) => (
                  <Link
                    key={card.id}
                    to={card.targetPath}
                    className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B3FE0]/55 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#14193E]">
                      <img
                        src={card.imageSrc}
                        alt={card.imageAlt}
                        referrerPolicy="no-referrer"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121636]/92 via-[#121636]/25 to-transparent" />
                      <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-bold shadow-xs ${card.badgeClass}`}
                        >
                          {card.label}
                        </span>
                        <ChevronRight className="size-3.5 text-white/85 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Experiment + Student Learning Progress Row */}
        <section className="border-b border-border bg-background px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left 8 cols: Interactive Uniform Circular Motion Experiment */}
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="size-4 text-[#5B3FE0] dark:text-[#A794FF]" />
                    <h2 className="text-base sm:text-lg font-bold text-foreground">
                      Thí nghiệm nổi bật · Chuyển động tròn đều
                    </h2>
                  </div>
                  <Link
                    to="/mo-phong"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3FE0] dark:text-[#A794FF] hover:underline"
                  >
                    <span>Khám phá thêm</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                <UniformCircularMotionExperiment />
              </div>

              {/* Right 4 cols: Student Progress & Quick Ecosystem */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl border border-border bg-card p-5 shadow-sm space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="size-4 text-amber-500" />
                      <h2 className="text-base font-bold text-foreground">Tiến độ học tập</h2>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-muted-foreground">
                      Lưu cục bộ
                    </span>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="relative flex size-24 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="10"
                          className="text-secondary"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="#22B88D"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <span className="absolute font-mono text-lg font-extrabold tabular-nums text-foreground">
                        {progressPercent}%
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 text-xs tabular-nums">
                      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/55 px-3 py-2">
                        <span className="text-muted-foreground">Bài đã xem</span>
                        <strong className="font-mono text-sm text-[#5B3FE0] dark:text-[#A794FF]">
                          {learningState.viewedLessons.length} / {curriculum.total}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/55 px-3 py-2">
                        <span className="text-muted-foreground">Ghi chú cá nhân</span>
                        <strong className="font-mono text-sm text-[#169E7B] dark:text-[#4CE0B3]">
                          {notesCount}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/55 px-3 py-2">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Star className="size-3 text-amber-500" /> Đã đánh dấu
                        </span>
                        <strong className="font-mono text-sm text-foreground">{savedTotal}</strong>
                      </div>
                    </div>
                  </div>

                  {lastViewedLesson && (
                    <Link
                      to="/mo-phong/$"
                      params={{ _splat: lastViewedLesson.fullPath }}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[#169E7B]/35 bg-[#E6F4F0] dark:bg-[#169E7B]/18 px-3.5 py-2.5 text-xs hover:bg-[#169E7B]/18 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#117A5F] dark:text-[#4CE0B3]">
                          Tiếp tục bài gần nhất
                        </div>
                        <div className="truncate font-semibold text-foreground">
                          {lastViewedLesson.name}
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-[#117A5F] dark:text-[#4CE0B3]" />
                    </Link>
                  )}

                  {recentSubmissions.length > 0 && (
                    <div className="space-y-2 border-t border-border pt-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Bài luyện tập gần nhất
                      </div>
                      {recentSubmissions.map((item) => (
                        <Link
                          key={item.id}
                          to="/mo-phong/$"
                          params={{ _splat: item.lessonPath }}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs hover:border-[#5B3FE0]/50"
                        >
                          <span className="truncate font-medium text-foreground">{item.title}</span>
                          <span className="font-mono font-bold tabular-nums text-[#169E7B] dark:text-[#4CE0B3] shrink-0">
                            {item.score.toFixed(1)}đ
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ecosystem Modules Vertical Stack */}
                <div className="space-y-2.5">
                  {ECOSYSTEM_MODULES.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <Link
                        key={mod.to}
                        to={mod.to}
                        className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs transition-all hover:border-[#5B3FE0]/50 hover:shadow-sm"
                      >
                        <div className={`rounded-xl border p-2.5 shrink-0 ${mod.accentClass}`}>
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1 text-xs font-bold text-foreground group-hover:text-[#5B3FE0] dark:group-hover:text-[#A794FF]">
                            <span className="truncate">{mod.title}</span>
                            <ArrowRight className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5" />
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {mod.subtitle}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Auth-Free Personalization Bar */}
        <section
          id="ca-nhan-hoa"
          className="border-b border-border bg-secondary/45 px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                  <GraduationCap className="size-3.5" />
                  <span>Không cần đăng nhập · Tự chọn lộ trình học ngay</span>
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  Cá nhân hóa gợi ý học tập cho học sinh THPT Tam Giang
                </h2>
              </div>

              {(preferences.grade !== "all" || preferences.focusTopic !== "all") && (
                <button
                  type="button"
                  onClick={() =>
                    updateStudyPreferences({ grade: "all", focusTopic: "all", level: "thong-hieu" })
                  }
                  className="self-start text-xs font-semibold text-[#5B3FE0] dark:text-[#A794FF] hover:underline"
                >
                  Xem lại toàn bộ chương trình
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-4">
                <span className="block text-xs font-semibold text-foreground">
                  1. Chọn khối lớp của bạn
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "Lớp 10", "Lớp 11", "Lớp 12"] as GradePreference[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateStudyPreferences({ grade: g })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        preferences.grade === g
                          ? "bg-[#5B3FE0] text-white font-semibold shadow-2xs"
                          : "border border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {g === "all" ? "Tất cả khối" : g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 lg:col-span-5">
                <span className="block text-xs font-semibold text-foreground">
                  2. Chủ đề đang quan tâm
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FOCUS_TOPIC_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateStudyPreferences({ focusTopic: t.id })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        preferences.focusTopic === t.id
                          ? "bg-[#169E7B] text-white font-semibold shadow-2xs"
                          : "border border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 lg:col-span-3">
                <span className="block text-xs font-semibold text-foreground">
                  3. Mức độ kiến thức
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LEVEL_OPTIONS.map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => updateStudyPreferences({ level: lv.id })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        preferences.level === lv.id
                          ? "bg-[#4A31C4] text-white font-semibold shadow-2xs"
                          : "border border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {lv.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {personalizedLessons.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {personalizedLessons.map((lesson) => (
                  <Link
                    key={lesson.fullPath}
                    to="/mo-phong/$"
                    params={{ _splat: lesson.fullPath }}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-2xs transition-all hover:border-[#5B3FE0]/50 hover:shadow-sm"
                  >
                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] font-semibold uppercase text-[#5B3FE0] dark:text-[#A794FF]">
                        {lesson.grade} · {getKindLabel(lesson.kind)}
                      </span>
                      <p className="line-clamp-2 text-xs font-bold text-foreground group-hover:text-[#5B3FE0] dark:group-hover:text-[#A794FF]">
                        {lesson.name}
                      </p>
                    </div>
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <span className="truncate">{lesson.topic}</span>
                      <ArrowRight className="size-3 shrink-0" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Laboratory Experiments with Verified Real Lab Photographs */}
        <section
          id="mo-phong-tieu-bieu"
          className="border-b border-border bg-secondary/25 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#169E7B] dark:text-[#4CE0B3]">
                  Phòng thí nghiệm kỹ thuật số · Ảnh chụp thực tế từng thí nghiệm
                </span>
                <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
                  MÔ PHỎNG VẬT LÝ TIÊU BIỂU
                </h2>
                <p className="text-sm text-muted-foreground">
                  Đối chiếu hiện tượng thực tế trong phòng Lab với mô phỏng tương tác, hoặc tìm kiếm
                  nhanh trong toàn bộ {curriculum.total} bài học Lớp 10–11–12.
                </p>
              </div>

              {/* Quick Simulation Search */}
              <div className="relative w-full lg:max-w-md">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                  <input
                    type="search"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Tìm nhanh: chuyển động tròn đều, giao thoa, con lắc..."
                    className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-9 text-xs text-foreground placeholder:text-muted-foreground shadow-2xs outline-none transition-colors focus:border-[#5B3FE0]"
                    aria-label="Tìm nhanh bài mô phỏng trong 777+ bài học"
                  />
                  {quickQuery && (
                    <button
                      type="button"
                      onClick={() => setQuickQuery("")}
                      className="absolute right-2.5 rounded p-1 text-muted-foreground hover:text-foreground"
                      aria-label="Xóa từ khóa tìm kiếm"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {quickQuery.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                    {searchResults.length === 0 ? (
                      <div className="p-4 text-center text-xs text-muted-foreground">
                        Không tìm thấy bài học phù hợp với &ldquo;{quickQuery}&rdquo;.
                      </div>
                    ) : (
                      <div className="divide-y divide-border/70">
                        {searchResults.map((lesson) => (
                          <Link
                            key={lesson.fullPath}
                            to="/mo-phong/$"
                            params={{ _splat: lesson.fullPath }}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-foreground">
                                {lesson.name}
                              </p>
                              <p className="truncate text-[11px] text-muted-foreground">
                                {lesson.grade} · {lesson.topic} · {getKindLabel(lesson.kind)}
                              </p>
                            </div>
                            <ArrowRight className="size-3.5 shrink-0 text-[#5B3FE0] dark:text-[#A794FF]" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayedExperiments.map((exp) => {
                const IconComponent = exp.icon;
                return (
                  <div
                    key={exp.id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B3FE0]/55 hover:shadow-md"
                  >
                    <div className="p-2.5 pb-0">
                      <ExperimentPhoto photoId={exp.photoId} compact />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 pt-3.5">
                      <div>
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                            {exp.domain} · {exp.grade}
                          </span>
                          <div className="rounded-lg border border-border bg-secondary p-1.5 text-[#5B3FE0] dark:text-[#A794FF]">
                            <IconComponent className="size-3.5" />
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-foreground group-hover:text-[#5B3FE0] dark:group-hover:text-[#A794FF] transition-colors">
                          {exp.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                          {exp.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          THPT Tam Giang
                        </span>
                        <Link
                          to="/mo-phong/$"
                          params={{ _splat: exp.splat }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#169E7B] dark:text-[#4CE0B3] group-hover:translate-x-0.5 transition-transform hover:underline"
                        >
                          <span>Khám phá ngay</span>
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Real Physics Photography Archive Strip with Verified Credits */}
        <section className="border-b border-border bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                  Thư viện tư liệu ảnh thực nghiệm xác thực
                </span>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl text-foreground">
                  Quan sát hiện tượng thực tế từ phòng thí nghiệm vật lý
                </h2>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                Nguồn ảnh mở: Wikimedia Commons (CC0 / CC BY-SA / BSD)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredRealPhotos.map((photo) => (
                <ExperimentPhoto key={photo.id} photoId={photo.id} />
              ))}
            </div>
          </div>
        </section>

        {/* Curriculum Knowledge Domains */}
        <section className="border-b border-border bg-secondary/30 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <ShowcaseTopics />
          </div>
        </section>

        {/* 4-Step Scientific Learning Methodology */}
        <section
          id="phuong-phap"
          className="border-b border-border bg-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl space-y-2 text-center">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                Phương pháp học Vật lý chuẩn 4 bước
              </span>
              <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
                HIỂU BẢN CHẤT – LÀM CHỦ TRI THỨC
              </h2>
              <p className="text-sm text-muted-foreground">
                Chuyển hóa từ học thuộc công thức thụ động sang tư duy thực nghiệm khoa học.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  num: "01",
                  title: "Bước 1 – Quan sát",
                  desc: "Chứng kiến hiện tượng vật lý qua ảnh thí nghiệm thực tế và mô phỏng trực quan thay vì hình dung trừu tượng.",
                  badge: "Kích thích tò mò khoa học",
                },
                {
                  num: "02",
                  title: "Bước 2 – Đặt câu hỏi",
                  desc: "Tự đặt câu hỏi về nguyên nhân, mối liên hệ giữa bán kính, vận tốc, lực, bước sóng và cấu trúc hiện tượng.",
                  badge: "Đặt giả thuyết ban đầu",
                },
                {
                  num: "03",
                  title: "Bước 3 – Dự đoán & Kiểm chứng",
                  desc: "Đưa ra dự đoán trước khi xem đáp án, sau đó kéo thanh trượt thông số để kiểm chứng trực tiếp.",
                  badge: "Khám phá quy luật định lượng",
                },
                {
                  num: "04",
                  title: "Bước 4 – Phân tích & Vận dụng",
                  desc: "Rút ra công thức bản chất, kiểm tra thứ nguyên SI và giải quyết bài toán thực tiễn & nâng cao.",
                  badge: "Làm chủ kiến thức THPT",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="relative space-y-3.5 rounded-2xl border border-border bg-card p-6 shadow-xs"
                >
                  <div className="inline-flex size-10 items-center justify-center rounded-xl border border-[#5B3FE0]/25 bg-[#5B3FE0]/10 font-mono text-sm font-bold text-[#5B3FE0] dark:text-[#A794FF]">
                    {step.num}
                  </div>
                  <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
                  <div className="flex items-center gap-2 pt-2 text-[11px] font-medium text-[#169E7B] dark:text-[#4CE0B3]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>{step.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Materials / Google Drive Promo Section */}
        <section className="bg-secondary/35 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-md">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                <div className="space-y-4 md:col-span-8">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                    <BookOpen className="size-3.5" />
                    <span>Kho học liệu Trường THPT Tam Giang</span>
                  </p>
                  <h3 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
                    Đọc để hiểu, không chỉ để chép.
                  </h3>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Mỗi tài liệu là một bản đồ dẫn đến một khám phá mới. Toàn bộ chuyên đề lý
                    thuyết, bài tập tự luyện và đề kiểm tra Lớp 10–11–12 được đồng bộ công khai qua
                    Google Drive.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      to="/tai-lieu"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#5B3FE0] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7055F0] transition-colors"
                    >
                      <BookOpen className="size-4" />
                      <span>Truy cập Kho tài liệu</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-secondary/50 p-5 md:col-span-4">
                  <div className="font-mono text-xs font-semibold text-foreground">
                    Mở tự do · Không cần đăng nhập
                  </div>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
                      <span>Công thức trọng tâm:</span>
                      <span className="font-mono font-medium tabular-nums text-foreground">
                        Lớp 10–11–12
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
                      <span>Đề thi thử & Kiểm tra:</span>
                      <span className="font-mono font-medium text-foreground">Có đáp án</span>
                    </div>
                    <div className="flex items-center justify-between pb-0.5">
                      <span>Quyền truy cập:</span>
                      <span className="font-mono font-medium text-[#169E7B] dark:text-[#4CE0B3]">
                        Công khai miễn phí
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

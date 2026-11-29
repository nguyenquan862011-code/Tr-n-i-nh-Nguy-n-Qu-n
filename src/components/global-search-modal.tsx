import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, X, ArrowRight, Compass, History, Calculator } from "lucide-react";
import { searchLessons } from "@/data/curriculum";
import { CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { FORMULA_DATABASE } from "@/data/formulas";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        lessons: [],
        experiments: CLASSIC_EXPERIMENTS.slice(0, 4),
        formulas: FORMULA_DATABASE.slice(0, 4),
      };
    }
    return {
      lessons: searchLessons(query).slice(0, 6),
      experiments: CLASSIC_EXPERIMENTS.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.scientist.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q),
      ).slice(0, 4),
      formulas: FORMULA_DATABASE.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.expression.toLowerCase().includes(q) ||
          f.domain.toLowerCase().includes(q),
      ).slice(0, 4),
    };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 p-4 pt-16 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn hệ thống"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border bg-secondary/40 px-4 py-3.5">
          <Search className="size-4 text-[#5B3FE0] dark:text-[#A794FF] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm trong 777 bài học, 30 thí nghiệm kinh điển, công thức..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Đóng tìm kiếm"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-4">
          {results.lessons.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#A794FF]">
                <Compass className="size-3.5" /> Bài học & Mô phỏng ({results.lessons.length})
              </div>
              {results.lessons.map((l) => (
                <Link
                  key={l.fullPath}
                  to="/mo-phong/$"
                  params={{ _splat: l.fullPath }}
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs transition-colors hover:border-[#5B3FE0] hover:bg-secondary/80"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{l.name}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {l.grade} · {l.topic}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {results.experiments.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#169E7B] dark:text-[#4CE0B3]">
                <History className="size-3.5" /> Thí nghiệm Kinh điển ({results.experiments.length})
              </div>
              {results.experiments.map((e) => (
                <Link
                  key={e.id}
                  to="/thi-nghiem-kinh-dien"
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs transition-colors hover:border-[#169E7B] hover:bg-secondary/80"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">
                      {e.code}: {e.title}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {e.scientist} · {e.year}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {results.formulas.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5B3FE0] dark:text-[#C6BCFF]">
                <Calculator className="size-3.5" /> Sổ tay Công thức ({results.formulas.length})
              </div>
              {results.formulas.map((f) => (
                <Link
                  key={f.id}
                  to="/cong-thuc"
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs transition-colors hover:border-[#5B3FE0] hover:bg-secondary/80"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{f.name}</div>
                    <div className="truncate font-mono text-[11px] text-[#169E7B] dark:text-[#4CE0B3]">
                      {f.expression} · {f.domain}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {query.trim().length > 0 &&
            results.lessons.length === 0 &&
            results.experiments.length === 0 &&
            results.formulas.length === 0 && (
              <div className="rounded-xl border border-border bg-secondary/30 p-6 text-center text-xs text-muted-foreground">
                Không tìm thấy kết quả phù hợp với &ldquo;{query}&rdquo;.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

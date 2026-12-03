import { useEffect, useMemo, useState } from "react";
import {
  Play,
  RotateCcw,
  Trash2,
  Plus,
  Gauge,
  Info,
  CheckCircle2,
  FlaskConical,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import {
  clampLabParam,
  computeLabIdeal,
  defaultLabParams,
  formatLabNumber,
  getLabRuntime,
  simulateReading,
} from "@/lib/thpt-lab-runtime";
import type { ThptLab } from "@/lib/thpt-labs";

interface LabWorkbenchProps {
  lab: ThptLab;
  /** Sai số dụng cụ dùng chung với máy tính sai số (controlled). */
  instrumentError: number;
  onInstrumentErrorChange: (value: number) => void;
  /** Các giá trị đo đã ghi (đơn vị của lab). */
  readings: number[];
  onAddReading: (value: number) => void;
  onClearReadings: () => void;
  onLoadSampleData: () => void;
  onApplyAllReadings: (values: number[]) => void;
}

export function LabWorkbench({
  lab,
  instrumentError,
  onInstrumentErrorChange,
  readings,
  onAddReading,
  onClearReadings,
  onLoadSampleData,
  onApplyAllReadings,
}: LabWorkbenchProps) {
  const runtime = useMemo(() => getLabRuntime(lab.id), [lab.id]);
  const [params, setParams] = useState<Record<string, number>>(() => defaultLabParams(lab.id));
  const [lastMeasured, setLastMeasured] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);

  // Đổi bài → nạp lại tham số mặc định của bài đó
  useEffect(() => {
    setParams(defaultLabParams(lab.id));
    setLastMeasured(null);
  }, [lab.id]);

  const ideal = useMemo(
    () => (runtime ? computeLabIdeal(lab.id, params) : null),
    [runtime, lab.id, params],
  );

  if (!runtime) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 text-xs text-muted-foreground shadow-sm">
        Bài này chưa có mô hình chạy tự động — hãy dùng máy tính sai số bên dưới với số liệu đo thực
        tế của bạn.
      </div>
    );
  }

  const handleRunOnce = () => {
    const result = simulateReading(lab.id, params, instrumentError);
    if (!result) return;
    setLastMeasured(result.measuredValue);
    onAddReading(Number(result.measuredValue.toFixed(4)));
    setFlash(true);
    window.setTimeout(() => setFlash(false), 550);
  };

  const handleRunTen = () => {
    const produced: number[] = [];
    for (let idx = 0; idx < 10; idx++) {
      const result = simulateReading(lab.id, params, instrumentError);
      if (result) produced.push(Number(result.measuredValue.toFixed(4)));
    }
    if (produced.length === 0) return;
    setLastMeasured(produced[produced.length - 1] ?? null);
    onApplyAllReadings(produced);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 550);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-2 border-b border-border pb-3 sm:flex-row sm:items-center">
        <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
          <FlaskConical className="size-3.5 text-[#5B3FE0] dark:text-[#A794FF]" />
          Máy chạy thí nghiệm
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
          <ClipboardList className="size-3" />
          Đã ghi {readings.length} số liệu
        </span>
      </div>

      {/* Parameters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {runtime.params.map((spec) => {
          const value = params[spec.key] ?? spec.defaultVal;
          const decimals = spec.step.toString().includes(".")
            ? spec.step.toString().split(".")[1]!.length
            : 0;
          return (
            <label key={spec.key} className="space-y-1.5 rounded-xl border border-border bg-secondary/25 p-3">
              <span className="flex items-center justify-between gap-2 text-xs font-medium text-foreground">
                <span className="truncate">{spec.label}</span>
                <span className="shrink-0 font-mono text-[11px] font-bold text-[#5B3FE0] tabular-nums dark:text-[#A794FF]">
                  {formatLabNumber(value, Math.max(decimals, 1))}
                  {spec.unit ? ` ${spec.unit}` : ""}
                </span>
              </span>
              <input
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={value}
                onChange={(e) =>
                  setParams((prev) => ({
                    ...prev,
                    [spec.key]: clampLabParam(spec, Number.parseFloat(e.target.value)),
                  }))
                }
                className="w-full cursor-pointer accent-[#5B3FE0] dark:accent-[#A794FF]"
                aria-label={spec.label}
              />
              <span className="flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>
                  {spec.min} {spec.unit}
                </span>
                <span>
                  {spec.max} {spec.unit}
                </span>
              </span>
            </label>
          );
        })}

        <label className="space-y-1.5 rounded-xl border border-[#169E7B]/30 bg-[#169E7B]/8 p-3">
          <span className="flex items-center justify-between gap-2 text-xs font-medium text-foreground">
            <span className="truncate">Sai số dụng cụ Δ_dc</span>
            <span className="shrink-0 font-mono text-[11px] font-bold text-[#117A5F] tabular-nums dark:text-[#4CE0B3]">
              {formatLabNumber(instrumentError, 3)} {lab.measurementUnit}
            </span>
          </span>
          <input
            type="number"
            min={0}
            step={0.001}
            value={instrumentError}
            onChange={(e) => {
              const v = Number.parseFloat(e.target.value);
              onInstrumentErrorChange(Number.isFinite(v) && v >= 0 ? v : 0);
            }}
            className="w-full rounded-lg border border-border bg-background px-2 py-1 font-mono text-xs text-foreground"
          />
          <span className="block text-[10px] text-muted-foreground">
            Nhiễu ngẫu nhiên của mỗi lần đo nằm trong ±Δ_dc.
          </span>
        </label>
      </div>

      {/* Live model output */}
      {ideal && (
        <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3.5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            <Gauge className="size-3.5" />
            Kết quả lý thuyết với tham số hiện tại
          </p>
          <div className="grid grid-cols-2 gap-2 tabular-nums sm:grid-cols-3">
            {ideal.metrics.map((metric) => (
              <div
                key={`${metric.label}-${metric.unit}`}
                className="rounded-lg border border-border bg-card px-2.5 py-2"
              >
                <div className="truncate text-[10px] text-muted-foreground">{metric.label}</div>
                <div className="font-mono text-sm font-bold text-foreground">
                  {formatLabNumber(metric.value, metric.digits ?? 3)}
                  {metric.unit ? (
                    <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                      {metric.unit}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          {ideal.note && (
            <p className="flex gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-3 shrink-0" />
              <span>{ideal.note}</span>
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleRunOnce}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#5B3FE0] px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-[#7055F0] ${
            flash ? "scale-95 ring-2 ring-[#5B3FE0]/40" : ""
          }`}
        >
          <Play className="size-3.5" />
          Đo 1 lần
        </button>
        <button
          type="button"
          onClick={handleRunTen}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#169E7B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#117A5F]"
        >
          <Sparkles className="size-3.5" />
          Đo 10 lần
        </button>
        <button
          type="button"
          onClick={() => setParams(defaultLabParams(lab.id))}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          Tham số mặc định
        </button>
        <button
          type="button"
          onClick={onLoadSampleData}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
        >
          <ClipboardList className="size-3.5" />
          Nạp số liệu mẫu
        </button>
        <button
          type="button"
          onClick={onClearReadings}
          disabled={readings.length === 0}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-40"
        >
          <Trash2 className="size-3.5" />
          Xóa số liệu
        </button>
      </div>

      {/* Reading log */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            <Plus className="size-3.5" />
            Sổ ghi số liệu — {lab.measurementName} ({lab.measurementUnit})
          </p>
          {lastMeasured !== null && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#169E7B]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#117A5F] tabular-nums dark:text-[#4CE0B3]">
              <CheckCircle2 className="size-3" />
              Lần {readings.length}: {formatLabNumber(lastMeasured, 3)}
            </span>
          )}
        </div>

        {readings.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-secondary/25 px-3 py-3 text-center text-xs text-muted-foreground">
            Chưa có số liệu. Bấm “Đo 1 lần” hoặc “Đo 10 lần” để ghi kết quả vào sổ.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {readings.map((value, idx) => (
              <span
                key={`${idx}-${value}`}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/50 px-2 py-1 font-mono text-[11px] text-foreground tabular-nums"
              >
                <span className="text-muted-foreground">{idx + 1}</span>
                <span className="font-bold">{formatLabNumber(value, 3)}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * TamGiangPhysics — THPT Lab Runtime
 * Bộ "máy chạy thí nghiệm" cho từng bài trong `thpt-labs.ts`:
 * mỗi bài có tham số điều chỉnh được, công thức vật lý và hàm sinh số liệu đo
 * để học sinh bấm "Đo" nhiều lần và đưa kết quả vào máy tính sai số.
 */

export interface LabParamSpec {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  /** Số chữ số thập phân khi hiển thị tham số. */
  digits?: number;
}

export interface LabMetric {
  label: string;
  value: number;
  unit: string;
  digits?: number;
}

export interface LabRunResult {
  /** Giá trị đo của đại lượng chính (theo `lab.measurementUnit`). */
  measuredValue: number;
  /** Các đại lượng trung gian giúp học sinh đối chiếu. */
  metrics: LabMetric[];
  /** Ghi chú công thức / điều kiện áp dụng. */
  note: string;
}

export interface LabRuntimeSpec {
  params: LabParamSpec[];
  compute: (params: Record<string, number>) => LabRunResult;
}

const G_EARTH = 9.8;
const R_GAS = 8.314;
const C_WATER = 4190; // J/(kg·K)

function num(params: Record<string, number>, key: string, fallback: number): number {
  const v = params[key];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export const LAB_RUNTIME: Record<string, LabRuntimeSpec> = {
  /* ============ LỚP 10 — Ném xiên ============ */
  "lab-10-nem-xien": {
    params: [
      { key: "v0", label: "Vận tốc ban đầu v₀", unit: "m/s", min: 5, max: 35, step: 1, defaultVal: 18 },
      { key: "alpha", label: "Góc ném α", unit: "°", min: 10, max: 85, step: 1, defaultVal: 45 },
      { key: "g", label: "Gia tốc trọng trường g", unit: "m/s²", min: 1.6, max: 15, step: 0.2, defaultVal: 9.8 },
      { key: "h0", label: "Độ cao ban đầu h₀", unit: "m", min: 0, max: 20, step: 1, defaultVal: 0 },
    ],
    compute(params) {
      const v0 = num(params, "v0", 18);
      const alphaRad = (num(params, "alpha", 45) * Math.PI) / 180;
      const g = num(params, "g", G_EARTH);
      const h0 = num(params, "h0", 0);

      const vx = v0 * Math.cos(alphaRad);
      const vy = v0 * Math.sin(alphaRad);
      const vyGround = Math.sqrt(vy * vy + 2 * g * h0);
      const flightTime = (vy + vyGround) / g;
      const range = vx * flightTime;
      const maxHeight = h0 + (vy * vy) / (2 * g);

      return {
        measuredValue: range,
        metrics: [
          { label: "Thời gian bay", value: flightTime, unit: "s" },
          { label: "Độ cao cực đại", value: maxHeight, unit: "m" },
          { label: "Vận tốc chạm đất", value: Math.hypot(vx, vyGround), unit: "m/s" },
          { label: "Tầm bay xa L", value: range, unit: "m" },
        ],
        note: "Khi h₀ = 0: L = v₀²·sin(2α)/g — tầm xa cực đại tại α = 45°.",
      };
    },
  },

  /* ============ LỚP 10 — Bảo toàn cơ năng ============ */
  "lab-10-bao-toan-co-nang": {
    params: [
      { key: "m", label: "Khối lượng vật m", unit: "kg", min: 0.1, max: 2, step: 0.1, defaultVal: 0.5 },
      { key: "v0", label: "Vận tốc ban đầu v₀", unit: "m/s", min: 2, max: 30, step: 1, defaultVal: 18 },
      { key: "h0", label: "Độ cao ban đầu h₀", unit: "m", min: 0, max: 20, step: 1, defaultVal: 0 },
      { key: "hCheck", label: "Độ cao khảo sát h", unit: "m", min: 1, max: 20, step: 1, defaultVal: 8 },
    ],
    compute(params) {
      const m = num(params, "m", 0.5);
      const v0 = num(params, "v0", 18);
      const h0 = num(params, "h0", 0);
      const hCheck = num(params, "hCheck", 8);

      // Tại điểm khảo sát trên quỹ đạo: bảo toàn cơ năng Wđ1 + mgh0 = Wđ2 + mgh
      const keStart = 0.5 * m * v0 * v0;
      const peStart = m * G_EARTH * h0;
      const total = keStart + peStart;

      // Tốc độ tại độ cao h (nếu vật lên tới được): v = √(v0² + 2g(h0 − h))
      const vAtH = Math.sqrt(Math.max(0, v0 * v0 + 2 * G_EARTH * (h0 - hCheck)));
      const keAtH = 0.5 * m * vAtH * vAtH;
      const peAtH = m * G_EARTH * hCheck;

      return {
        measuredValue: total,
        metrics: [
          { label: "Động năng đầu Wđ", value: keStart, unit: "J" },
          { label: "Thế năng đầu Wt", value: peStart, unit: "J" },
          { label: "Động năng tại h", value: keAtH, unit: "J" },
          { label: "Thế năng tại h", value: peAtH, unit: "J" },
          { label: "Cơ năng tại h", value: keAtH + peAtH, unit: "J" },
        ],
        note: "E = Wđ + Wt = ½mv² + mgh = const khi bỏ qua lực cản không khí.",
      };
    },
  },

  /* ============ LỚP 11 — Con lắc lò xo ============ */
  "lab-11-con-lac-lo-xo": {
    params: [
      { key: "m", label: "Khối lượng m", unit: "kg", min: 0.1, max: 2, step: 0.05, defaultVal: 0.4, digits: 2 },
      { key: "k", label: "Độ cứng lò xo k", unit: "N/m", min: 10, max: 200, step: 5, defaultVal: 100 },
      { key: "A", label: "Biên độ A", unit: "cm", min: 2, max: 20, step: 1, defaultVal: 10 },
    ],
    compute(params) {
      const m = num(params, "m", 0.4);
      const k = num(params, "k", 100);
      const aCm = num(params, "A", 10);

      const omega = Math.sqrt(k / m);
      const period = (2 * Math.PI) / omega;
      const amplitudeM = aCm / 100;

      return {
        measuredValue: period,
        metrics: [
          { label: "Tần số góc ω", value: omega, unit: "rad/s" },
          { label: "Tần số f", value: 1 / period, unit: "Hz" },
          { label: "Chu kỳ T", value: period, unit: "s" },
          { label: "Vận tốc cực đại", value: omega * amplitudeM, unit: "m/s" },
          { label: "Gia tốc cực đại", value: omega * omega * amplitudeM, unit: "m/s²" },
        ],
        note: "T = 2π·√(m/k) — chu kỳ không phụ thuộc biên độ A.",
      };
    },
  },

  /* ============ LỚP 11 — Giao thoa sóng nước ============ */
  "lab-11-giao-thoa-song": {
    params: [
      { key: "f", label: "Tần số nguồn f", unit: "Hz", min: 5, max: 40, step: 1, defaultVal: 20 },
      { key: "v", label: "Tốc độ truyền sóng v", unit: "cm/s", min: 10, max: 60, step: 1, defaultVal: 48 },
      { key: "d", label: "Khoảng cách hai nguồn d", unit: "cm", min: 5, max: 40, step: 1, defaultVal: 20 },
    ],
    compute(params) {
      const f = num(params, "f", 20);
      const v = num(params, "v", 48);
      const d = num(params, "d", 20);

      const lambda = v / f; // cm
      const fringeSpacing = lambda / 2; // cm — khoảng cách hai vân cực đại liên tiếp
      const maxCount = 2 * Math.floor(d / lambda) + 1;

      return {
        measuredValue: fringeSpacing,
        metrics: [
          { label: "Bước sóng λ", value: lambda, unit: "cm" },
          { label: "Khoảng vân i = λ/2", value: fringeSpacing, unit: "cm" },
          { label: "Số vân cực đại", value: maxCount, unit: "vân" },
          { label: "Tỉ số d/λ", value: d / lambda, unit: "" },
        ],
        note: "Hai nguồn kết hợp cùng pha: cực đại khi d₂ − d₁ = kλ, cực tiểu khi d₂ − d₁ = (k + ½)λ.",
      };
    },
  },

  /* ============ LỚP 12 — Khí lý tưởng ============ */
  "lab-12-khi-ly-tuong": {
    params: [
      { key: "n", label: "Số mol khí n", unit: "mol", min: 0.5, max: 3, step: 0.1, defaultVal: 1 },
      { key: "T", label: "Nhiệt độ tuyệt đối T", unit: "K", min: 200, max: 600, step: 10, defaultVal: 300 },
      { key: "V", label: "Thể tích V", unit: "L", min: 5, max: 50, step: 1, defaultVal: 25 },
    ],
    compute(params) {
      const n = num(params, "n", 1);
      const T = num(params, "T", 300);
      const vLit = num(params, "V", 25);
      const vM3 = vLit * 1e-3;

      const pPa = (n * R_GAS * T) / vM3;
      const rMeasured = (pPa * vM3) / (n * T);

      return {
        measuredValue: rMeasured,
        metrics: [
          { label: "Áp suất p", value: pPa / 1000, unit: "kPa" },
          { label: "Áp suất p", value: pPa / 101325, unit: "atm", digits: 3 },
          { label: "Thể tích V", value: vM3, unit: "m³", digits: 4 },
          { label: "p·V", value: pPa * vM3, unit: "J" },
        ],
        note: "p·V = n·R·T ⇒ R = p·V/(n·T). Giá trị chuẩn R = 8,314 J/(mol·K).",
      };
    },
  },

  /* ============ LỚP 11 — Định luật Ohm toàn mạch ============ */
  "lab-11-dinh-luat-ohm": {
    params: [
      { key: "E", label: "Suất điện động E", unit: "V", min: 3, max: 24, step: 0.5, defaultVal: 12 },
      { key: "r", label: "Điện trở trong r", unit: "Ω", min: 0.5, max: 10, step: 0.5, defaultVal: 1 },
      { key: "RN", label: "Điện trở ngoài R_N", unit: "Ω", min: 1, max: 30, step: 0.5, defaultVal: 4 },
    ],
    compute(params) {
      const E = num(params, "E", 12);
      const r = num(params, "r", 1);
      const rn = num(params, "RN", 4);

      const current = E / (rn + r);
      const uOut = current * rn;

      return {
        measuredValue: current,
        metrics: [
          { label: "Cường độ dòng I", value: current, unit: "A" },
          { label: "Hiệu điện thế U", value: uOut, unit: "V" },
          { label: "Công suất mạch ngoài", value: uOut * current, unit: "W" },
          { label: "Hiệu suất nguồn", value: (rn / (rn + r)) * 100, unit: "%" },
        ],
        note: "I = E/(R_N + r) — đồ thị I theo 1/(R_N + r) là đường thẳng qua gốc tọa độ.",
      };
    },
  },

  /* ============ LỚP 11 — Thấu kính mỏng ============ */
  "lab-11-thau-kinh-mong": {
    params: [
      { key: "fTrue", label: "Tiêu cự thật của kính |f|", unit: "cm", min: 10, max: 40, step: 1, defaultVal: 10 },
      { key: "d", label: "Khoảng cách vật d", unit: "cm", min: 8, max: 80, step: 1, defaultVal: 20 },
      { key: "h", label: "Chiều cao vật AB", unit: "cm", min: 2, max: 10, step: 0.5, defaultVal: 4 },
    ],
    compute(params) {
      const f = num(params, "fTrue", 10);
      const d = num(params, "d", 20);
      const h = num(params, "h", 4);

      if (Math.abs(d - f) < 1e-6) {
        return {
          measuredValue: f,
          metrics: [
            { label: "Vị trí ảnh d′", value: Number.POSITIVE_INFINITY, unit: "cm" },
            { label: "Độ phóng đại k", value: Number.POSITIVE_INFINITY, unit: "" },
          ],
          note: "Vật đặt tại tiêu điểm F: chùm tia ló song song, ảnh ở vô cực — không đo được d′.",
        };
      }

      const dPrime = (d * f) / (d - f);
      // Học sinh đo d và d′ rồi suy ra f theo công thức thấu kính
      const fMeasured = (d * dPrime) / (d + dPrime);
      const magnification = -dPrime / d;
      const hImage = Math.abs(magnification) * h;

      return {
        measuredValue: fMeasured,
        metrics: [
          { label: "Khoảng cách ảnh d′", value: dPrime, unit: "cm" },
          { label: "Độ phóng đại k", value: magnification, unit: "", digits: 2 },
          { label: "Chiều cao ảnh A′B′", value: hImage, unit: "cm", digits: 2 },
          {
            label: "Tính chất ảnh",
            value: dPrime > 0 ? 1 : 0,
            unit: dPrime > 0 ? "ảnh thật, ngược chiều" : "ảnh ảo, cùng chiều",
            digits: 0,
          },
        ],
        note: "1/f = 1/d + 1/d′ ⇒ f = d·d′/(d + d′).",
      };
    },
  },

  /* ============ LỚP 11 — Giao thoa Young ============ */
  "lab-11-giao-thoa-young": {
    params: [
      { key: "i", label: "Khoảng vân đo được i", unit: "mm", min: 0.2, max: 3, step: 0.05, defaultVal: 1, digits: 2 },
      { key: "a", label: "Khoảng cách hai khe a", unit: "mm", min: 0.5, max: 2, step: 0.05, defaultVal: 1.2, digits: 2 },
      { key: "D", label: "Khoảng cách tới màn D", unit: "m", min: 0.5, max: 3, step: 0.1, defaultVal: 2, digits: 1 },
    ],
    compute(params) {
      const iMm = num(params, "i", 1);
      const aMm = num(params, "a", 1.2);
      const Dm = num(params, "D", 2);

      const lambdaUm = (iMm * aMm) / Dm;

      return {
        measuredValue: lambdaUm,
        metrics: [
          { label: "Bước sóng λ", value: lambdaUm, unit: "μm", digits: 3 },
          { label: "Bước sóng λ", value: lambdaUm * 1000, unit: "nm", digits: 0 },
          { label: "Khoảng vân i", value: iMm, unit: "mm", digits: 2 },
          { label: "Hiệu quang trình", value: lambdaUm / 1000, unit: "μm", digits: 4 },
        ],
        note: "i = λ·D/a ⇒ λ = i·a/D (với i, a cùng đơn vị mm và D tính bằng m → λ theo μm).",
      };
    },
  },

  /* ============ LỚP 12 — Nhiệt dung riêng của nước ============ */
  "lab-12-nhiet-dung-rieng": {
    params: [
      { key: "P", label: "Công suất đun P", unit: "W", min: 50, max: 500, step: 10, defaultVal: 200 },
      { key: "m", label: "Khối lượng nước m", unit: "kg", min: 0.2, max: 1, step: 0.05, defaultVal: 0.5, digits: 2 },
      { key: "t", label: "Thời gian đun t", unit: "s", min: 60, max: 600, step: 30, defaultVal: 300 },
    ],
    compute(params) {
      const P = num(params, "P", 200);
      const m = num(params, "m", 0.5);
      const t = num(params, "t", 300);

      const heat = P * t; // J
      const deltaT = heat / (m * C_WATER); // K
      // Học sinh đọc ΔT rồi tính c = P·t/(m·ΔT)
      const cMeasured = heat / (m * deltaT);

      return {
        measuredValue: cMeasured,
        metrics: [
          { label: "Nhiệt lượng Q = P·t", value: heat, unit: "J" },
          { label: "Độ tăng nhiệt độ ΔT", value: deltaT, unit: "K", digits: 2 },
          { label: "Nhiệt dung riêng c", value: cMeasured, unit: "J/(kg·K)", digits: 0 },
          { label: "Nhiệt lượng riêng", value: heat / m, unit: "J/kg", digits: 0 },
        ],
        note: "Q = P·t = m·c·ΔT ⇒ c = P·t/(m·ΔT). Nước: c ≈ 4180–4200 J/(kg·K).",
      };
    },
  },
};

/** Lấy cấu hình chạy thí nghiệm theo mã bài. */
export function getLabRuntime(labId: string): LabRuntimeSpec | null {
  return LAB_RUNTIME[labId] ?? null;
}

/** Bộ tham số mặc định của một bài (nếu bài chưa có runtime thì trả về {}). */
export function defaultLabParams(labId: string): Record<string, number> {
  const spec = LAB_RUNTIME[labId];
  if (!spec) return {};
  const out: Record<string, number> = {};
  for (const p of spec.params) out[p.key] = p.defaultVal;
  return out;
}

/** Kẹp giá trị tham số vào đúng khoảng và bước nhảy khai báo. */
export function clampLabParam(spec: LabParamSpec, value: number): number {
  if (!Number.isFinite(value)) return spec.defaultVal;
  const clamped = Math.min(spec.max, Math.max(spec.min, value));
  const decimals = spec.step.toString().includes(".")
    ? spec.step.toString().split(".")[1]!.length
    : 0;
  return Number(clamped.toFixed(Math.max(decimals, 3)));
}

/**
 * Mô phỏng một lần đo: chạy mô hình vật lý với tham số hiện tại rồi cộng
 * nhiễu ngẫu nhiên có biên độ bằng sai số dụng cụ Δ_dc.
 */
export function simulateReading(
  labId: string,
  params: Record<string, number>,
  instrumentError: number,
): LabRunResult | null {
  const spec = LAB_RUNTIME[labId];
  if (!spec) return null;

  const base = spec.compute(params);
  const span = Number.isFinite(instrumentError) ? Math.abs(instrumentError) : 0;
  const noise = span > 0 ? (Math.random() * 2 - 1) * span : 0;

  return {
    measuredValue: base.measuredValue + noise,
    metrics: base.metrics,
    note: base.note,
  };
}

/** Chạy mô hình vật lý "lý tưởng" (không nhiễu) — dùng để hiển thị trực tiếp. */
export function computeLabIdeal(
  labId: string,
  params: Record<string, number>,
): LabRunResult | null {
  const spec = LAB_RUNTIME[labId];
  return spec ? spec.compute(params) : null;
}

/** Định dạng số gọn cho nhãn số liệu. */
export function formatLabNumber(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "∞";
  return value.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

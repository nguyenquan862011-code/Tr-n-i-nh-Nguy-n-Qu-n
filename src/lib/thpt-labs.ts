/**
 * TamGiangPhysics — THPT Physics Lab Experiment Catalog
 * Danh mục thí nghiệm Vật lý cấp THPT theo chương trình Giáo dục phổ thông,
 * liên kết với các domain mô phỏng tương tác trong `physics-simulations.ts`.
 */

import type { SimulationDomainId } from "./physics-simulations";

export type ThptGrade = "Lớp 10" | "Lớp 11" | "Lớp 12";

export interface ThptLabStep {
  title: string;
  detail: string;
}

export interface ThptLab {
  id: string;
  title: string;
  grade: ThptGrade;
  domain: SimulationDomainId;
  topic: string;
  objectives: string[];
  equipment: string[];
  procedure: ThptLabStep[];
  expectedResult: string;
  relatedFormula: string;
  /** Đại lượng học sinh đo trực tiếp trong bài thực hành. */
  measurementName: string;
  measurementUnit: string;
  /** Sai số dụng cụ Δ_dc gợi ý cho phép đo. */
  defaultInstrumentError: number;
  /** Chuỗi số liệu minh họa (không thay thế số liệu học sinh tự đo). */
  sampleReadings: number[];
  relatedLessonPath?: string;
  estimatedMinutes: number;
}

export const THPT_LABS: ThptLab[] = [
  {
    id: "lab-10-nem-xien",
    title: "Khảo sát chuyển động ném xiên và tầm bay xa",
    grade: "Lớp 10",
    domain: "co-hoc",
    topic: "Động học — Chuyển động ném xiên",
    objectives: [
      "Xác định quỹ đạo của vật ném xiên dưới tác dụng của trọng lực.",
      "Khảo sát sự phụ thuộc của tầm bay xa vào vận tốc ban đầu và góc ném.",
      "Kiểm chứng công thức tầm bay xa L = v₀²·sin(2α) / g.",
    ],
    equipment: [
      "Mô phỏng ném xiên (domain Cơ học)",
      "Thước đo độ dài / lưới tọa độ",
      "Đồng hồ bấm giây",
    ],
    procedure: [
      {
        title: "Thiết lập điều kiện ban đầu",
        detail:
          "Chọn vận tốc ban đầu v₀ = 18 m/s, góc ném α = 45°, độ cao h₀ = 0 và gia tốc trọng trường g = 9,8 m/s². Tắt lực cản (k = 0).",
      },
      {
        title: "Dự đoán kết quả",
        detail:
          "Tính tầm bay xa theo công thức lý thuyết L = v₀²·sin(2α)/g và ghi lại dự đoán trước khi chạy mô phỏng.",
      },
      {
        title: "Chạy mô phỏng và đo",
        detail:
          "Chạy mô phỏng, đọc giá trị tầm bay xa thực tế trên quỹ đạo và so sánh với dự đoán.",
      },
      {
        title: "Thay đổi góc ném",
        detail:
          "Lặp lại thí nghiệm với α = 30° và α = 60°, nhận xét tầm bay xa có bằng nhau hay không và giải thích.",
      },
    ],
    expectedResult:
      "Tầm bay xa lớn nhất khi góc ném α = 45°. Hai góc đối xứng quanh 45° (ví dụ 30° và 60°) cho tầm bay xa bằng nhau khi không có lực cản.",
    relatedFormula: "L = v₀²·sin(2α) / g",
    relatedLessonPath:
      "lop-10/co-hoc-phan-1/chu-de-2-mo-ta-chuyen-dong/bai-6-chuyen-dong-nem/1-ly-thuyet-chuyen-dong-nem",
    measurementName: "Tầm bay xa L",
    measurementUnit: "m",
    defaultInstrumentError: 0.05,
    sampleReadings: [33.1, 32.9, 33.2, 33.0, 33.1],
    estimatedMinutes: 20,
  },
  {
    id: "lab-10-bao-toan-co-nang",
    title: "Kiểm chứng định luật bảo toàn cơ năng",
    grade: "Lớp 10",
    domain: "co-hoc",
    topic: "Năng lượng — Bảo toàn cơ năng",
    objectives: [
      "Theo dõi sự biến đổi giữa động năng Wđ và thế năng Wt trong chuyển động ném xiên.",
      "Kiểm chứng cơ năng E = Wđ + Wt được bảo toàn khi bỏ qua lực cản.",
      "Phân tích sai số khi bật lực cản không khí.",
    ],
    equipment: ["Mô phỏng ném xiên (domain Cơ học)", "Bảng ghi số liệu Wđ, Wt, E"],
    procedure: [
      {
        title: "Chạy mô phỏng không lực cản",
        detail: "Đặt k = 0, chạy mô phỏng và ghi lại Wđ, Wt, E tại các thời điểm khác nhau.",
      },
      {
        title: "So sánh cơ năng",
        detail: "Nhận xét tổng cơ năng E có thay đổi theo thời gian hay không.",
      },
      {
        title: "Bật lực cản và phân tích",
        detail: "Tăng hệ số cản k và quan sát sự hao phí cơ năng, giải thích nguyên nhân.",
      },
    ],
    expectedResult:
      "Khi k = 0, cơ năng E không đổi theo thời gian (bảo toàn). Khi có lực cản, cơ năng giảm dần do công của lực cản âm.",
    relatedFormula: "E = Wđ + Wt = ½·m·v² + m·g·h = const",
    measurementName: "Cơ năng toàn phần E",
    measurementUnit: "J",
    defaultInstrumentError: 0.5,
    sampleReadings: [81.2, 80.8, 81.5, 80.9, 81.1],
    estimatedMinutes: 15,
  },
  {
    id: "lab-11-con-lac-lo-xo",
    title: "Đo chu kỳ dao động của con lắc lò xo",
    grade: "Lớp 11",
    domain: "dao-dong-song",
    topic: "Dao động điều hòa — Con lắc lò xo",
    objectives: [
      "Đo chu kỳ dao động T của con lắc lò xo với các khối lượng khác nhau.",
      "Kiểm chứng công thức T = 2π·√(m/k).",
      "Khảo sát ảnh hưởng của biên độ A đến chu kỳ.",
    ],
    equipment: [
      "Mô phỏng con lắc lò xo (domain Dao động & Sóng)",
      "Bộ quả nặng có khối lượng xác định",
      "Đồng hồ bấm giây",
    ],
    procedure: [
      {
        title: "Thiết lập con lắc lò xo",
        detail: "Chọn khối lượng m = 0,4 kg, độ cứng k = 100 N/m, biên độ A = 10 cm, tắt cản (γ = 0).",
      },
      {
        title: "Đo chu kỳ",
        detail: "Chạy mô phỏng, đếm thời gian của 10 dao động và tính chu kỳ trung bình.",
      },
      {
        title: "Thay đổi khối lượng",
        detail: "Lặp lại với m = 0,8 kg và m = 1,6 kg, ghi lại chu kỳ và kiểm chứng tỉ lệ T ∝ √m.",
      },
      {
        title: "Thay đổi biên độ",
        detail: "Giữ m, k không đổi, tăng biên độ A và nhận xét chu kỳ có thay đổi không.",
      },
    ],
    expectedResult:
      "Chu kỳ T tỉ lệ thuận với √m và không phụ thuộc vào biên độ A (với dao động nhỏ).",
    relatedFormula: "T = 2π·√(m / k)",
    measurementName: "Chu kỳ dao động T",
    measurementUnit: "s",
    defaultInstrumentError: 0.001,
    sampleReadings: [0.398, 0.402, 0.396, 0.4, 0.404],
    estimatedMinutes: 25,
  },
  {
    id: "lab-11-giao-thoa-song",
    title: "Quan sát hiện tượng giao thoa sóng nước",
    grade: "Lớp 11",
    domain: "dao-dong-song",
    topic: "Sóng cơ học — Giao thoa sóng",
    objectives: [
      "Quan sát hình ảnh giao thoa của hai nguồn sóng kết hợp.",
      "Nhận biết các đường cực đại và cực tiểu giao thoa.",
      "Liên hệ khoảng cách giữa hai nguồn với hình dạng vân giao thoa.",
    ],
    equipment: ["Mô phỏng giao thoa sóng (domain Dao động & Sóng)", "Thước đo khoảng cách nguồn"],
    procedure: [
      {
        title: "Thiết lập hai nguồn kết hợp",
        detail: "Chọn tần số và biên độ bằng nhau cho hai nguồn, khoảng cách nguồn vừa phải.",
      },
      {
        title: "Quan sát vân giao thoa",
        detail: "Ghi lại hình dạng các đường cực đại (vân sáng) và cực tiểu (vân tối).",
      },
      {
        title: "Thay đổi khoảng cách nguồn",
        detail: "Tăng khoảng cách hai nguồn và nhận xét mật độ vân giao thoa thay đổi thế nào.",
      },
    ],
    expectedResult:
      "Xuất hiện các đường hypebol cực đại và cực tiểu xen kẽ. Tăng khoảng cách nguồn làm vân giao thoa thưa hơn.",
    relatedFormula: "Δ = d₂ − d₁ = (k + ½)·λ (cực tiểu) ; Δ = k·λ (cực đại)",
    relatedLessonPath:
      "lop-11/song/chu-de-3-giao-thoa-song/bai-1-giao-thoa-song-co/1-ly-thuyet-giao-thoa-song-co",
    measurementName: "Khoảng vân giao thoa i",
    measurementUnit: "cm",
    defaultInstrumentError: 0.01,
    sampleReadings: [1.2, 1.18, 1.22, 1.19, 1.21],
    estimatedMinutes: 20,
  },
  {
    id: "lab-12-khi-ly-tuong",
    title: "Kiểm chứng phương trình trạng thái khí lý tưởng",
    grade: "Lớp 12",
    domain: "nhiet-hoc",
    topic: "Chất khí — Khí lý tưởng",
    objectives: [
      "Khảo sát mối quan hệ giữa áp suất p, thể tích V và nhiệt độ T.",
      "Kiểm chứng phương trình p·V = n·R·T.",
      "Xác định hằng số khí lý tưởng R từ số liệu thực nghiệm.",
    ],
    equipment: [
      "Mô phỏng khí lý tưởng (domain Nhiệt học)",
      "Nhiệt kế, áp kế, thước đo thể tích",
    ],
    procedure: [
      {
        title: "Thiết lập trạng thái ban đầu",
        detail: "Chọn n = 1 mol, T = 300 K, V = 0,025 m³ và đọc áp suất p.",
      },
      {
        title: "Thay đổi nhiệt độ",
        detail: "Tăng T lên 350 K, 400 K (giữ V không đổi) và ghi lại p, kiểm chứng p ∝ T.",
      },
      {
        title: "Thay đổi thể tích",
        detail: "Giữ T không đổi, thay đổi V và kiểm chứng p·V = const (định luật Boyle–Mariotte).",
      },
      {
        title: "Tính hằng số R",
        detail: "Từ một trạng thái (p, V, n, T) tính R = p·V/(n·T) và so sánh với 8,314 J/(mol·K).",
      },
    ],
    expectedResult:
      "Tích p·V tỉ lệ thuận với T. Hằng số R tính được xấp xỉ 8,314 J/(mol·K).",
    relatedFormula: "p·V = n·R·T",
    measurementName: "Hằng số khí R",
    measurementUnit: "J/(mol·K)",
    defaultInstrumentError: 0.01,
    sampleReadings: [8.31, 8.32, 8.3, 8.33, 8.31],
    relatedLessonPath:
      "lop-12/chat-khi/chu-de-1-chat-khi/bai-1-thuyet-dong-hoc-phan-tu-khi-ly-tuong/1-ly-thuyet-thuyet-dong-hoc-phan-tu-khi-ly-tuong",
    estimatedMinutes: 25,
  },
  {
    id: "lab-11-dinh-luat-ohm",
    title: "Khảo sát định luật Ohm cho toàn mạch",
    grade: "Lớp 11",
    domain: "dien-tu",
    topic: "Dòng điện không đổi — Định luật Ohm",
    objectives: [
      "Đo cường độ dòng điện I trong mạch kín với các giá trị điện trở khác nhau.",
      "Kiểm chứng công thức I = E / (R_N + r).",
      "Xác định suất điện động E và điện trở trong r của nguồn.",
    ],
    equipment: [
      "Mô phỏng mạch điện (domain Điện học)",
      "Nguồn điện, điện trở, ampe kế, vôn kế",
    ],
    procedure: [
      {
        title: "Lắp mạch và đo lần 1",
        detail: "Chọn E = 12 V, r = 1 Ω, R_N = 4 Ω, đọc cường độ dòng I.",
      },
      {
        title: "Thay đổi điện trở ngoài",
        detail: "Lần lượt chọn R_N = 2 Ω, 6 Ω, 10 Ω và ghi lại I tương ứng.",
      },
      {
        title: "Vẽ đồ thị I — 1/(R_N + r)",
        detail: "Kiểm chứng đường thẳng đi qua gốc tọa độ, xác định E từ hệ số góc.",
      },
    ],
    expectedResult:
      "Cường độ dòng I tỉ lệ nghịch với điện trở toàn phần (R_N + r). Đồ thị I theo 1/(R_N + r) là đường thẳng qua gốc tọa độ.",
    relatedFormula: "I = E / (R_N + r)",
    measurementName: "Cường độ dòng điện I",
    measurementUnit: "A",
    defaultInstrumentError: 0.01,
    sampleReadings: [2.4, 2.38, 2.41, 2.39, 2.4],
    estimatedMinutes: 20,
  },
  {
    id: "lab-11-thau-kinh-mong",
    title: "Khảo sát sự tạo ảnh của thấu kính mỏng",
    grade: "Lớp 11",
    domain: "quang-hoc",
    topic: "Quang học — Thấu kính mỏng",
    objectives: [
      "Dựng ảnh của vật thật qua thấu kính hội tụ và phân kỳ.",
      "Đo khoảng cách vật d, khoảng cách ảnh d' và tiêu cự f.",
      "Kiểm chứng công thức thấu kính 1/f = 1/d + 1/d'.",
    ],
    equipment: [
      "Mô phỏng thấu kính mỏng (domain Quang học)",
      "Thấu kính hội tụ, vật sáng, màn hứng ảnh, thước",
    ],
    procedure: [
      {
        title: "Đặt vật ngoài tiêu cự",
        detail: "Chọn tiêu cự f = 10 cm, đặt vật ở d = 20 cm, quan sát ảnh tạo thành.",
      },
      {
        title: "Đo khoảng cách ảnh",
        detail: "Đọc d' trên mô phỏng và kiểm chứng 1/f = 1/d + 1/d'.",
      },
      {
        title: "Thay đổi vị trí vật",
        detail: "Đưa vật lại gần thấu kính (d = 5 cm, trong tiêu cự) và nhận xét tính chất ảnh.",
      },
      {
        title: "Đổi thấu kính phân kỳ",
        detail: "Quan sát ảnh của thấu kính phân kỳ và nhận xét ảnh luôn là ảnh ảo, cùng chiều, nhỏ hơn vật.",
      },
    ],
    expectedResult:
      "Ảnh thật ngược chiều khi d > f; ảnh ảo cùng chiều khi d < f (thấu kính hội tụ). Thấu kính phân kỳ luôn cho ảnh ảo nhỏ hơn vật.",
    relatedFormula: "1/f = 1/d + 1/d' ; k = d'/d",
    measurementName: "Tiêu cự thấu kính f",
    measurementUnit: "cm",
    defaultInstrumentError: 0.1,
    sampleReadings: [10.0, 9.9, 10.1, 10.0, 9.8],
    estimatedMinutes: 25,
  },
  {
    id: "lab-11-giao-thoa-young",
    title: "Đo bước sóng ánh sáng bằng thí nghiệm Young",
    grade: "Lớp 11",
    domain: "quang-hoc",
    topic: "Quang học — Giao thoa ánh sáng",
    objectives: [
      "Quan sát hệ vân giao thoa của hai khe Young.",
      "Đo khoảng vân i và các đại lượng λ, D, a.",
      "Tính bước sóng ánh sáng theo công thức i = λ·D/a.",
    ],
    equipment: [
      "Mô phỏng giao thoa khe Young (domain Quang học)",
      "Hai khe hẹp, màn quan sát, kính lúp đo vân",
    ],
    procedure: [
      {
        title: "Thiết lập thí nghiệm",
        detail: "Chọn λ = 0,6 μm, D = 2 m, a = 1,2 mm và quan sát hệ vân trên màn.",
      },
      {
        title: "Đo khoảng vân",
        detail: "Đo khoảng cách giữa hai vân sáng liên tiếp (khoảng vân i).",
      },
      {
        title: "Thay đổi khoảng cách khe",
        detail: "Tăng a và nhận xét khoảng vân thay đổi thế nào, kiểm chứng i ∝ 1/a.",
      },
      {
        title: "Tính bước sóng",
        detail: "Từ i, D, a tính λ = i·a/D và so sánh với giá trị đã chọn.",
      },
    ],
    expectedResult:
      "Khoảng vân i tỉ lệ thuận với D và tỉ lệ nghịch với a. Bước sóng tính được khớp với giá trị nguồn phát.",
    relatedFormula: "i = λ·D / a",
    measurementName: "Bước sóng ánh sáng λ",
    measurementUnit: "μm",
    defaultInstrumentError: 0.001,
    sampleReadings: [0.6, 0.604, 0.597, 0.601, 0.598],
    relatedLessonPath:
      "lop-11/song/chu-de-3-giao-thoa-song/bai-2-giao-thoa-anh-sang/1-ly-thuyet-giao-thoa-anh-sang",
    estimatedMinutes: 25,
  },
  {
    id: "lab-12-nhiet-dung-rieng",
    title: "Đo nhiệt dung riêng của nước bằng nhiệt lượng kế điện",
    grade: "Lớp 12",
    domain: "nhiet-hoc",
    topic: "Vật lý nhiệt — Nhiệt dung riêng",
    objectives: [
      "Thực hành đo nhiệt dung riêng c của nước theo chương trình GDPT 2018.",
      "Ghi nhận sự tăng nhiệt độ ΔT theo năng lượng điện cung cấp Q = P·t.",
      "Tính sai số tuyệt đối và sai số tỉ đối của phép đo gián tiếp.",
    ],
    equipment: [
      "Nhiệt lượng kế có dây điện trở đun nóng",
      "Oát kế / nguồn điện một chiều, đồng hồ bấm giây",
      "Nhiệt kế điện tử và cân điện tử",
    ],
    procedure: [
      {
        title: "Cân khối lượng nước",
        detail: "Đổ lượng nước xác định (ví dụ m = 0,15 kg) vào bình nhiệt lượng kế và ghi nhiệt độ ban đầu T₀.",
      },
      {
        title: "Cấp điện đun nóng",
        detail: "Bật nguồn công suất P không đổi, khuấy đều và ghi nhiệt độ T sau mỗi khoảng thời gian 60 s.",
      },
      {
        title: "Xử lý số liệu",
        detail: "Tính c = P·Δt / (m·ΔT) cho các lần đo, xác định giá trị trung bình và sai số phép đo.",
      },
    ],
    expectedResult:
      "Nhiệt độ nước tăng gần tuyến tính theo thời gian đun. Giá trị c đo được xấp xỉ 4180–4200 J/(kg·K).",
    relatedFormula: "Q = m·c·ΔT = P·t  ⇒  c = P·t / (m·ΔT)",
    relatedLessonPath:
      "lop-12/nhiet-hoc/chu-de-1-nhiet-hoc/bai-4-nhiet-luong/1-ly-thuyet-nhiet-luong",
    measurementName: "Nhiệt dung riêng của nước c",
    measurementUnit: "J/(kg·K)",
    defaultInstrumentError: 10,
    sampleReadings: [4190, 4205, 4180, 4210, 4195],
    estimatedMinutes: 30,
  },
];

export interface LabMeasurementStats {
  count: number;
  mean: number;
  meanAbsoluteError: number;
  instrumentError: number;
  totalAbsoluteError: number;
  relativeErrorPercent: number;
}

/**
 * Tính giá trị trung bình và sai số phép đo theo chuẩn thực hành Vật lý THPT:
 * - Giá trị trung bình: Ā = (A₁ + ... + Aₙ) / n
 * - Sai số ngẫu nhiên trung bình: ΔĀ = (|Ā - A₁| + ... + |Ā - Aₙ|) / n
 * - Sai số tuyệt đối: ΔA = ΔĀ + Δ_dc
 * - Sai số tỉ đối (%): δA = (ΔA / |Ā|) · 100%
 */
export function computeLabMeasurementStats(
  samples: readonly number[],
  instrumentError = 0,
): LabMeasurementStats | null {
  if (samples.length === 0) return null;
  const safeInstErr = Math.max(0, instrumentError);
  const count = samples.length;
  const mean = samples.reduce((sum, val) => sum + val, 0) / count;
  const meanAbsoluteError =
    count > 1
      ? samples.reduce((sum, val) => sum + Math.abs(mean - val), 0) / count
      : 0;
  const totalAbsoluteError = meanAbsoluteError + safeInstErr;
  const relativeErrorPercent =
    Math.abs(mean) > 1e-12 ? (totalAbsoluteError / Math.abs(mean)) * 100 : 0;

  return {
    count,
    mean,
    meanAbsoluteError,
    instrumentError: safeInstErr,
    totalAbsoluteError,
    relativeErrorPercent,
  };
}

/** Lấy danh sách thí nghiệm theo khối lớp. */
export function getLabsByGrade(grade: ThptGrade): ThptLab[] {
  return THPT_LABS.filter((lab) => lab.grade === grade);
}

/** Lấy danh sách thí nghiệm theo domain mô phỏng. */
export function getLabsByDomain(domain: SimulationDomainId): ThptLab[] {
  return THPT_LABS.filter((lab) => lab.domain === domain);
}

/** Lấy một thí nghiệm theo mã định danh. */
export function getLabById(id: string): ThptLab | undefined {
  return THPT_LABS.find((lab) => lab.id === id);
}

/** Đếm số thí nghiệm theo từng khối lớp. */
export function countLabsByGrade(): Record<ThptGrade, number> {
  return {
    "Lớp 10": getLabsByGrade("Lớp 10").length,
    "Lớp 11": getLabsByGrade("Lớp 11").length,
    "Lớp 12": getLabsByGrade("Lớp 12").length,
  };
}

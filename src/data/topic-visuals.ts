import type { LessonMeta } from "@/data/curriculum";

export interface DomainCardVisual {
  id: string;
  label: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  accentHex: string;
  badgeClass: string;
  targetPath: string;
  gradeSlug: string;
  searchHint: string;
}

export interface TopicVisualMeta {
  imageSrc: string;
  imageAlt: string;
  domainLabel: string;
  accentHex: string;
  badgeClass: string;
  summaryHint: string;
}

export const HERO_LAB_BENCH_IMAGE = {
  src: "/images/lab/hero-optical-laser-bench.jpg",
  alt: "Bàn thí nghiệm quang học tia laser xanh qua lăng kính thủy tinh tạo dải quang phổ tại phòng thí nghiệm Vật lý",
};

export const LESSON_BANNER_IMAGE = {
  src: "/images/lab/lesson-mechanics-bench.jpg",
  alt: "Bộ con lắc Newton bằng thép không gỉ đặt trên bàn thực hành phòng thí nghiệm Vật lý",
};

export const SIDEBAR_LAB_CARD_IMAGE = {
  src: "/images/lab/lab-microscope-kit.jpg",
  alt: "Kính hiển vi quang học, thước kẹp cơ khí và bộ quả cân chuẩn trên bàn thí nghiệm Vật lý",
};

export const HOME_DOMAIN_CARDS: DomainCardVisual[] = [
  {
    id: "co-hoc",
    label: "Cơ học",
    subtitle: "Chuyển động, lực & bảo toàn",
    imageSrc: "/images/lab/lesson-mechanics-bench.jpg",
    imageAlt: "Thí nghiệm va chạm đàn hồi con lắc Newton trong phòng thí nghiệm Cơ học",
    accentHex: "#2563EB",
    badgeClass: "bg-blue-600 text-white",
    targetPath: "/mo-phong",
    gradeSlug: "lop-10",
    searchHint: "Chuyển động",
  },
  {
    id: "nhiet-hoc",
    label: "Nhiệt học",
    subtitle: "Chất khí & nhiệt động lực học",
    imageSrc: "/images/experiments/ce08-joule-apparatus.jpg",
    imageAlt: "Thiết bị thí nghiệm nhiệt lượng kế và chuyển hóa nhiệt năng trong phòng lab",
    accentHex: "#EA580C",
    badgeClass: "bg-orange-600 text-white",
    targetPath: "/mo-phong",
    gradeSlug: "lop-12",
    searchHint: "Nhiệt",
  },
  {
    id: "dien-hoc",
    label: "Điện học",
    subtitle: "Mạch điện, từ trường & cảm ứng",
    imageSrc: "/images/lab/lab-circuit-board.jpg",
    imageAlt: "Bảng mạch thí nghiệm điện học phân nhánh, đèn LED và que đo đồng hồ vạn năng",
    accentHex: "#16845A",
    badgeClass: "bg-emerald-600 text-white",
    targetPath: "/mo-phong",
    gradeSlug: "lop-12",
    searchHint: "Từ trường",
  },
  {
    id: "quang-hoc",
    label: "Quang học",
    subtitle: "Tán sắc, giao thoa & thấu kính",
    imageSrc: "/images/experiments/ce24-newton-prism.jpg",
    imageAlt: "Hiện tượng tán sắc ánh sáng qua lăng kính thủy tinh thực tế",
    accentHex: "#7C3AED",
    badgeClass: "bg-violet-600 text-white",
    targetPath: "/thi-nghiem-kinh-dien",
    gradeSlug: "lop-11",
    searchHint: "Quang",
  },
  {
    id: "song",
    label: "Sóng",
    subtitle: "Dao động, giao thoa & sóng dừng",
    imageSrc: "/images/experiments/ripple-tank-interference.jpg",
    imageAlt: "Giao thoa sóng nước hai nguồn kết hợp trong bể gợn sóng thực tế",
    accentHex: "#0284C7",
    badgeClass: "bg-sky-600 text-white",
    targetPath: "/mo-phong",
    gradeSlug: "lop-11",
    searchHint: "Sóng",
  },
  {
    id: "vat-ly-hien-dai",
    label: "Vật lý hiện đại",
    subtitle: "Quang lượng tử & hạt nhân",
    imageSrc: "/images/experiments/lorentz-electron-beam.jpg",
    imageAlt: "Chùm tia điện tử phát sáng trong buồng từ trường Helmholtz",
    accentHex: "#DB2777",
    badgeClass: "bg-pink-600 text-white",
    targetPath: "/thi-nghiem-kinh-dien",
    gradeSlug: "lop-12",
    searchHint: "Hiện đại",
  },
];

export function getTopicVisual(text: string): TopicVisualMeta {
  const hay = text.toLowerCase();

  if (hay.includes("giới thiệu") || hay.includes("sai số") || hay.includes("an toàn")) {
    return {
      imageSrc: "/images/experiments/pendulum-strobe.jpg",
      imageAlt: "Ảnh hoạt nghiệm đo chu kỳ con lắc đơn và thực hành sai số phép đo",
      domainLabel: "Nhập môn & Thực hành đo",
      accentHex: "#0284C7",
      badgeClass: "bg-sky-600/90 text-white",
      summaryHint: "Làm quen phương pháp thực nghiệm, an toàn phòng thí nghiệm và xử lý sai số.",
    };
  }

  if (
    hay.includes("mô tả chuyển động") ||
    hay.includes("ném") ||
    hay.includes("độ dịch chuyển") ||
    hay.includes("vận tốc")
  ) {
    return {
      imageSrc: "/images/experiments/co-hoc-projectile-strobe.jpg",
      imageAlt: "Ảnh chụp hoạt nghiệm quỹ đạo chuyển động và gia tốc trọng trường",
      domainLabel: "Động học",
      accentHex: "#2563EB",
      badgeClass: "bg-blue-600/90 text-white",
      summaryHint: "Quan sát độ dịch chuyển, vận tốc tức thời, gia tốc và quỹ đạo parabol.",
    };
  }

  if (hay.includes("lực") || hay.includes("newton") || hay.includes("cơ học")) {
    return {
      imageSrc: "/images/experiments/newton-airtrack.jpg",
      imageAlt: "Hệ đệm khí tuyến tính và cổng quang điện kiểm chứng Định luật Newton",
      domainLabel: "Động lực học",
      accentHex: "#1D4ED8",
      badgeClass: "bg-blue-700/90 text-white",
      summaryHint: "Tổng hợp phân tích lực, định luật Newton và cân bằng vật rắn.",
    };
  }

  if (hay.includes("giao thoa")) {
    return {
      imageSrc: "/images/experiments/ripple-tank-interference.jpg",
      imageAlt: "Bể sóng thực nghiệm quan sát vân cực đại và cực tiểu giao thoa",
      domainLabel: "Giao thoa sóng",
      accentHex: "#0284C7",
      badgeClass: "bg-sky-600/90 text-white",
      summaryHint: "Chồng chất hai nguồn sóng kết hợp và điều kiện cực đại, cực tiểu.",
    };
  }

  if (hay.includes("sóng dừng")) {
    return {
      imageSrc: "/images/experiments/standing-wave-string.jpg",
      imageAlt: "Bụng sóng và nút sóng dừng phát sáng trên dây dao động thực tế",
      domainLabel: "Sóng dừng",
      accentHex: "#0EA5E9",
      badgeClass: "bg-cyan-600/90 text-white",
      summaryHint: "Hình thành bụng sóng, nút sóng và tần số cộng hưởng trên dây.",
    };
  }

  if (hay.includes("sóng điện từ") || hay.includes("quang") || hay.includes("lăng kính")) {
    return {
      imageSrc: "/images/experiments/ce09-young-double-slit.jpg",
      imageAlt: "Hệ vân giao thoa ánh sáng qua khe hẹp thí nghiệm Young",
      domainLabel: "Quang & Sóng điện từ",
      accentHex: "#7C3AED",
      badgeClass: "bg-violet-600/90 text-white",
      summaryHint: "Lan truyền sóng điện từ, thang bước sóng và hiện tượng quang học.",
    };
  }

  if (hay.includes("sóng")) {
    return {
      imageSrc: "/images/experiments/ripple-tank-diffraction.jpg",
      imageAlt: "Mặt sóng truyền qua khe hẹp trong bể gợn sóng",
      domainLabel: "Sóng cơ & Dao động",
      accentHex: "#0284C7",
      badgeClass: "bg-sky-600/90 text-white",
      summaryHint: "Bước sóng, biên độ, chu kỳ và tốc độ truyền pha dao động.",
    };
  }

  if (hay.includes("chất khí") || hay.includes("đẳng") || hay.includes("áp suất")) {
    return {
      imageSrc: "/images/experiments/ideal-gas-syringe.jpg",
      imageAlt: "Xi-lanh thủy tinh chia độ khảo sát thể tích và áp suất khối khí",
      domainLabel: "Chất khí lý tưởng",
      accentHex: "#D97706",
      badgeClass: "bg-amber-600/90 text-white",
      summaryHint: "Mô hình động học phân tử và các đẳng quá trình trạng thái khí.",
    };
  }

  if (hay.includes("nhiệt")) {
    return {
      imageSrc: "/images/experiments/ce08-joule-apparatus.jpg",
      imageAlt: "Thiết bị nhiệt lượng kế Joule chuyển hóa cơ năng thành nội năng",
      domainLabel: "Vật lý nhiệt",
      accentHex: "#EA580C",
      badgeClass: "bg-orange-600/90 text-white",
      summaryHint: "Thang nhiệt độ, nội năng, nhiệt dung riêng và chuyển thể.",
    };
  }

  if (hay.includes("kinh điển") || hay.includes("lorentz") || hay.includes("proton")) {
    return {
      imageSrc: "/images/experiments/lorentz-electron-beam.jpg",
      imageAlt: "Chùm hạt mang điện chuyển động tròn trong từ trường đều",
      domainLabel: "Từ trường & Bài toán kinh điển",
      accentHex: "#16845A",
      badgeClass: "bg-emerald-600/90 text-white",
      summaryHint: "Lực từ Lorentz, cảm ứng điện từ và các bài toán kinh điển tổng hợp.",
    };
  }

  if (hay.includes("từ trường") || hay.includes("cảm ứng") || hay.includes("từ")) {
    return {
      imageSrc: "/images/experiments/ce19-faraday-coil.jpg",
      imageAlt: "Cuộn dây cảm ứng điện từ thực tế trong phòng thí nghiệm",
      domainLabel: "Từ trường & Cảm ứng",
      accentHex: "#16845A",
      badgeClass: "bg-emerald-600/90 text-white",
      summaryHint: "Đường sức từ, lực từ lên dây dẫn mang dòng và suất điện động cảm ứng.",
    };
  }

  if (hay.includes("điện")) {
    return {
      imageSrc: "/images/experiments/ce16-ohm-multimeter.jpg",
      imageAlt: "Đồng hồ vạn năng đo hiệu điện thế và cường độ dòng điện",
      domainLabel: "Điện học",
      accentHex: "#15803D",
      badgeClass: "bg-emerald-700/90 text-white",
      summaryHint: "Định luật Ohm, điện trường, tụ điện và mạch điện một chiều.",
    };
  }

  if (hay.includes("đề") || hay.includes("kiểm tra")) {
    return {
      imageSrc: "/images/experiments/ce30-geiger-counter.jpg",
      imageAlt: "Thiết bị đếm hạt và đo đạc định lượng chuẩn hóa phòng thí nghiệm",
      domainLabel: "Đề thi & Đánh giá",
      accentHex: "#1D4ED8",
      badgeClass: "bg-blue-600/90 text-white",
      summaryHint: "Hệ thống đề luyện tập định lượng có đáp án chi tiết theo cấu trúc THPT.",
    };
  }

  return {
    imageSrc: "/images/experiments/circular-motion-wheel.jpg",
    imageAlt: "Ảnh phơi sáng chuyển động tròn đều và vectơ vận tốc tiếp tuyến",
    domainLabel: "Vật lý phổ thông",
    accentHex: "#0284C7",
    badgeClass: "bg-sky-600/90 text-white",
    summaryHint: "Quan sát hiện tượng trực quan, điều chỉnh thông số và kiểm chứng quy luật.",
  };
}

export function getLessonVisual(lesson: LessonMeta): TopicVisualMeta {
  return getTopicVisual(`${lesson.grade} ${lesson.part} ${lesson.topic} ${lesson.name}`);
}

export function getLessonKindMeta(kind: LessonMeta["kind"]) {
  switch (kind) {
    case "theory":
      return {
        label: "Lý thuyết",
        badgeClass: "bg-[#5B3FE0]/12 text-[#4A31C4] dark:text-[#C4B8FF] border-[#5B3FE0]/25",
        dotClass: "bg-[#5B3FE0]",
      };
    case "example":
      return {
        label: "Ví dụ",
        badgeClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
        dotClass: "bg-amber-500",
      };
    case "exercise":
      return {
        label: "Bài tập",
        badgeClass: "bg-[#169E7B]/12 text-[#117A5F] dark:text-[#34D399] border-[#169E7B]/25",
        dotClass: "bg-[#169E7B]",
      };
    case "practice":
      return {
        label: "Luyện tập",
        badgeClass: "bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25",
        dotClass: "bg-violet-500",
      };
    default:
      return {
        label: "Bài học",
        badgeClass: "bg-muted text-muted-foreground border-border",
        dotClass: "bg-muted-foreground",
      };
  }
}

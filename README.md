# TAMGIANG PHYSICS — Phòng thí nghiệm Vật lý số

Website học tập Vật lý dành cho học sinh **Trường THPT Tam Giang**: mô phỏng trực quan, 30 thí nghiệm kinh điển, sổ tay công thức và học liệu THPT — mở tự do, không cần đăng nhập.

Dự án được thực hiện bởi **Trần Đình Nguyên Quân** và được trình bày tại **Hội thi Khoa học Kỹ thuật (KHKT)** với mục tiêu giúp việc học Vật lý trở nên trực quan, dễ hiểu hơn cho học sinh trong trường.

## Tính năng chính

- **777+ bài học & mô phỏng Vật lý** (Lớp 10 · 11 · 12), phân theo chuyên đề
- **30 thí nghiệm kinh điển** với sơ đồ trực quan
- **Sổ tay công thức & thứ nguyên**, bài VDC phân loại theo dạng bài
- **Mô phỏng tương tác**: chuyển động tròn đều, giao thoa sóng, tán sắc lăng kính, thí nghiệm kinh điển
- **Tiến độ học tập & thành tích cá nhân** (lưu trên máy, không cần tài khoản)
- Chế độ **sáng/tối**, thiết kế responsive (máy tính · điện thoại)

## Tech stack

TanStack Start (React 19) · Vite 8 · Tailwind CSS 4 · TypeScript · Vitest

## Chạy local

```sh
npm i                 # nếu npm báo lỗi peer deps: npm i --legacy-peer-deps
npm run dev           # dev server http://localhost:3000
npm test              # chạy test suite (Vitest)
npm run build         # build production
npm run preview       # preview bản build
```

## Tài liệu tham khảo & ghi nhận nguồn

Một phần nội dung bài học/mô phỏng và thiết kế gốc được **tham khảo từ [vatly.ai](https://vatly.ai/)** — tác giả trân trọng ghi nhận nguồn tham khảo này.

- Dữ liệu nguồn của từng bài học: trường `sourceUrl` trong `src/data/curriculum.json`
- Thông tin đối chiếu trong quá trình import: thư mục `.site-import/` (dùng để kiểm tra, không phải nội dung gốc)
- Công cụ hỗ trợ dựng khung dự án: [Lovable](https://lovable.dev) và Google AI Studio
- Nội dung học tập bám sát SGK Vật lý THPT (Bộ GD&ĐT)

## Gợi ý cho báo cáo KHKT

Khi trình bày dự án tại Hội thi KHKT, mục **Tài liệu tham khảo** của báo cáo nên ghi đầy đủ: `vatly.ai` (nội dung mô phỏng tham khảo), SGK Vật lý THPT, và các công cụ phát triển đã dùng. Việc ghi rõ nguồn không làm mất giá trị sáng tạo của dự án — hãy tập trung trình bày những phần bạn tự làm và là đóng góp riêng: mô phỏng tương tác tự xây dựng, cấu trúc học liệu số cho THPT Tam Giang, trải nghiệm học tập không cần đăng nhập, tối ưu giao diện và hiệu năng.

## Deploy công khai miễn phí

App cần máy chủ Node (SSR + proxy `/api/mo-phong/*`), nên **GitHub Pages (tĩnh) không dùng được** cho bản đầy đủ. Hai lựa chọn miễn phí phổ biến:

### Cách 1 — Render (Web Service, miễn phí)
1. Push repo này lên GitHub (đã có).
2. Vào [render.com](https://render.com) → **New → Web Service** → kết nối repo.
3. Cấu hình: **Language**: Docker (dùng `Dockerfile` có sẵn) hoặc **Node**:
   - Build command: `npm ci --legacy-peer-deps && npm run build`
   - Start command: `node .output/server/index.mjs`
4. Deploy → nhận URL công khai dạng `https://<ten>.onrender.com`.
   - Bản free "ngủ" sau ~15 phút không truy cập; mở lần đầu mất ~30–60s để "thức".

### Cách 2 — Koyeb (free tier, không ngủ)
1. Vào [koyeb.com](https://koyeb.com) → **Create Web Service** → GitHub repo.
2. Chọn **Docker** (dùng `Dockerfile` trong repo), port `3000`.
3. Deploy → nhận URL công khai `https://<ten>-<org>.koyeb.app`.

### Chạy bản production tại chỗ
```sh
npm run build && npm start    # http://localhost:3000
```

> Lưu ý: nội dung 777 mô phỏng được proxy từ nguồn bên ngoài tại runtime, nên máy chủ deploy cần truy cập Internet ra ngoài được.

## Liên hệ

Góp ý & báo lỗi: [nguyenquan862011@gmail.com](mailto:nguyenquan862011@gmail.com)

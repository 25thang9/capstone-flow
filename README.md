# CapstoneFlow

Hệ thống quản lý và đăng ký đề tài đồ án chuyên ngành của **Khoa Vật lý – Vật lý Kỹ thuật** (Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM), được xây dựng trong môn **Phát triển ứng dụng web (PHY10615, HK1 2026–2027)**. Website giúp giảng viên công bố đề tài và xét duyệt nguyện vọng, sinh viên tra cứu/đăng ký trực tuyến và theo dõi phản hồi, còn quản trị viên quản lý người dùng và danh mục khoa.

- **Bản triển khai Production:** https://capstone-flow.vercel.app
- **Tài khoản demo:** xem [Mục 5 — Tài khoản Demo](#5-tài-khoản-demo)
- **Repository:** https://github.com/25thang9/capstone-flow
- **Kết quả CI:** https://github.com/25thang9/capstone-flow/actions

---

## 1. Phân công nhóm

| Thành viên | Phụ trách chính |
|---|---|
| Linh | Khung dự án và cơ sở dữ liệu (cấu hình, Prisma, `src/lib`, CI) và giao diện công khai cho Khách (`/`, `/topics`, `/about`, xác thực) |
| Đăng | Sinh viên (đăng ký/rút đề tài, `/my-registrations`) và hệ thống Thông báo (`/notifications`) |
| Thảo | Giảng viên (`/lecturer`, quản lý đề tài, duyệt đăng ký, biểu đồ tổng quan, xuất CSV) |
| Châu | Quản trị viên (`/admin`, quản lý người dùng/vai trò, tìm kiếm tiếng Việt không dấu, quản lý danh mục) |

---

## 2. Ảnh chụp các màn hình chính

### Trang chủ (`/`)
![Trang chủ CapstoneFlow](./docs/screenshots/1-home.png)

### Kho đề tài (`/topics`)
![Kho đề tài CapstoneFlow](./docs/screenshots/2-topics.png)

### Đăng ký của tôi — Giao diện Sinh viên (`/my-registrations`)
![Trang Đăng ký của tôi của Sinh viên](./docs/screenshots/3-my-registrations.png)

### Tổng quan Giảng viên (`/lecturer`)
![Dashboard Tổng quan Giảng viên](./docs/screenshots/4-lecturer.png)

### Tổng quan hệ thống — Quản trị viên (`/admin`)
![Dashboard Tổng quan Quản trị viên](./docs/screenshots/5-admin.png)

---

## 3. Công nghệ và phiên bản chính

| Nhóm | Công nghệ & phiên bản |
|---|---|
| Framework & Runtime | Next.js `16.4.6` (App Router, Turbopack), React `19.3.0`, TypeScript `^5`, Node.js `>=24` |
| Giao diện & Biểu đồ | Tailwind CSS `4.3.3`, shadcn/ui `4.23.0` (Radix UI `1.8.1`), Lucide React `1.73.0`, `next-themes 0.4.6`, Sonner `2.0.8`, Recharts `3.8.0` |
| Cơ sở dữ liệu & ORM | PostgreSQL (Neon), Prisma ORM `7.10.1`, `@prisma/adapter-pg 7.10.1` |
| Xác thực & Validation | Better Auth `1.7.25` (email & mật khẩu, 3 vai trò `STUDENT`, `LECTURER`, `ADMIN`), Zod `4.6.7` |
| Kiểm thử & CI | Vitest `5.1.0`, React Testing Library (`@testing-library/react 16.3.3`), Playwright (`@playwright/test 1.65.1`), `@next/env 16.4.6` (nạp biến môi trường cho E2E), ESLint `^9`, GitHub Actions CI (Node.js 24 + PostgreSQL 17) |

---

## 4. Checklist tính năng (`✅` / `❌`)

### Đáp ứng yêu cầu kỹ thuật của đồ án nhóm
- ✅ **Mô hình dữ liệu:** 5 model nghiệp vụ `Department`, `Tag`, `Topic`, `Registration`, `Notification` (không tính các bảng xác thực); có nhiều quan hệ và quan hệ nhiều–nhiều giữa `Topic` và `Tag`.
- ✅ **Phân quyền và xử lý dữ liệu:** 3 vai trò `STUDENT`, `LECTURER`, `ADMIN`, kiểm tra quyền ở phía server; CRUD đề tài và danh mục; tìm kiếm, lọc, phân trang dùng URL `searchParams`.
- ✅ **Chức năng bổ sung:** trực quan hóa dữ liệu qua các biểu đồ thống kê và xuất CSV.

### Khách (chưa đăng nhập)
- ✅ Trang chủ (`/`): thống kê công khai, tìm nhanh theo từ khóa, gợi ý thẻ phổ biến, đề tài nổi bật và liên kết theo bộ môn.
- ✅ Kho đề tài (`/topics`, `GET /api/topics`): tìm kiếm, lọc theo bộ môn/thẻ/trạng thái (`Đang nhận`, `Đã đóng`, `Tất cả`), xóa lọc bằng chip và phân trang.
- ✅ Chi tiết đề tài (`/topics/[id]`): xem mô tả, mục tiêu, yêu cầu, số chỗ còn lại và điều hướng đăng nhập/đăng ký kèm `?next=...`.
- ✅ Trang giới thiệu (`/about`), chuyển đổi giao diện Sáng/Tối, đăng nhập (`/login`) và đăng ký tài khoản sinh viên (`/register`, bắt buộc họ tên, email, **MSSV 8 chữ số** và mật khẩu; kiểm tra MSSV/email trùng).

### Sinh viên (`STUDENT`)
- ✅ Đăng ký đề tài (`/topics/[id]`): tự điền MSSV 8 chữ số từ tài khoản (chỉ đọc), nhập lớp, SĐT và lời nhắn; chặn đăng ký trùng hoặc đề tài đã đóng/đủ chỗ.
- ✅ Quản lý đăng ký cá nhân (`/my-registrations`): thống kê số đơn, xem phản hồi của giảng viên và rút đơn còn trạng thái `Chờ phản hồi` sau khi xác nhận.
- ✅ Thông báo (`/notifications`): nhận thông báo khi giảng viên duyệt/từ chối đơn, hiển thị số chưa đọc trên thanh điều hướng và đánh dấu đã đọc.

### Giảng viên (`LECTURER`)
- ✅ Tổng quan (`/lecturer`): 4 chỉ số thống kê, biểu đồ top 6 đề tài nhiều lượt đăng ký, 5 đăng ký gần đây và huy hiệu đơn chờ phản hồi.
- ✅ Quản lý đề tài (`/lecturer/topics`, `/new`, `/[id]/edit`): thêm, sửa, đóng/mở và xóa đề tài có xác nhận (không cho giảm sức chứa dưới số đã nhận).
- ✅ Duyệt đăng ký (`/lecturer/registrations`): tìm theo tên/MSSV, lọc trạng thái/đề tài, nhận hoặc từ chối kèm lời nhắn (tự đóng đề tài khi đủ chỗ) và xuất CSV UTF-8 (`GET /api/lecturer/registrations/export`).
- ✅ Thông báo (`/notifications`): nhận thông báo khi có sinh viên gửi đăng ký mới.

### Quản trị viên (`ADMIN`)
- ✅ Tổng quan hệ thống (`/admin`): thống kê người dùng, biểu đồ đề tài theo bộ môn và phân bố trạng thái đăng ký.
- ✅ Quản lý người dùng (`/admin/users`): tìm theo tên (hỗ trợ tiếng Việt không dấu), email, MSSV/MSCB; lọc vai trò, phân trang và đổi vai trò (chặn tự đổi quyền bản thân và chặn hạ quyền giảng viên đã có đề tài).
- ✅ Quản lý danh mục (`/admin/catalog`): thêm, đổi tên, xóa bộ môn và thẻ công nghệ (ngăn xóa bộ môn đang có đề tài).

### Kiểm thử
- ✅ **Vitest:** `npx vitest run` — **197/197 bài test đạt**, thuộc **38 file** Unit Test và Component Test (kết quả local ngày 16/12/2026).
- ✅ **Playwright E2E:** `npx playwright test` — **7/7 kịch bản đạt**, thuộc **5 file**. Bao phủ trang công khai/tìm kiếm, kiểm soát truy cập, phân quyền, luồng Sinh viên – Giảng viên và Quản trị viên (kết quả local ngày 16/12/2026).
- ✅ **ESLint, TypeScript và production build:** đã kiểm tra thành công trên máy phát triển.
- ✅ **GitHub Actions CI trên `main`:** thành công; workflow chạy lint, typecheck, Vitest, Prisma migration và build. **Playwright E2E được kiểm tra riêng ở local**, không nằm trong các bước CI hiện tại.

### Lighthouse trên môi trường Vercel

| Trang đánh giá | Performance | Accessibility | Kết quả |
|---|---:|---:|---|
| Trang chủ (`/`) | 100 | 100 | Đạt |
| Kho đề tài (`/topics`) | 100 | 100 | Đạt |
| Giảng viên – Sinh viên đăng ký (`/lecturer/registrations`) | 98 | 100 | Đạt |

Cả ba trang đạt ngưỡng yêu cầu **Performance ≥ 80** và **Accessibility ≥ 90** theo kết quả Lighthouse đã đo trên bản production. Điểm Lighthouse có thể thay đổi theo lần đo, trình duyệt và điều kiện mạng.

### Ngoài phạm vi / chưa triển khai
- ❌ Xác minh email, gửi thông báo qua email và liên kết tài khoản/SSO của Trường.
- ❌ Quản lý tiến độ thực hiện, nộp báo cáo và chấm điểm đồ án sau khi được nhận.

---

## 5. Tài khoản Demo

Dữ liệu mẫu được khởi tạo bởi `prisma/seed.ts` (1 Quản trị viên, 4 Giảng viên `MSCB 1001–1004` và 8 Sinh viên `MSSV 22000001–22000008`). Mật khẩu dùng chung cho tất cả các tài khoản demo (test trên bản Vercel) là **`1234567890`**; khi tự chạy seed ở local, mật khẩu lấy theo giá trị biến `SEED_PASSWORD` trong file `.env`.

| Vai trò | Họ tên | Email | Mã số | Mật khẩu |
|---|---|---|---|---|
| Quản trị viên (`ADMIN`) | Quản trị Khoa | `admin@example.com` | — | `1234567890` |
| Giảng viên (`LECTURER`) | Trần Minh Khoa | `gv.khoa@example.com` | MSCB `1001` | `1234567890` |
| Giảng viên (`LECTURER`) | Lê Thị Thu Hà | `gv.ha@example.com` | MSCB `1002` | `1234567890` |
| Sinh viên (`STUDENT`) | Nguyễn Văn An | `sv.an@example.com` | MSSV `22000001` | `1234567890` |
| Sinh viên (`STUDENT`) | Trần Thị Bích | `sv.bich@example.com` | MSSV `22000002` | `1234567890` |

> Chỉ chạy seed trên database local/dùng riêng. Thao tác seed sẽ cập nhật lại mật khẩu của các tài khoản mẫu.

---

## 6. Hướng dẫn cài đặt, chạy local & kiểm thử

### Yêu cầu môi trường
- **Node.js 24** (`>=24`)
- Cơ sở dữ liệu **PostgreSQL** (khuyên dùng Neon bản Free)

### Cài đặt & chạy local

**1. Clone repository và cài thư viện**
```bash
git clone https://github.com/25thang9/capstone-flow.git
cd capstone-flow
npm ci
```

**2. Tạo file `.env` từ `.env.example`**
```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Điền giá trị vào `.env` theo các biến khai báo trong `.env.example`:

| Biến môi trường | Mô tả |
|---|---|
| `DATABASE_URL` | URL PostgreSQL pooled dùng cho ứng dụng |
| `DIRECT_URL` | URL PostgreSQL direct dùng cho Prisma migrations |
| `BETTER_AUTH_SECRET` | Chuỗi bí mật ngẫu nhiên của Better Auth (tối thiểu 32 ký tự) |
| `BETTER_AUTH_URL` | URL gốc ứng dụng (local mặc định `http://localhost:3000`) |
| `SEED_PASSWORD` | Mật khẩu dùng chung cho tài khoản mẫu khi seed (tối thiểu 10 ký tự, không bắt đầu bằng `REPLACE_`) |
| `E2E_DATABASE_URL` | **Cần cấu hình khi chạy E2E**: URL database **kiểm thử riêng**, không dùng database production |
| `E2E_PASSWORD` | *(Tùy chọn)* Mật khẩu tài khoản demo dùng cho E2E; nếu không đặt, helper sẽ lấy `SEED_PASSWORD` |

**3. Tạo bảng database, nạp dữ liệu mẫu và chạy dev server**
```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```
Mở `http://localhost:3000` trên trình duyệt.

### Chạy kiểm thử & kiểm tra mã nguồn

```bash
npm run lint         # Kiểm tra ESLint
npm run typecheck    # Sinh route types Next.js và kiểm tra TypeScript
npx vitest run       # Unit & Component: 38 file / 197 bài test
npm run build        # Build bản production Next.js
npx playwright test  # E2E Playwright: 5 file / 7 kịch bản
```

> **An toàn khi chạy E2E:** Trước khi dùng `npx playwright test`, phải cấu hình `E2E_DATABASE_URL` trỏ đến **database kiểm thử riêng** (đã migrate và seed tài khoản demo), tuyệt đối không trỏ đến database production. `playwright.config.ts` có cơ chế **fallback về `DATABASE_URL`** nếu `E2E_DATABASE_URL` bị thiếu hoặc còn giá trị mẫu; vì vậy cần kiểm tra kỹ `.env`. Các test có thao tác tạo, cập nhật và xóa dữ liệu kiểm thử. Nếu lần đầu chạy trên máy mới, cài Chromium bằng `npx playwright install chromium`.

### Triển khai lên Vercel

Trên **Vercel → Project → Settings → Environment Variables**, cấu hình 4 biến môi trường (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` trỏ về URL deployment trên Vercel). Script `npm run vercel-build` sẽ tự chạy `prisma migrate deploy && next build` khi deploy. Không chạy seed trên database production dùng chung.

---

## 7. Quyết định kỹ thuật và giới hạn đã biết

### Quyết định kỹ thuật
- **Tổ chức theo module nghiệp vụ (`src/features/<module>`):** Gom tách `schema` (Zod) – `rules` (logic thuần dễ unit test) – `filters` – `queries` – `actions` – `components`, tách bạch phần dùng chung ở `src/lib/` và `src/components/`.
- **Bảo vệ đường dẫn 2 lớp:** `src/proxy.ts` chặn sớm request chưa có cookie phiên ở `/lecturer/*`, `/admin/*`, `/my-registrations/*`; mọi truy vấn dữ liệu, Server Action và Route Handler đều kiểm tra lại phiên và vai trò qua `requireUser()` / `requireRole(...)` (`src/lib/dal.ts`).
- **Toàn vẹn dữ liệu đồng thời:** Giảng viên duyệt/từ chối đăng ký (`respondAction`) chạy trong Prisma `$transaction` với mức cô lập `Serializable` để tránh vượt sức chứa `maxStudents` và tự đóng đề tài khi đủ chỗ; bảng `Registration` đặt ràng buộc `@@unique([topicId, studentId])` chặn đăng ký trùng.
- **Tin cậy dữ liệu ở server & an toàn CSV:** Luồng đăng ký luôn đối chiếu `mssv` từ tài khoản trong database (chỉ đọc trên UI); xuất CSV gắn UTF-8 BOM và escape ký tự đầu dòng (`=`, `+`, `-`, `@`) để chống lỗi công thức Excel.
- **Trạng thái lọc trên URL:** Dùng `searchParams` cho tìm kiếm, lọc và phân trang để giữ nguyên kết quả khi tải lại hoặc chia sẻ liên kết.

### Giới hạn đã biết
- **Xác minh danh tính sinh viên:** Trang `/register` bắt buộc nhập MSSV gồm 8 chữ số, kiểm tra định dạng và mã số đã được sử dụng; **chưa đối chiếu MSSV với dữ liệu chính thức của nhà trường**, nên chưa xác thực được người khai mã số có đúng là chủ sở hữu.
- **Cấp mã số cán bộ:** Trang `/admin/users` hỗ trợ đổi vai trò nhưng chưa có form gán/cập nhật `MSCB` cho tài khoản vừa được chuyển sang `LECTURER`.
- **Thao tác đồng thời:** Luồng **duyệt đăng ký** đã dùng giao dịch `Serializable`; trường hợp **chỉnh sức chứa đề tài đồng thời với duyệt đăng ký** vẫn cần được kiểm thử thêm để đánh giá xung đột giao dịch.
- **Đồng bộ thông báo & một số trạng thái biên:** Chưa có gửi thông báo qua email (chỉ có thông báo trong ứng dụng, lấy tối đa 50 thông báo mới nhất); khi sinh viên rút đơn hoặc giảng viên xóa đề tài/chuyển đơn từ `ACCEPTED` sang `REJECTED`, hệ thống chưa tự động xóa thông báo cũ hoặc tự mở lại đề tài.
- **Build offline:** Lệnh `npm run build` cần kết nối Internet để tải font `Be Vietnam Pro` từ Google Fonts.
- **Cảnh báo dependency còn tồn tại:** Sau `npm audit fix` ngày 16/12/2026, `npm audit --omit=dev` vẫn ghi nhận 3 cảnh báo mức High liên quan `effect` trong chuỗi phụ thuộc Prisma. Không dùng `npm audit fix --force` vì phương án được npm đề xuất sẽ hạ Prisma xuống phiên bản 6, không phù hợp yêu cầu Prisma ORM 7 của môn học.

---

## 8. Cấu trúc thư mục rút gọn & Liên kết tài liệu

```text
capstone-flow/
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, typecheck, vitest, migrate, build)
├── prisma/
│   ├── schema.prisma          # Schema PostgreSQL (Auth, Department, Tag, Topic, Registration, Notification)
│   ├── migrations/            # Lịch sử Prisma migrations
│   └── seed.ts                # Dữ liệu mẫu tài khoản, bộ môn, thẻ, đề tài và đăng ký
├── src/
│   ├── proxy.ts               # Chặn truy cập chưa có phiên ở các route cần quyền
│   ├── app/                   # Next.js App Router (/, /topics, /about, /login, /register, /my-registrations, /notifications, /lecturer, /admin, /api)
│   ├── components/            # ui/ (shadcn), layout/ (Header, Footer, UserNav), shared/
│   ├── features/              # admin, auth, catalog, lecturer, notifications, registrations, stats, topics, users
│   └── lib/                   # Hạ tầng dùng chung: prisma, auth, dal, roles, pagination, action-state, labels, text, csv
├── playwright.config.ts       # Cấu hình Playwright E2E (Chromium, webServer cổng 3000)
└── tests/                     # Unit (tests/unit/), Component (tests/component/) và E2E (tests/e2e/)
```
- **Nhật ký sử dụng AI của nhóm:** [AI_LOG.md](./AI_LOG.md)

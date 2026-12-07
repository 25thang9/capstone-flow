# CapstoneFlow

Hệ thống quản lý và đăng ký đề tài đồ án chuyên ngành của **Khoa Vật lý – Vật lý Kỹ thuật** (Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM), được xây dựng trong khuôn khổ môn **Phát triển ứng dụng web (PHY10615, HK1 2026–2027)**.

- **Bản triển khai Production:** https://capstone-flow.vercel.app
- **Repository:** https://github.com/25thang9/capstone-flow

---

## 1. Giới thiệu dự án

**CapstoneFlow** giải quyết bài toán trao đổi và đăng ký đề tài đồ án rời rạc giữa sinh viên và giảng viên bằng một cổng thông tin tập trung:

- Giảng viên công bố đề tài kèm mục tiêu, yêu cầu kỹ năng, số lượng sinh viên tối đa và xét duyệt nguyện vọng trực tuyến.
- Sinh viên tra cứu, lọc đề tài theo bộ môn hoặc thẻ công nghệ, gửi/rút đăng ký và theo dõi phản hồi cùng thông báo ngay trên web.
- Quản trị viên quản lý danh sách tài khoản, phân quyền vai trò và danh mục bộ môn/thẻ công nghệ.

### Phân công nhóm

| Thành viên | Phụ trách chính |
|---|---|
| Linh | Khung dự án và cơ sở dữ liệu (cấu hình, Prisma, `src/lib`, CI) và giao diện công khai cho Khách (`/`, `/topics`, `/about`, xác thực) |
| Đăng | Sinh viên (đăng ký/rút đề tài, `/my-registrations`) và hệ thống Thông báo (`/notifications`) |
| Thảo | Giảng viên (`/lecturer`, quản lý đề tài, duyệt đăng ký, biểu đồ tổng quan, xuất CSV) |
| Châu | Quản trị viên (`/admin`, quản lý người dùng/vai trò, tìm kiếm tiếng Việt không dấu, quản lý danh mục) |

---

## 2. Công nghệ sử dụng

| Nhóm | Công nghệ & phiên bản |
|---|---|
| Framework & Runtime | Next.js `16.4.6` (App Router, Turbopack), React `19.3.0`, TypeScript `^5`, Node.js `>=24` |
| Giao diện & Biểu đồ | Tailwind CSS `4.3.3`, shadcn/ui (`4.23.0`, Radix UI `1.8.1`), Lucide React `1.73.0`, `next-themes 0.4.6`, Sonner `2.0.8`, Recharts `3.8.0` |
| Cơ sở dữ liệu & ORM | PostgreSQL (Neon), Prisma ORM `7.10.1`, `@prisma/adapter-pg 7.10.1` |
| Xác thực & Validation | Better Auth `1.7.25` (email & mật khẩu, 3 vai trò `STUDENT`, `LECTURER`, `ADMIN`), Zod `4.6.7` |
| Kiểm thử & CI | Vitest `5.1.0`, Testing Library (`@testing-library/react 16.3.0`), ESLint `^9` (`eslint-config-next 16.4.6`), GitHub Actions CI (Node.js 24 + PostgreSQL 17) |

---

## 3. Chức năng chính theo vai trò

### Khách (chưa đăng nhập)
- **Trang chủ (`/`):** Xem thống kê công khai, tìm kiếm nhanh, gợi ý thẻ phổ biến, danh sách đề tài nổi bật và liên kết theo bộ môn.
- **Kho đề tài (`/topics`, `GET /api/topics`):** Tìm kiếm theo từ khóa, lọc theo bộ môn, thẻ công nghệ, trạng thái (`Đang nhận` / `Đã đóng` / `Tất cả`), gỡ từng tiêu chí lọc bằng chip và phân trang.
- **Chi tiết đề tài (`/topics/[id]`):** Xem mô tả, mục tiêu, yêu cầu, số chỗ còn lại và điều hướng đăng nhập/đăng ký quay lại đúng trang (`?next=...`).
- **Tiện ích & xác thực:** Trang giới thiệu (`/about`), chuyển đổi chế độ Sáng/Tối, đăng nhập (`/login`) và đăng ký tài khoản (`/register`).

### Sinh viên (`STUDENT`)
- Sử dụng đầy đủ chức năng tra cứu của Khách.
- **Đăng ký đề tài (`/topics/[id]`):** Gửi nguyện vọng với MSSV 8 chữ số lấy tự động từ tài khoản (chỉ đọc), nhập lớp, số điện thoại và lời nhắn; hệ thống chặn đăng ký trùng hoặc đề tài đã đóng/đủ chỗ.
- **Đăng ký của tôi (`/my-registrations`):** Xem thống kê (tổng đăng ký, chờ phản hồi, đã duyệt), theo dõi phản hồi từ giảng viên và rút đơn khi còn trạng thái `Chờ phản hồi`.
- **Thông báo (`/notifications`):** Nhận thông báo khi giảng viên duyệt/từ chối đơn, xem số lượng chưa đọc trên thanh điều hướng và đánh dấu đã đọc từng mục hoặc tất cả.

### Giảng viên (`LECTURER`)
- **Tổng quan (`/lecturer`):** Xem 4 chỉ số thống kê, biểu đồ phân bố đăng ký theo đề tài (top 6 đề tài), 5 đăng ký gần nhất và huy hiệu số đơn chờ phản hồi.
- **Quản lý đề tài (`/lecturer/topics`, `/new`, `/[id]/edit`):** Tạo mới, chỉnh sửa, đóng/mở nhận đăng ký và xóa đề tài có xác nhận (ràng buộc không giảm sức chứa dưới số sinh viên đã nhận).
- **Quản lý sinh viên đăng ký (`/lecturer/registrations`):** Tìm theo tên/MSSV, lọc theo trạng thái và đề tài, duyệt/từ chối kèm lời nhắn (tự động đóng đề tài khi đủ chỗ) và xuất tệp CSV UTF-8 (`GET /api/lecturer/registrations/export`).
- **Thông báo (`/notifications`):** Nhận thông báo khi có sinh viên gửi đăng ký mới vào đề tài của mình.

### Quản trị viên (`ADMIN`)
- **Tổng quan hệ thống (`/admin`):** Thống kê số lượng người dùng, biểu đồ đề tài theo bộ môn và tỷ lệ đăng ký theo trạng thái.
- **Quản lý người dùng (`/admin/users`):** Tìm kiếm theo họ tên (hỗ trợ tiếng Việt không dấu), email, MSSV/MSCB; lọc theo vai trò, phân trang và đổi vai trò tài khoản (chặn tự đổi vai trò bản thân và chặn hạ quyền giảng viên đang có đề tài).
- **Quản lý danh mục (`/admin/catalog`):** Thêm, đổi tên và xóa bộ môn (`Department`) và thẻ lĩnh vực/công nghệ (`Tag`, ngăn xóa bộ môn đang gắn đề tài).

---

## 4. Hướng dẫn cài đặt & chạy local

### Yêu cầu môi trường
- **Node.js >= 24**
- Một cơ sở dữ liệu **PostgreSQL** (khuyên dùng Neon bản Free)

### Các bước cài đặt

**1. Clone repository và cài đặt thư viện**
```bash
git clone https://github.com/25thang9/capstone-flow.git
cd capstone-flow
npm install
```
*(Script `postinstall` sẽ tự chạy `prisma generate` sau khi cài đặt.)*

**2. Tạo file `.env` từ `.env.example`**
```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Điền đầy đủ các biến môi trường trong `.env` (dựa theo `.env.example`):

| Biến môi trường | Mô tả |
|---|---|
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL pooled dùng cho ứng dụng |
| `DIRECT_URL` | Chuỗi kết nối PostgreSQL direct dùng cho Prisma migrations |
| `BETTER_AUTH_SECRET` | Chuỗi bí mật ngẫu nhiên của Better Auth (tối thiểu 32 ký tự) |
| `BETTER_AUTH_URL` | URL gốc khi chạy ứng dụng (mặc định `http://localhost:3000`) |
| `SEED_PASSWORD` | Mật khẩu dùng chung cho toàn bộ tài khoản mẫu khi seed (tối thiểu 10 ký tự, không bắt đầu bằng `REPLACE_`) |
| `E2E_DATABASE_URL` | *(Tùy chọn)* Chuỗi kết nối database riêng phục vụ kiểm thử E2E |

**3. Áp dụng migration, nạp dữ liệu mẫu và chạy ứng dụng**
```bash
npm run db:migrate
npm run db:seed
npm run dev
```
Truy cập ứng dụng tại `http://localhost:3000`.

### Các lệnh kiểm tra chất lượng mã nguồn

```bash
npm run lint        # Kiểm tra ESLint
npm run typecheck   # Sinh route types Next.js và kiểm tra TypeScript
npm test            # Chạy toàn bộ Unit & Component tests bằng Vitest
npm run build       # Build bản production Next.js
```

---

## 5. Bảng tài khoản Demo

Các tài khoản mẫu được khởi tạo từ `prisma/seed.ts` (tổng cộng 1 Quản trị viên, 4 Giảng viên `MSCB 1001–1004` và 8 Sinh viên `MSSV 22000001–22000008`). Mật khẩu không ghi cứng trong mã nguồn mà lấy từ biến **`SEED_PASSWORD`** bạn cấu hình trong `.env`.

| Vai trò | Họ tên | Email | Mã số | Mật khẩu |
|---|---|---|---|---|
| Quản trị viên (`ADMIN`) | Quản trị Khoa | `admin@example.com` | — | Giá trị `SEED_PASSWORD` trong `.env` |
| Giảng viên (`LECTURER`) | Trần Minh Khoa | `gv.khoa@example.com` | MSCB `1001` | Giá trị `SEED_PASSWORD` trong `.env` |
| Giảng viên (`LECTURER`) | Lê Thị Thu Hà | `gv.ha@example.com` | MSCB `1002` | Giá trị `SEED_PASSWORD` trong `.env` |
| Sinh viên (`STUDENT`) | Nguyễn Văn An | `sv.an@example.com` | MSSV `22000001` | Giá trị `SEED_PASSWORD` trong `.env` |
| Sinh viên (`STUDENT`) | Trần Thị Bích | `sv.bich@example.com` | MSSV `22000002` | Giá trị `SEED_PASSWORD` trong `.env` |

> Chỉ chạy `npm run db:seed` trên database local/thử nghiệm. Thao tác seed sẽ cập nhật lại mật khẩu của các tài khoản mẫu.

---

## 6. Cấu trúc thư mục rút gọn

```text
capstone-flow/
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, typecheck, test, migrate, build)
├── prisma/
│   ├── schema.prisma          # Schema PostgreSQL (Auth, Department, Tag, Topic, Registration, Notification)
│   ├── migrations/            # Lịch sử Prisma migrations
│   └── seed.ts                # Dữ liệu mẫu tài khoản, bộ môn, thẻ, đề tài và đăng ký
├── src/
│   ├── proxy.ts               # Chặn truy cập chưa có phiên ở các route cần đăng nhập
│   ├── app/                   # Next.js App Router (/, /topics, /about, /login, /register, /my-registrations, /notifications, /lecturer, /admin, /api)
│   ├── components/            # ui/ (shadcn), layout/ (Header, Footer, UserNav), shared/
│   ├── features/              # Nghiệp vụ theo module: admin, auth, catalog, lecturer, notifications, registrations, stats, topics, users
│   └── lib/                   # Hạ tầng dùng chung: prisma, auth, dal, roles, pagination, action-state, labels, text, csv
└── tests/                     # Unit tests (tests/unit/) và Component tests (tests/component/)
```

---

## 7. Liên kết tài liệu

- **Nhật ký sử dụng AI của nhóm:** [AI_LOG.md](./AI_LOG.md)
- **Hướng dẫn triển khai Vercel & tài khoản mẫu:** [README_DEPLOY.md](./README_DEPLOY.md)

# CapstoneFlow

Kho đề tài đồ án của Khoa Vật lý – Vật lý Kỹ thuật: giảng viên công bố đề tài, sinh viên tìm kiếm và đăng ký trực tuyến, quản trị viên quản lý vai trò và danh mục.
Đồ án nhóm môn **Phát triển ứng dụng web (PHY10615, HK1 2026–2027)**.

> Dự án đang được xây dựng theo từng giai đoạn qua Pull Request. Xem tiến độ ở mục [Tiến độ](#tiến-độ).

## Phân công

| Thành viên | Phụ trách |
|---|---|
| Linh | Nền móng dự án (cấu hình, database, `src/lib`) + giao diện công khai cho Khách |
| Châu | Phần Sinh viên: gửi / rút đăng ký, `/my-registrations` |
| Đăng | Phần Giảng viên: `/lecturer`, quản lý đề tài, duyệt đăng ký, xuất CSV |
| Thảo | Phần Quản trị: `/admin`, người dùng, bộ môn và thẻ |

## Công nghệ

- Next.js 16 (App Router) · React 19 · TypeScript 5
- Tailwind CSS v4 · shadcn/ui (Radix) · next-themes
- Prisma ORM 7 + PostgreSQL (Neon), adapter `@prisma/adapter-pg`
- Better Auth (email + mật khẩu; 3 vai trò `STUDENT`, `LECTURER`, `ADMIN`)
- Zod 4 · Vitest 5 + Testing Library

## Chạy local

Cần **Node.js 24** và một database PostgreSQL (Neon bản Free là đủ).

```bash
npm ci
cp .env.example .env
```

Điền trong `.env`: `DATABASE_URL` (URL pooled), `DIRECT_URL` (URL direct), `BETTER_AUTH_SECRET` (≥ 32 ký tự), `SEED_PASSWORD` (≥ 10 ký tự). Sau đó:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Tài khoản mẫu có mã số:

- Sinh viên: `sv.an@example.com` — MSSV `22000001`
- Sinh viên: `sv.bich@example.com` — MSSV `22000002`
- Giảng viên: `gv.khoa@example.com` — MSCB `1001`
- Giảng viên: `gv.ha@example.com` — MSCB `1002`

## Triển khai và dùng thử

Xem [hướng dẫn triển khai Vercel và đăng nhập bằng tài khoản mẫu](./README_DEPLOY.md).

## Đăng ký đề tài

- MSSV được lấy từ tài khoản sinh viên, tự điền vào biểu mẫu và không thể chỉnh sửa.
- Sau khi gửi, trang chi tiết đề tài hiển thị trạng thái đăng ký và thời gian gửi theo múi giờ Việt Nam thay cho biểu mẫu.
- Chỉ đơn đang **Chờ phản hồi** mới có thể rút. Sinh viên cần xác nhận trước khi rút; xác nhận sẽ xóa đơn. Đơn đã được nhận hoặc từ chối không thể rút.

## Kiểm tra trước khi mở PR

```bash
npm run lint
npm run typecheck
npx vitest run
```

## Cấu trúc thư mục

```
prisma/                schema.prisma, migrations, seed.ts
src/app/               route (page, layout, route handler)
src/components/        ui/ (shadcn) · shared/ · layout/
src/features/<tên>/    mỗi nghiệp vụ: schema · rules · filters · queries · actions · components
src/lib/               hạ tầng: prisma, auth, dal (phiên + quyền), pagination, action-state, ...
src/proxy.ts           chuyển hướng khách chưa đăng nhập ở các đường dẫn cần quyền
tests/                 unit/ · component/
```

## Mô hình dữ liệu

4 bảng của Better Auth (`user`, `session`, `account`, `verification`) và 4 model nghiệp vụ:

| Model | Ý nghĩa | Quan hệ |
|---|---|---|
| `Department` | Bộ môn | 1–n với `Topic` |
| `Tag` | Thẻ lĩnh vực / công nghệ | n–n với `Topic` |
| `Topic` | Đề tài | n–1 `User` (giảng viên), n–1 `Department`, n–n `Tag`, 1–n `Registration` |
| `Registration` | Sinh viên đăng ký đề tài | n–1 `Topic`, n–1 `User` (sinh viên); unique `(topicId, studentId)` |

## Tiến độ

- [x] **Giai đoạn 1** – Nền móng: cấu hình TypeScript / Prisma 7 / Vitest, schema + migration + seed, tầng `src/lib`
- [x] **Giai đoạn 2** – Giao diện chung, đăng nhập / đăng ký, trang giới thiệu
- [x] **Giai đoạn 3** – Trang chủ công khai và hiện danh sách đề tài, bộ môn
- [x] **Giai đoạn 4** – Kho đề tài: tìm kiếm, lọc, phân trang
- [x] **Giai đoạn 5** – Chi tiết đề tài
- [x] **Giai đoạn 6a** – Sinh viên gửi đăng ký: kiểm tra quyền, đề tài còn nhận/còn chỗ, chặn đăng ký trùng; MSSV, lớp và số điện thoại được kiểm tra bằng Zod. Chi tiết đề tài hiển thị trạng thái/thời gian gửi và cho rút đơn đang chờ sau xác nhận. Đã triển khai trên nhánh phát triển, chưa merge.
- [ ] **Giai đoạn 6b** – Trang `/my-registrations` để xem danh sách đăng ký và theo dõi phản hồi.
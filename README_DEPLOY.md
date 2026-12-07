# Chạy CapstoneFlow trên Vercel hoặc local

## Dùng bản triển khai trên Vercel

1. Mở URL Vercel do nhóm cung cấp (thường có dạng `https://<ten-du-an>.vercel.app`).
2. Chọn **Đăng nhập**.
3. Dùng một tài khoản mẫu:

   | Vai trò | Email |
   |---|---|
   | Sinh viên | `sv.an@example.com` |
   | Giảng viên | `gv.khoa@example.com` |
   | Quản trị viên | `admin@example.com` |

   Mật khẩu dùng chung cho tất cả tài khoản demo trên Vercel là `1234567890`. Không dùng mật khẩu demo cho tài khoản cá nhân hoặc dịch vụ khác.

Nếu không đăng nhập được, hãy liên hệ nhóm quản lý bản triển khai để xác nhận tài khoản đã được tạo và mật khẩu hiện hành. Không chạy seed trên database Vercel đang dùng chung: thao tác seed cập nhật mật khẩu của các tài khoản mẫu.

### Cấu hình dự án Vercel

Trong **Vercel → Project → Settings → Environment Variables**, cấu hình các biến môi trường:

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | URL PostgreSQL pooled dùng cho ứng dụng |
| `DIRECT_URL` | URL PostgreSQL direct dùng cho Prisma migrations |
| `BETTER_AUTH_SECRET` | Chuỗi bí mật ngẫu nhiên, tối thiểu 32 ký tự |
| `BETTER_AUTH_URL` | URL gốc của deployment, ví dụ `https://<ten-du-an>.vercel.app` |

Chọn đúng môi trường deployment cần dùng biến, sau đó redeploy. Build trên Vercel chạy `prisma migrate deploy` trước khi build ứng dụng. Không đưa giá trị bí mật vào Git hoặc các biến `NEXT_PUBLIC_*`.

## Tải dự án và chạy local

Cần **Node.js 24** và một database PostgreSQL riêng để thử nghiệm.

```bash
git clone https://github.com/25thang9/capstone-flow.git
cd capstone-flow
npm ci
```

Tạo file `.env` từ mẫu. Trên PowerShell:

```powershell
Copy-Item .env.example .env
```

Điền các giá trị phù hợp vào `.env`:

- `DATABASE_URL`: URL PostgreSQL pooled.
- `DIRECT_URL`: URL PostgreSQL direct.
- `BETTER_AUTH_SECRET`: chuỗi ngẫu nhiên tối thiểu 32 ký tự.
- `BETTER_AUTH_URL`: `http://localhost:3000`.
- `SEED_PASSWORD`: mật khẩu dùng chung cho tài khoản mẫu do seed tạo/cập nhật; phải có ít nhất 10 ký tự.

Sau đó chạy migrations, tạo dữ liệu mẫu và khởi động ứng dụng:

```bash
npx prisma migrate dev
npm run db:seed
npm run dev
```

Mở `http://localhost:3000` và đăng nhập bằng một trong ba email ở bảng trên cùng mật khẩu đã đặt trong `SEED_PASSWORD`.

> Chỉ chạy seed trên database local/dùng riêng. Seed cập nhật mật khẩu tài khoản mẫu; không chạy trên database production hoặc database dùng chung nếu chưa được người quản lý cho phép.

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Globe, Scale } from "lucide-react";

const linkClass =
  "text-white/75 underline-offset-4 transition-colors duration-200 hover:text-white hover:underline cursor-pointer";

const socialButtonClass =
  "group w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all duration-200 hover:bg-white hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-brand text-brand-foreground">
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-6 grid gap-8 text-sm sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/logo-team-icon.png"
              alt="Logo nhóm CapstoneTech"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 object-contain brightness-0 invert"
            />
            <p className="font-heading text-xl font-semibold tracking-tight text-white">CapstoneFlow</p>
          </div>
          <p className="mt-3 max-w-sm leading-relaxed text-white/75">
            Kho đề tài đồ án và kênh đăng ký giữa sinh viên với giảng viên, do nhóm sinh viên xây dựng trong
            môn Phát triển ứng dụng web (PHY10615).
          </p>
        </div>

        <nav aria-label="Liên kết cuối trang">
          <p className="flex items-center gap-2 font-medium text-white">
            <BookOpen size={18} className="shrink-0 text-white/90" aria-hidden="true" />
            <span>Điều hướng</span>
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/topics" className={linkClass}>
                Kho đề tài
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                Giới thiệu và hướng dẫn
              </Link>
            </li>
            <li>
              <Link href="/login" className={linkClass}>
                Đăng nhập
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="flex items-center gap-2 font-medium text-white">
            <Scale size={18} className="shrink-0 text-white/90" aria-hidden="true" />
            <span>Lưu ý</span>
          </p>
          <p className="mt-3 leading-relaxed text-white/75">
            Đây là sản phẩm học tập, không phải hệ thống chính thức của Trường hay Khoa.
          </p>
          <div className="mt-4 flex items-center gap-3" aria-label="Kênh thông tin Khoa Vật lý – Vật lý Kỹ thuật">
            <a
              href="https://www.facebook.com/VLH2015/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Khoa Vật lý – Vật lý Kỹ thuật (mở trong thẻ mới)"
              className={socialButtonClass}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 text-white transition-colors duration-200 group-hover:text-[#1877F2]"
                aria-hidden="true"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>

            <a
              href="https://www.youtube.com/@physics-hcmus"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube Khoa Vật lý – Vật lý Kỹ thuật (mở trong thẻ mới)"
              className={socialButtonClass}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 text-white transition-colors duration-200 group-hover:text-[#FF0000]"
                aria-hidden="true"
              >
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>

            <a
              href="https://phys.hcmus.edu.vn/vi"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Website Khoa Vật lý – Vật lý Kỹ thuật (mở trong thẻ mới)"
              className={socialButtonClass}
            >
              <Globe
                size={16}
                className="text-white transition-colors duration-200 group-hover:text-[#0284C7]"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-center items-center text-center text-xs text-white/70">
          <p>Khoa Vật lý – Vật lý Kỹ thuật · Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM</p>
        </div>
      </div>
    </footer>
  );
}

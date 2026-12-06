import { redirect } from "next/navigation";
import { FileCheck2, MessageSquareText, Search } from "lucide-react";

import { getCurrentUser } from "@/lib/dal";
import { homePathFor, safeRedirectPath } from "@/lib/roles";

type SearchParams = Record<string, string | string[] | undefined>;

const HIGHLIGHTS = [
  { icon: Search, text: "Xem và lọc đề tài theo bộ môn, công nghệ" },
  { icon: FileCheck2, text: "Đăng ký trực tuyến, rút lại khi chưa có phản hồi" },
  { icon: MessageSquareText, text: "Theo dõi kết quả và lời nhắn của giảng viên" },
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-xl border bg-card shadow-card lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
        <aside className="hidden bg-brand p-10 text-brand-foreground lg:block">
          <p className="font-heading text-2xl font-semibold">CapstoneFlow</p>
          <p className="mt-2 text-white/75">Kho đề tài đồ án của Khoa Vật lý – Vật lý Kỹ thuật.</p>
          <ul className="mt-10 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-200"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="animate-rise p-6 sm:p-10">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>
    </div>
  );
}

export async function resolveAuthNext(searchParams: Promise<SearchParams>): Promise<string | undefined> {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const next = safeRedirectPath(params.next, "");
  if (user) redirect(next || homePathFor(user.role));
  return next || undefined;
}

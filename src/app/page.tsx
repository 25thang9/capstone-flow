import { Suspense } from "react";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, FileSearchIcon, SearchIcon } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicStats, listDepartmentsWithOpenTopics } from "@/features/stats/queries";
import { TopicList, TopicListSkeleton } from "@/features/topics/components/topic-list";
import { listLatestOpenTopics, listTopPublicTags } from "@/features/topics/queries";

const STEPS = [
  {
    title: "Tìm đề tài",
    body: "Lọc theo bộ môn, thẻ công nghệ hoặc tên giảng viên. Mỗi đề tài ghi rõ mục tiêu, yêu cầu và số chỗ còn lại.",
  },
  {
    title: "Gửi đăng ký",
    body: "Đăng nhập bằng tài khoản sinh viên, điền MSSV và lời nhắn cho giảng viên. Bạn có thể rút lại khi chưa có phản hồi.",
  },
  {
    title: "Nhận phản hồi",
    body: "Giảng viên nhận hoặc từ chối kèm lời nhắn. Kết quả hiển thị trong mục “Đăng ký của tôi”.",
  },
];

const stagger = (index: number) => ({ animationDelay: `${index * 90}ms` });

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand text-brand-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,oklch(0.48_0.13_255_/_0.22),transparent_70%)]"
        />

        <div className="container-page grid grid-cols-1 items-center gap-8 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
          <div className="lg:col-span-7">
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/90 sm:text-sm">
              <span className="size-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Học kỳ 1, 2026–2027 · Đang mở đăng ký</span>
            </p>
            <h1
              className="animate-rise mt-4 text-3xl leading-[1.15] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
              style={stagger(1)}
            >
              Tra cứu &amp; đăng ký đề tài đồ án chuyên ngành
            </h1>
            <p className="animate-rise mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg" style={stagger(2)}>
              Xem danh sách đề tài mở đăng ký theo từng bộ môn, kiểm tra yêu cầu kỹ năng và gửi nguyện vọng trực
              tiếp tới giảng viên hướng dẫn.
            </p>

            <form
              action="/topics"
              method="get"
              role="search"
              className="animate-rise mt-7 flex max-w-xl gap-2 rounded-xl bg-white/10 p-1.5 ring-1 ring-white/20 backdrop-blur-sm"
              style={stagger(3)}
            >
              <label htmlFor="home-search" className="sr-only">
                Tìm đề tài theo từ khoá
              </label>
              <Input
                id="home-search"
                name="q"
                type="search"
                maxLength={100}
                placeholder="Ví dụ: ESP32, Monte Carlo, xử lý ảnh…"
                className="h-11 border-transparent bg-white text-slate-900 placeholder:text-slate-500 dark:bg-white"
              />
              <Button
                type="submit"
                size="lg"
                className="h-11 shrink-0 cursor-pointer bg-amber-400 font-semibold text-slate-950 transition-colors duration-200 hover:bg-amber-300"
              >
                <SearchIcon aria-hidden="true" />
                Tìm đề tài
              </Button>
            </form>
            <Suspense fallback={<div className="mt-4 h-8" aria-hidden="true" />}>
              <SearchSuggestions />
            </Suspense>
            <p className="animate-rise mt-3 text-sm text-white/75" style={stagger(4)}>
              hoặc{" "}
              <Link href="/topics" className="font-medium text-white underline underline-offset-4 hover:no-underline">
                xem toàn bộ kho đề tài
              </Link>
            </p>
          </div>

          <div className="animate-rise lg:col-span-5" style={stagger(3)}>
            <Suspense fallback={<Skeleton className="h-40 w-full bg-white/10" />}>
              <StatsPanel />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="latest-heading">
        <div className="reveal mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-link">Mới cập nhật</p>
            <h2 id="latest-heading" className="mt-2 text-3xl font-semibold tracking-tight">
              Đề tài nổi bật
            </h2>
          </div>
          <Link
            href="/topics"
            className="group inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary/40 hover:text-link"
          >
            Xem tất cả
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
        <Suspense fallback={<TopicListSkeleton count={4} layout="cards" />}>
          <LatestTopics />
        </Suspense>
      </section>

      <section className="border-y bg-card" aria-labelledby="department-heading">
        <div className="container-page py-16">
          <div className="reveal">
            <p className="text-sm font-medium text-link">Duyệt nhanh</p>
            <h2 id="department-heading" className="mt-2 text-3xl font-semibold tracking-tight">
              Tìm theo bộ môn
            </h2>
          </div>
          <Suspense fallback={<Skeleton className="mt-8 h-40 w-full" />}>
            <DepartmentLinks />
          </Suspense>
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="steps-heading">
        <div className="reveal">
          <p className="text-sm font-medium text-link">Ba bước</p>
          <h2 id="steps-heading" className="mt-2 text-3xl font-semibold tracking-tight">
            Quy trình đăng ký
          </h2>
        </div>
        <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title} className="reveal relative">
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-6 left-16 hidden h-px w-[calc(100%-3rem)] bg-border sm:block"
                />
              ) : null}
              <p
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-full bg-brand font-heading text-lg font-semibold text-brand-foreground"
              >
                {index + 1}
              </p>
              <h3 className="mt-4 font-sans text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page" aria-labelledby="cta-heading">
        <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-xl bg-secondary px-6 py-8 sm:px-10">
          <div>
            <h2 id="cta-heading" className="text-2xl font-semibold tracking-tight">
              Sẵn sàng chọn đề tài?
            </h2>
            <p className="mt-1 max-w-xl text-muted-foreground">
              Gửi đăng ký chưa phải là được nhận. Đề tài tự đóng khi giảng viên đã nhận đủ sinh viên, nên đừng để tới
              phút cuối.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg">
              <Link href="/topics">Xem kho đề tài</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/register">Tạo tài khoản</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

async function StatsPanel() {
  const stats = await getPublicStats();
  const rows = [
    { label: "Đề tài đang nhận sinh viên", value: stats.openTopics },
    { label: "Giảng viên hướng dẫn", value: stats.lecturers },
    { label: "Bộ môn tham gia", value: stats.departments },
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label} className="rounded-xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
          <dt className="text-sm leading-snug text-white/75">{row.label}</dt>
          <dd className="mt-3 font-heading text-4xl font-semibold tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function SearchSuggestions() {
  const tags = await listTopPublicTags(3);
  if (tags.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-white/75">Gợi ý tìm nhanh:</span>
      {tags.map((tag) => (
        <Link
          key={tag.slug}
          href={`/topics?tag=${tag.slug}`}
          className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white transition-colors hover:bg-white/20"
        >
          {tag.name}
        </Link>
      ))}
    </div>
  );
}

async function LatestTopics() {
  const topics = await listLatestOpenTopics(4);
  if (topics.length === 0) {
    return (
      <EmptyState
        icon={FileSearchIcon}
        title="Chưa có đề tài nào đang nhận sinh viên"
        description="Giảng viên sẽ công bố đề tài khi vào đợt đăng ký. Bạn quay lại sau nhé."
      />
    );
  }
  return <TopicList topics={topics} layout="cards" />;
}

async function DepartmentLinks() {
  const departments = await listDepartmentsWithOpenTopics();
  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {departments.map((department) => (
        <li key={department.slug} className="reveal">
          <Link
            href={`/topics?department=${department.slug}`}
            className="group flex items-center justify-between gap-4 rounded-lg border bg-background px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
          >
            <span>
              <span className="block font-medium">{department.name}</span>
              <span className="block text-sm text-muted-foreground tabular-nums">
                {department.openTopics} đề tài đang nhận
              </span>
            </span>
            <ArrowUpRightIcon
              className="size-5 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { ClockIcon, FileTextIcon, InboxIcon, PlusIcon, UserCheckIcon, UsersIcon } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RegistrationStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { LecturerRegistrationChart } from "@/features/lecturer/components/lecturer-registration-chart";
import type { LecturerOverview } from "@/features/lecturer/stats/queries";
import { formatDate } from "@/lib/text";

type Props = { overview: LecturerOverview };

/** Dashboard giảng viên: hiển thị số liệu từ truy vấn theo phiên đăng nhập. */
export function LecturerDashboardView({ overview }: Props) {
  const { totals, chart, recent } = overview;
  const cards = [
    { label: "Đề tài", value: totals.topics, hint: `${totals.openTopics} đang nhận`, icon: FileTextIcon, href: "/lecturer/topics" },
    { label: "Chờ phản hồi", value: totals.pending, hint: totals.pending > 0 ? "Cần bạn xử lý" : "Không có gì đang chờ", icon: ClockIcon, href: "/lecturer/registrations?status=PENDING" },
    { label: "Đã nhận", value: totals.accepted, hint: "Sinh viên được nhận", icon: UserCheckIcon, href: "/lecturer/registrations?status=ACCEPTED" },
    { label: "Tổng lượt đăng ký", value: totals.registrations, hint: "Ở tất cả đề tài của bạn", icon: UsersIcon, href: "/lecturer/registrations" },
  ] as const;

  return (
    <>
      <PageHeader
        title="Tổng quan"
        description="Tình hình đề tài và đăng ký của bạn."
        actions={
          <Button asChild>
            <Link href="/lecturer/topics/new"><PlusIcon aria-hidden="true" />Thêm đề tài</Link>
          </Button>
        }
      />

      <dl className="grid animate-in grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border duration-500 fade-in lg:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, href }) => (
          <div key={label} className="group relative bg-card p-5 transition-colors hover:bg-secondary/60">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-sm text-muted-foreground">
                <Link href={href} className="after:absolute after:inset-0 group-hover:text-link">{label}</Link>
              </dt>
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                <Icon className="size-4" />
              </span>
            </div>
            <dd className="mt-1 font-heading text-4xl font-semibold tabular-nums">{value}</dd>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section aria-labelledby="lecturer-chart-heading">
          <h2 id="lecturer-chart-heading" className="text-xl font-semibold">Đăng ký theo đề tài</h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">Tối đa 6 đề tài có nhiều lượt đăng ký nhất.</p>
          {chart.length > 0 ? (
            <div className="rounded-lg border bg-card p-4"><LecturerRegistrationChart data={chart} /></div>
          ) : (
            <EmptyState
              icon={InboxIcon}
              title="Chưa có lượt đăng ký nào"
              description="Biểu đồ sẽ xuất hiện khi có sinh viên đăng ký đề tài của bạn."
            />
          )}
        </section>
        <section aria-labelledby="lecturer-recent-heading">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="lecturer-recent-heading" className="text-xl font-semibold">Đăng ký gần đây</h2>
            <Link href="/lecturer/registrations" className="text-sm font-medium text-link hover:underline">Xem tất cả</Link>
          </div>
          {recent.length > 0 ? (
            <ul className="mt-4 divide-y border-y">
              {recent.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{item.student.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{item.topic.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
                  </div>
                  <RegistrationStatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Chưa có sinh viên nào đăng ký.</p>
          )}
        </section>
      </div>
    </>
  );
}

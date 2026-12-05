import Link from "next/link";
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  Clock3Icon,
  CpuIcon,
  WifiIcon,
  type LucideIcon,
} from "lucide-react";

import { ConfirmAction } from "@/components/shared/confirm-action";
import { EmptyState } from "@/components/shared/empty-state";
import { RegistrationStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { withdrawRegistrationAction } from "@/features/registrations/actions";
import type { MyRegistration } from "@/features/registrations/queries";
import { formatDate } from "@/lib/text";

export function MyRegistrationsView({ registrations }: { registrations: MyRegistration[] }) {
  const pendingCount = registrations.filter((registration) => registration.status === "PENDING").length;
  const approvedCount = registrations.filter((registration) => registration.status === "ACCEPTED").length;

  return (
    <>
      <section aria-label="Thống kê đăng ký" className="mb-5 grid gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={ClipboardListIcon}
          label="Tổng đăng ký"
          value={registrations.length}
          tone="text-primary"
        />
        <SummaryCard
          icon={Clock3Icon}
          label="Chờ phản hồi"
          value={pendingCount}
          tone="text-warning"
        />
        <SummaryCard
          icon={CheckCircle2Icon}
          label="Đã duyệt"
          value={approvedCount}
          tone="text-success"
        />
      </section>

      {registrations.length === 0 ? (
        <EmptyState
          icon={ClipboardListIcon}
          title="Bạn chưa đăng ký đề tài nào"
          description="Vào Kho đề tài, chọn đề tài đang nhận sinh viên và gửi đăng ký."
          action={
            <Button asChild>
              <Link href="/topics">Xem kho đề tài</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {registrations.map((registration) => (
            <li
              key={registration.id}
              className="grid gap-4 rounded-xl border border-primary/10 bg-card p-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-5"
            >
              <div
                aria-hidden="true"
                className="relative flex aspect-square w-full max-w-28 items-center justify-center justify-self-center rounded-xl bg-primary/10 text-primary sm:max-w-none"
              >
                <CpuIcon className="size-14" strokeWidth={1.5} />
                <span className="absolute flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <WifiIcon className="size-5" strokeWidth={2} />
                </span>
              </div>

              <div className="min-w-0">
                <h2 className="text-lg leading-snug font-semibold">
                  <Link
                    href={`/topics/${registration.topic.id}`}
                    className="hover:text-link hover:underline"
                  >
                    {registration.topic.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {registration.topic.lecturer.name} · Gửi ngày {formatDate(registration.createdAt)}
                </p>

                {registration.message ? (
                  <p className="user-text mt-3 text-sm">
                    <span className="text-muted-foreground">Lời nhắn của bạn: </span>
                    {registration.message}
                  </p>
                ) : null}

                {registration.lecturerNote ? (
                  <blockquote className="user-text mt-3 border-l-2 border-primary pl-3 text-sm">
                    <span className="block text-xs text-muted-foreground">
                      Phản hồi của giảng viên
                      {registration.respondedAt ? ` · ${formatDate(registration.respondedAt)}` : ""}
                    </span>
                    {registration.lecturerNote}
                  </blockquote>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3 sm:min-w-32 sm:flex-col sm:items-end sm:justify-center">
                <RegistrationStatusBadge status={registration.status} />
                {registration.status === "PENDING" ? (
                  <ConfirmAction
                    trigger={
                      <Button variant="link" size="sm" className="h-auto p-0 text-link">
                        Rút đăng ký
                      </Button>
                    }
                    title="Rút đăng ký đề tài này?"
                    description={`“${registration.topic.title}” – giảng viên sẽ không còn thấy đăng ký của bạn.`}
                    confirmLabel="Rút đăng ký"
                    destructive
                    action={withdrawRegistrationAction.bind(null, registration.id, registration.topic.id)}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  tone: "text-primary" | "text-warning" | "text-success";
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-primary/10 bg-secondary/80 p-4">
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      </div>
      <span className={`flex size-10 items-center justify-center rounded-lg bg-secondary ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
    </div>
  );
}

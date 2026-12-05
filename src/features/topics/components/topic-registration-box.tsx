import Link from "next/link";

import { ConfirmAction } from "@/components/shared/confirm-action";
import { RegistrationStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import type { RegistrationStatus } from "@/generated/prisma/enums";
import { getMyTopicRegistration } from "@/features/registrations/queries";
import { type TopicCapacity, getAvailability } from "@/features/registrations/rules";
import { type CurrentUser, getCurrentUser } from "@/lib/dal";
import { formatDateTime } from "@/lib/text";

import { registerAction, withdrawRegistrationAction } from "@/features/registrations/actions";
import { RegistrationForm } from "@/features/registrations/components/registration-form";

type TopicRegistrationBoxProps = {
  topicId: string;
  lecturerId: string;
  capacity: TopicCapacity;
};

type TopicRegistrationBoxViewProps = TopicRegistrationBoxProps & {
  user: CurrentUser | null;
  registration?: {
    id: string;
    status: RegistrationStatus;
    createdAt: Date;
  } | null;
};

export async function TopicRegistrationBox(props: TopicRegistrationBoxProps) {
  const user = await getCurrentUser();
  const registration = user?.role === "STUDENT"
    ? await getMyTopicRegistration(props.topicId)
    : null;
  return <TopicRegistrationBoxView {...props} user={user} registration={registration} />;
}

export function TopicRegistrationBoxView({
  topicId,
  lecturerId,
  capacity,
  user,
  registration = null,
}: TopicRegistrationBoxViewProps) {
  const availability = getAvailability(capacity);

  if (user?.role === "LECTURER" && user.id === lecturerId) {
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Đề tài của bạn
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Bạn là giảng viên hướng dẫn đề tài này. Hãy quản lý đề tài và theo dõi sinh viên đăng ký trong khu giảng viên.
        </p>
        <div className="mt-4">
          <Button asChild className="w-full">
            <Link href="/lecturer/topics">Quản lý đề tài</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (user && user.role !== "STUDENT") {
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Chỉ dành cho sinh viên
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tài khoản giảng viên và quản trị viên không dùng để gửi đăng ký đề tài.
        </p>
      </section>
    );
  }

  if (user?.role === "STUDENT" && registration) {
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Bạn đã đăng ký đề tài này
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Trạng thái:</span>
          <RegistrationStatusBadge status={registration.status} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Thời gian gửi: {formatDateTime(registration.createdAt)}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline" className="w-full flex-1">
            <Link href="/my-registrations">Xem đăng ký của tôi</Link>
          </Button>
          {registration.status === "PENDING" ? (
            <ConfirmAction
              trigger={
                <Button type="button" variant="destructive" className="w-full flex-1">
                  Rút đơn
                </Button>
              }
              title="Rút đơn đăng ký?"
              description="Đơn đăng ký đang chờ phản hồi sẽ bị xóa và không thể khôi phục."
              confirmLabel="Xác nhận rút đơn"
              destructive
              action={withdrawRegistrationAction.bind(null, registration.id, topicId)}
            />
          ) : null}
        </div>
      </section>
    );
  }

  if (availability === "FULL") {
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Đề tài đã đủ sinh viên
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Giảng viên đã nhận đủ số lượng sinh viên cho đề tài này. Bạn hãy tham khảo các đề tài khác đang mở.
        </p>
        <div className="mt-4">
          <Button asChild variant="outline" className="w-full">
            <Link href="/topics">Xem đề tài khác</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (availability === "CLOSED") {
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Đề tài đã đóng
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Giảng viên hiện không nhận thêm đăng ký mới cho đề tài này.
        </p>
        <div className="mt-4">
          <Button asChild variant="outline" className="w-full">
            <Link href="/topics">Xem đề tài đang nhận</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (!user) {
    const next = encodeURIComponent(`/topics/${topicId}`);
    return (
      <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
        <h2 id="registration-box-heading" className="text-lg font-semibold">
          Đăng ký đề tài
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Đăng nhập bằng tài khoản sinh viên để gửi đăng ký và theo dõi phản hồi của giảng viên.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Button asChild>
            <Link href={`/login?next=${next}`}>Đăng nhập để đăng ký</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/register?next=${next}`}>Tạo tài khoản sinh viên</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="registration-box-heading" className="rounded-lg border bg-card p-5">
      <h2 id="registration-box-heading" className="text-lg font-semibold">
        Đăng ký đề tài
      </h2>
      <p className="my-3 text-sm text-muted-foreground">
        Đăng ký bằng tài khoản{" "}
        <span className="font-medium text-foreground">{user.name}</span> ({user.email}).
      </p>

      <RegistrationForm
        action={registerAction.bind(null, topicId)}
        mssv={user.mssv}
      />
    </section>
  );
}

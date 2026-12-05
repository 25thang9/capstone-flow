import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheckIcon, GraduationCapIcon } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MyRegistrationsView } from "@/features/registrations/components/my-registrations-view";
import { listMyRegistrations } from "@/features/registrations/queries";

export const metadata: Metadata = { title: "Đăng ký của tôi" };

export default function MyRegistrationsPage() {
  return (
    <section
      aria-label="Đăng ký của tôi"
      className="relative isolate min-h-[calc(100dvh-4rem)] overflow-x-clip"
    >
      <div className="container-page relative py-8 sm:py-10">
        <div className="relative mb-5 overflow-hidden rounded-2xl border border-primary/10 bg-secondary/80 p-4 sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 size-64 rounded-full border border-primary/10"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-40 rounded-full border border-primary/10"
          />
          <GraduationCapIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-[8%] hidden size-16 text-primary/15 sm:block"
            strokeWidth={1}
          />
          <div className="relative flex items-start gap-3 sm:gap-5">
            <div
              aria-hidden="true"
              className="mt-8 hidden size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex"
            >
              <ClipboardCheckIcon className="size-10" strokeWidth={1.6} />
            </div>
            <div className="min-w-0 flex-1">
              <PageHeader
                title="Đăng ký của tôi"
                description="Các đề tài bạn đã đăng ký và phản hồi của giảng viên."
                crumbs={[{ label: "Trang chủ", href: "/" }, { label: "Đăng ký của tôi" }]}
                actions={
                  <Button asChild>
                    <Link href="/topics">Tìm thêm đề tài</Link>
                  </Button>
                }
              />
            </div>
          </div>
        </div>
        <Suspense fallback={<Skeleton className="h-32 w-full rounded-xl bg-card" />}>
          <MyRegistrations />
        </Suspense>
      </div>
    </section>
  );
}

async function MyRegistrations() {
  const registrations = await listMyRegistrations();
  return <MyRegistrationsView registrations={registrations} />;
}

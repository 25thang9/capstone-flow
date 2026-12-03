import { Suspense } from "react";
import type { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";
import { LecturerDashboardView } from "@/features/lecturer/components/lecturer-dashboard-view";
import { getLecturerOverview } from "@/features/lecturer/stats/queries";

export const metadata: Metadata = { title: "Tổng quan giảng viên" };

export default function LecturerDashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <DashboardData />
    </Suspense>
  );
}

async function DashboardData() {
  const overview = await getLecturerOverview();
  return <LecturerDashboardView overview={overview} />;
}

import "server-only";

import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

/** Thống kê giảng viên theo đúng phạm vi quyền sở hữu đề tài. */
export async function getLecturerOverview() {
  const lecturer = await requireRole("LECTURER");
  const [topics, recent] = await Promise.all([
    prisma.topic.findMany({
      where: { lecturerId: lecturer.id },
      select: {
        id: true,
        title: true,
        status: true,
        registrations: { select: { status: true } },
      },
    }),
    prisma.registration.findMany({
      where: { topic: { lecturerId: lecturer.id } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: {
        id: true,
        status: true,
        createdAt: true,
        student: { select: { name: true } },
        topic: { select: { title: true } },
      },
    }),
  ]);

  const perTopic = topics.map((topic) => ({
    id: topic.id,
    title: topic.title,
    pending: topic.registrations.filter((registration) => registration.status === "PENDING").length,
    accepted: topic.registrations.filter((registration) => registration.status === "ACCEPTED").length,
    rejected: topic.registrations.filter((registration) => registration.status === "REJECTED").length,
  }));
  const sum = (field: "pending" | "accepted" | "rejected") =>
    perTopic.reduce((total, topic) => total + topic[field], 0);

  const pending = sum("pending");
  const accepted = sum("accepted");
  const rejected = sum("rejected");

  return {
    totals: {
      topics: topics.length,
      openTopics: topics.filter((topic) => topic.status === "OPEN").length,
      pending,
      accepted,
      registrations: pending + accepted + rejected,
    },
    chart: perTopic
      .filter((topic) => topic.pending + topic.accepted + topic.rejected > 0)
      .sort((a, b) => {
        const aTotal = a.pending + a.accepted + a.rejected;
        const bTotal = b.pending + b.accepted + b.rejected;
        return bTotal - aTotal || a.title.localeCompare(b.title);
      })
      .slice(0, 6),
    recent,
  };
}

export type LecturerOverview = Awaited<ReturnType<typeof getLecturerOverview>>;

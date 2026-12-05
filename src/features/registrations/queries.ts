import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const myRegistrationSelect = {
  id: true,
  status: true,
  message: true,
  lecturerNote: true,
  respondedAt: true,
  createdAt: true,
  topic: {
    select: {
      id: true,
      title: true,
      lecturer: { select: { name: true } },
    },
  },
} satisfies Prisma.RegistrationSelect;

export type MyRegistration = Prisma.RegistrationGetPayload<{
  select: typeof myRegistrationSelect;
}>;

export async function listMyRegistrations(): Promise<MyRegistration[]> {
  const student = await requireRole("STUDENT");

  return prisma.registration.findMany({
    where: { studentId: student.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: myRegistrationSelect,
  });
}

export async function getMyTopicRegistration(topicId: string) {
  const student = await requireRole("STUDENT");
  return prisma.registration.findUnique({
    where: {
      topicId_studentId: {
        topicId,
        studentId: student.id,
      },
    },
    select: { id: true, status: true, createdAt: true },
  });
}

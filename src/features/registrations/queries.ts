import "server-only";

import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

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

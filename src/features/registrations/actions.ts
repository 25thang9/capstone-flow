"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { type ActionState, failure, success, validationFailure } from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

import { registrationSchema } from "./schema";

function isPrismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export async function registerAction(
  topicId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const student = await requireRole("STUDENT");

  const parsedTopicId = z.string().trim().min(1).max(40).safeParse(topicId);
  if (!parsedTopicId.success) return failure("Mã đề tài không hợp lệ.", formData);

  const parsed = registrationSchema.safeParse({
    studentCode: String(formData.get("studentCode") ?? ""),
    className: String(formData.get("className") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);

  const account = await prisma.user.findUnique({
    where: { id: student.id },
    select: { mssv: true },
  });
  if (!account?.mssv) {
    return failure("Tài khoản chưa có MSSV chính thức. Hãy liên hệ quản trị viên.", formData);
  }
  if (!/^\d{8}$/.test(account.mssv)) {
    return failure("MSSV của tài khoản không hợp lệ. MSSV sinh viên gồm đúng 8 chữ số.", formData);
  }
  if (parsed.data.studentCode !== account.mssv) {
    return failure("MSSV nhập vào không khớp với MSSV của tài khoản.", formData);
  }

  const topic = await prisma.topic.findUnique({
    where: { id: parsedTopicId.data },
    select: {
      lecturerId: true,
      title: true,
      status: true,
      maxStudents: true,
      _count: {
        select: {
          registrations: { where: { status: "ACCEPTED" } },
        },
      },
      registrations: {
        where: { studentId: student.id },
        select: { id: true },
      },
    },
  });

  if (!topic) return failure("Đề tài không còn tồn tại.", formData);
  if (topic.registrations.length > 0) {
    return failure("Bạn đã đăng ký đề tài này rồi.", formData);
  }
  if (topic._count.registrations >= topic.maxStudents) {
    return failure("Đề tài đã nhận đủ sinh viên.", formData);
  }
  if (topic.status !== "OPEN") {
    return failure("Đề tài hiện không nhận đăng ký mới.", formData);
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.registration.create({
        data: {
          ...parsed.data,
          topicId: parsedTopicId.data,
          studentId: student.id,
        },
      });
      await tx.notification.create({
        data: {
          userId: topic.lecturerId,
          type: "REGISTRATION_SUBMITTED",
          title: "Có sinh viên mới đăng ký đề tài",
          message: `${student.name} đã gửi đăng ký đề tài “${topic.title}”.`,
        },
      });
    });
  } catch (error) {
    // Ràng buộc unique (topicId, studentId) chặn gửi trùng gần như đồng thời.
    if (isPrismaError(error, "P2002")) {
      return failure("Bạn đã đăng ký đề tài này rồi.", formData);
    }
    throw error;
  }

  revalidatePath("/", "layout");
  return success("Đã gửi đăng ký. Giảng viên sẽ phản hồi sau.");
}

export async function withdrawRegistrationAction(
  registrationId: string,
  topicId: string,
): Promise<ActionState> {
  const student = await requireRole("STUDENT");
  const parsed = z.object({
    registrationId: z.string().trim().min(1).max(40),
    topicId: z.string().trim().min(1).max(40),
  }).safeParse({ registrationId, topicId });
  if (!parsed.success) return failure("Thông tin đơn đăng ký không hợp lệ.");

  const { count } = await prisma.registration.deleteMany({
    where: {
      id: parsed.data.registrationId,
      topicId: parsed.data.topicId,
      studentId: student.id,
      status: "PENDING",
    },
  });
  if (count === 0) {
    return failure("Không thể rút đơn này. Đơn có thể đã được xử lý hoặc không còn tồn tại.");
  }

  revalidatePath("/", "layout");
  return success("Đã rút đơn đăng ký.");
}
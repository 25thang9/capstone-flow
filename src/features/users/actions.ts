
"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import {
    type ActionState,
    failure,
    success,
} from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

import { institutionCodeSchema } from "./schema";

/**
 * ADMIN cấp, chỉnh sửa hoặc xóa mã số SV/GV.
 * Đồng bộ MSSV với dữ liệu đăng ký đề tài.
 */
export async function updateInstitutionCodeAction(
    userId: string,
    _prev: ActionState,
    formData: FormData,
): Promise<ActionState> {
    await requireRole("ADMIN");

    const parsed = institutionCodeSchema.safeParse(
        String(formData.get("institutionCode") ?? ""),
    );

    if (!parsed.success) {
        return failure(
            parsed.error.issues[0]?.message ?? "Mã số không hợp lệ.",
        );
    }

    try {
        const result = await prisma.$transaction(
            async (tx): Promise<ActionState> => {
                // Chỉ xử lý tài khoản sinh viên hoặc giảng viên.
                const target = await tx.user.findFirst({
                    where: {
                        id: userId,
                        role: {
                            in: ["STUDENT", "LECTURER"],
                        },
                    },
                    select: {
                        role: true,
                    },
                });

                if (!target) {
                    return failure(
                        "Không tìm thấy tài khoản sinh viên hoặc giảng viên.",
                    );
                }

                // Registration.studentCode không cho phép null.
                // Không xóa MSSV nếu đã tồn tại đăng ký.
                if (
                    target.role === "STUDENT" &&
                    parsed.data === null
                ) {
                    const registration =
                        await tx.registration.findFirst({
                            where: {
                                studentId: userId,
                            },
                            select: {
                                id: true,
                            },
                        });

                    if (registration) {
                        return failure(
                            "Không thể xóa mã số sinh viên khi đã có đăng ký đề tài.",
                        );
                    }
                }

                // Cập nhật mã số tài khoản.
                const updated = await tx.user.updateMany({
                    where: {
                        id: userId,
                        role: target.role,
                    },
                    data: {
                        institutionCode: parsed.data,
                    },
                });

                if (updated.count === 0) {
                    return failure(
                        "Không thể cập nhật tài khoản này.",
                    );
                }

                // Đồng bộ MSSV vào tất cả đăng ký
                // thuộc sinh viên đang được chỉnh sửa.
                if (
                    target.role === "STUDENT" &&
                    parsed.data !== null
                ) {
                    await tx.registration.updateMany({
                        where: {
                            studentId: userId,
                        },
                        data: {
                            studentCode: parsed.data,
                        },
                    });
                }

                return success(
                    parsed.data
                        ? `Đã lưu mã số ${parsed.data}.`
                        : "Đã xóa mã số của tài khoản.",
                );
            },
        );

        if (result.status === "success") {
            revalidatePath("/admin/users");
            revalidatePath("/lecturer/registrations");
        }

        return result;
    } catch (error) {
        if (
            error instanceof
            Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return failure(
                "Mã số đã được sử dụng bởi một tài khoản khác.",
            );
        }

        throw error;
    }
}


import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import { changeRoleAction } from "@/features/users/actions";
import { idleState } from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

vi.mock("next/cache", () => ({
    revalidatePath: vi.fn(),
}));

vi.mock("@/lib/dal", () => ({
    requireRole: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: vi.fn(),
            update: vi.fn(),
        },
    },
}));

function roleForm(role: string): FormData {
    const formData = new FormData();
    formData.set("role", role);
    return formData;
}

function mockTarget(
    overrides: Record<string, unknown> = {},
) {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: "user-1",
        name: "Nguyễn Văn A",
        role: "STUDENT",
        _count: {
            topics: 0,
        },
        ...overrides,
    } as never);
}

beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(requireRole).mockResolvedValue({
        id: "admin-1",
        role: "ADMIN",
    } as never);

    mockTarget();

    vi.mocked(prisma.user.update).mockResolvedValue({
        id: "user-1",
        role: "LECTURER",
    } as never);
});

describe("changeRoleAction - Phân quyền", () => {
    it("chặn người không có quyền ADMIN", async () => {
        vi.mocked(requireRole).mockRejectedValue(
            new Error("Forbidden"),
        );

        await expect(
            changeRoleAction(
                "user-1",
                idleState,
                roleForm("LECTURER"),
            ),
        ).rejects.toThrow("Forbidden");

        expect(requireRole).toHaveBeenCalledWith("ADMIN");
        expect(prisma.user.findUnique).not.toHaveBeenCalled();
        expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it("từ chối vai trò không hợp lệ", async () => {
        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("INVALID_ROLE"),
        );

        expect(result.status).toBe("error");
        expect(prisma.user.findUnique).not.toHaveBeenCalled();
        expect(prisma.user.update).not.toHaveBeenCalled();
    });
});

describe("changeRoleAction - Kiểm tra điều kiện", () => {
    it("báo lỗi khi không tìm thấy người dùng", async () => {
        vi.mocked(prisma.user.findUnique).mockResolvedValue(
            null,
        );

        const result = await changeRoleAction(
            "missing-user",
            idleState,
            roleForm("LECTURER"),
        );

        expect(result.status).toBe("error");
        expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it("chặn ADMIN tự đổi vai trò", async () => {
        mockTarget({
            id: "admin-1",
            role: "ADMIN",
        });

        const result = await changeRoleAction(
            "admin-1",
            idleState,
            roleForm("STUDENT"),
        );

        expect(result.status).toBe("error");
        expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it("chặn lưu lại vai trò hiện tại", async () => {
        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("STUDENT"),
        );

        expect(result.status).toBe("error");
        expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it("chặn đổi giảng viên đang có đề tài", async () => {
        mockTarget({
            role: "LECTURER",
            _count: {
                topics: 2,
            },
        });

        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("STUDENT"),
        );

        expect(result.status).toBe("error");
        expect(prisma.user.update).not.toHaveBeenCalled();
        expect(revalidatePath).not.toHaveBeenCalled();
    });
});

describe("changeRoleAction - Đổi vai trò thành công", () => {
    it("cho phép đổi sinh viên thành giảng viên", async () => {
        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("LECTURER"),
        );

        expect(prisma.user.update).toHaveBeenCalledWith({
            where: {
                id: "user-1",
            },
            data: {
                role: "LECTURER",
            },
        });

        expect(result.status).toBe("success");
        expect(revalidatePath).toHaveBeenCalledWith(
            "/",
            "layout",
        );
    });

    it("cho phép đổi giảng viên không có đề tài", async () => {
        mockTarget({
            role: "LECTURER",
            _count: {
                topics: 0,
            },
        });

        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("STUDENT"),
        );

        expect(result.status).toBe("success");
        expect(prisma.user.update).toHaveBeenCalledWith({
            where: {
                id: "user-1",
            },
            data: {
                role: "STUDENT",
            },
        });
    });

    it("cho phép ADMIN đổi vai trò tài khoản khác thành ADMIN", async () => {
        const result = await changeRoleAction(
            "user-1",
            idleState,
            roleForm("ADMIN"),
        );

        expect(result.status).toBe("success");
        expect(prisma.user.update).toHaveBeenCalledWith({
            where: {
                id: "user-1",
            },
            data: {
                role: "ADMIN",
            },
        });
    });
});

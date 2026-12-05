
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";

import {
    createCatalogItemAction,
    renameCatalogItemAction,
    deleteCatalogItemAction,
} from "@/features/catalog/actions";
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
        department: {
            create: vi.fn(),
            updateMany: vi.fn(),
            deleteMany: vi.fn(),
        },
        tag: {
            create: vi.fn(),
            updateMany: vi.fn(),
            deleteMany: vi.fn(),
        },
    },
}));

function nameForm(name: string): FormData {
    const formData = new FormData();
    formData.set("name", name);
    return formData;
}

function duplicateError() {
    return new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed",
        {
            code: "P2002",
            clientVersion: "test",
        },
    );
}

beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(requireRole).mockResolvedValue({
        id: "admin-1",
        role: "ADMIN",
    } as never);

    vi.mocked(prisma.department.updateMany)
        .mockResolvedValue({ count: 1 });
    vi.mocked(prisma.tag.updateMany)
        .mockResolvedValue({ count: 1 });

    vi.mocked(prisma.department.deleteMany)
        .mockResolvedValue({ count: 1 });
    vi.mocked(prisma.tag.deleteMany)
        .mockResolvedValue({ count: 1 });
});

describe("Catalog Actions - Phân quyền", () => {
    it("chặn tạo, đổi tên và xóa khi không có quyền ADMIN", async () => {
        vi.mocked(requireRole).mockRejectedValue(
            new Error("Forbidden"),
        );

        await expect(
            createCatalogItemAction(
                "department",
                idleState,
                nameForm("Arduino"),
            ),
        ).rejects.toThrow("Forbidden");

        await expect(
            renameCatalogItemAction(
                "tag",
                "tag-1",
                idleState,
                nameForm("Python"),
            ),
        ).rejects.toThrow("Forbidden");

        await expect(
            deleteCatalogItemAction("department", "dept-1"),
        ).rejects.toThrow("Forbidden");

        expect(requireRole).toHaveBeenCalledTimes(3);
        expect(requireRole).toHaveBeenCalledWith("ADMIN");

        expect(prisma.department.create).not.toHaveBeenCalled();
        expect(prisma.tag.updateMany).not.toHaveBeenCalled();
        expect(prisma.department.deleteMany).not.toHaveBeenCalled();
    });
});

describe("createCatalogItemAction", () => {
    it("ADMIN tạo bộ môn thành công", async () => {
        const result = await createCatalogItemAction(
            "department",
            idleState,
            nameForm("Arduino"),
        );

        expect(prisma.department.create).toHaveBeenCalledWith({
            data: {
                name: "Arduino",
                slug: "arduino",
            },
        });

        expect(result.status).toBe("success");
        expect(revalidatePath).toHaveBeenCalledWith(
            "/",
            "layout",
        );
    });

    it("ADMIN tạo thẻ thành công", async () => {
        const result = await createCatalogItemAction(
            "tag",
            idleState,
            nameForm("Python"),
        );

        expect(prisma.tag.create).toHaveBeenCalledWith({
            data: {
                name: "Python",
                slug: "python",
            },
        });

        expect(result.status).toBe("success");
    });

    it("từ chối tên không hợp lệ", async () => {
        const result = await createCatalogItemAction(
            "tag",
            idleState,
            nameForm("A"),
        );

        expect(result.status).toBe("error");
        expect(prisma.tag.create).not.toHaveBeenCalled();
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("báo lỗi khi tạo tên trùng", async () => {
        vi.mocked(prisma.tag.create).mockRejectedValue(
            duplicateError(),
        );

        const result = await createCatalogItemAction(
            "tag",
            idleState,
            nameForm("Python"),
        );

        expect(result.status).toBe("error");
        expect(result).toHaveProperty("fieldErrors.name");
        expect(revalidatePath).not.toHaveBeenCalled();
    });
});

describe("renameCatalogItemAction", () => {
    it("ADMIN đổi tên và cập nhật slug thành công", async () => {
        const result = await renameCatalogItemAction(
            "tag",
            "tag-1",
            idleState,
            nameForm("PLC"),
        );

        expect(prisma.tag.updateMany).toHaveBeenCalledWith({
            where: { id: "tag-1" },
            data: {
                name: "PLC",
                slug: "plc",
            },
        });

        expect(result.status).toBe("success");
        expect(revalidatePath).toHaveBeenCalledWith(
            "/",
            "layout",
        );
    });

    it("báo lỗi khi đổi sang tên đã tồn tại", async () => {
        vi.mocked(prisma.tag.updateMany).mockRejectedValue(
            duplicateError(),
        );

        const result = await renameCatalogItemAction(
            "tag",
            "tag-1",
            idleState,
            nameForm("Python"),
        );

        expect(result.status).toBe("error");
        expect(result).toHaveProperty("fieldErrors.name");
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("báo lỗi khi bộ môn không tồn tại", async () => {
        vi.mocked(prisma.department.updateMany)
            .mockResolvedValue({ count: 0 });

        const result = await renameCatalogItemAction(
            "department",
            "missing-id",
            idleState,
            nameForm("Vật lý"),
        );

        expect(result.status).toBe("error");
        expect(revalidatePath).not.toHaveBeenCalled();
    });
});

describe("deleteCatalogItemAction", () => {
    it("xóa bộ môn không có đề tài thành công", async () => {
        const result = await deleteCatalogItemAction(
            "department",
            "dept-1",
        );

        expect(prisma.department.deleteMany).toHaveBeenCalledWith({
            where: {
                id: "dept-1",
                topics: {
                    none: {},
                },
            },
        });

        expect(result.status).toBe("success");
        expect(revalidatePath).toHaveBeenCalledWith(
            "/",
            "layout",
        );
    });

    it("chặn xóa bộ môn đang có đề tài", async () => {
        vi.mocked(prisma.department.deleteMany)
            .mockResolvedValue({ count: 0 });

        const result = await deleteCatalogItemAction(
            "department",
            "dept-1",
        );

        expect(prisma.department.deleteMany).toHaveBeenCalledWith({
            where: {
                id: "dept-1",
                topics: {
                    none: {},
                },
            },
        });

        expect(result.status).toBe("error");
        expect(result).toHaveProperty(
            "message",
            "Không thể xoá bộ môn đang có đề tài hoặc không tồn tại.",
        );
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("xóa thẻ thành công", async () => {
        const result = await deleteCatalogItemAction(
            "tag",
            "tag-1",
        );

        expect(prisma.tag.deleteMany).toHaveBeenCalledWith({
            where: { id: "tag-1" },
        });

        expect(result.status).toBe("success");
        expect(revalidatePath).toHaveBeenCalledWith(
            "/",
            "layout",
        );
    });

    it("báo lỗi nếu thẻ không tồn tại", async () => {
        vi.mocked(prisma.tag.deleteMany)
            .mockResolvedValue({ count: 0 });

        const result = await deleteCatalogItemAction(
            "tag",
            "missing-id",
        );

        expect(result.status).toBe("error");
        expect(revalidatePath).not.toHaveBeenCalled();
    });
});

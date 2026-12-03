
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
    requireRole: vi.fn(),
    count: vi.fn(),
    findMany: vi.fn(),
    findUserIdsByVietnameseName: vi.fn(),
}));

vi.mock("@/lib/dal", () => ({
    requireRole: mocks.requireRole,
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        user: {
            count: mocks.count,
            findMany: mocks.findMany,
        },
    },
}));

vi.mock("@/features/users/vietnamese-search", () => ({
    findUserIdsByVietnameseName:
        mocks.findUserIdsByVietnameseName,
}));

import { listUsers } from "@/features/users/queries";

describe("listUsers - ADMIN", () => {
    beforeEach(() => {
        vi.resetAllMocks();

        mocks.requireRole.mockResolvedValue(undefined);
        mocks.count.mockResolvedValue(25);
        mocks.findMany.mockResolvedValue([]);
        mocks.findUserIdsByVietnameseName.mockResolvedValue([]);
    });

    it("chỉ cho phép ADMIN truy vấn người dùng", async () => {
        await listUsers({
            q: "",
            role: "ALL",
            page: 1,
        });

        expect(mocks.requireRole).toHaveBeenCalledWith(
            "ADMIN",
        );
    });

    it("không truy vấn dữ liệu nếu kiểm tra quyền thất bại", async () => {
        mocks.requireRole.mockRejectedValueOnce(
            new Error("Không có quyền truy cập"),
        );

        await expect(
            listUsers({
                q: "",
                role: "ALL",
                page: 1,
            }),
        ).rejects.toThrow("Không có quyền truy cập");

        expect(mocks.count).not.toHaveBeenCalled();
        expect(mocks.findMany).not.toHaveBeenCalled();
    });

    it("tìm kiếm theo tên, email và mã số", async () => {
        await listUsers({
            q: "SV0001",
            role: "ALL",
            page: 1,
        });

        expect(mocks.count).toHaveBeenCalledWith({
            where: {
                OR: [
                    {
                        name: {
                            contains: "SV0001",
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: "SV0001",
                            mode: "insensitive",
                        },
                    },
                    {
                        mssv: {
                            contains: "SV0001",
                            mode: "insensitive",
                        },
                    },
                    {
                        mscb: {
                            contains: "SV0001",
                            mode: "insensitive",
                        },
                    },
                ],
            },
        });
    });

    it("bổ sung ID khi tìm kiếm tên tiếng Việt không dấu", async () => {
        mocks.findUserIdsByVietnameseName.mockResolvedValueOnce(
            ["user-nguyen"],
        );

        await listUsers({
            q: "Nguyen",
            role: "ALL",
            page: 1,
        });

        expect(
            mocks.findUserIdsByVietnameseName,
        ).toHaveBeenCalledWith("Nguyen");

        expect(mocks.count).toHaveBeenCalledWith({
            where: {
                OR: [
                    {
                        name: {
                            contains: "Nguyen",
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: "Nguyen",
                            mode: "insensitive",
                        },
                    },
                    {
                        mssv: {
                            contains: "Nguyen",
                            mode: "insensitive",
                        },
                    },
                    {
                        mscb: {
                            contains: "Nguyen",
                            mode: "insensitive",
                        },
                    },
                    {
                        id: {
                            in: ["user-nguyen"],
                        },
                    },
                ],
            },
        });
    });

    it("lọc đúng vai trò sinh viên", async () => {
        await listUsers({
            q: "",
            role: "STUDENT",
            page: 1,
        });

        expect(mocks.count).toHaveBeenCalledWith({
            where: {
                role: "STUDENT",
            },
        });
    });

    it("phân trang đúng khi chuyển sang trang 2", async () => {
        await listUsers({
            q: "",
            role: "ALL",
            page: 2,
        });

        expect(mocks.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {},
                skip: 10,
                take: 10,
            }),
        );
    });

    it("không xem ký tự % và _ là wildcard tìm kiếm", async () => {
        await listUsers({
            q: "SV_001%",
            role: "ALL",
            page: 1,
        });

        expect(mocks.count).toHaveBeenCalledWith({
            where: {
                OR: [
                    {
                        name: {
                            contains: "SV\\_001\\%",
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: "SV\\_001\\%",
                            mode: "insensitive",
                        },
                    },
                    {
                        mssv: {
                            contains: "SV\\_001\\%",
                            mode: "insensitive",
                        },
                    },
                    {
                        mscb: {
                            contains: "SV\\_001\\%",
                            mode: "insensitive",
                        },
                    },
                ],
            },
        });
    });
});

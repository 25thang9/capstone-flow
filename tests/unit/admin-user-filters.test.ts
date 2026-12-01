
import { describe, expect, it } from "vitest";

import {
    parseUserFilters,
    userFilterParams,
} from "@/features/users/filters";

describe("Bộ lọc người dùng ADMIN", () => {
    it("Sử dụng giá trị mặc định khi URL không có tham số", () => {
        expect(parseUserFilters({})).toEqual({
            q: "",
            role: "ALL",
            page: 1,
        });
    });

    it("Đọc đúng từ khóa, vai trò và trang", () => {
        expect(
            parseUserFilters({
                q: "  Nguyễn Văn An  ",
                role: "STUDENT",
                page: "2",
            })
        ).toEqual({
            q: "Nguyễn Văn An",
            role: "STUDENT",
            page: 2,
        });
    });

    it("Chấp nhận vai trò giảng viên", () => {
        const filters = parseUserFilters({
            role: "LECTURER",
        });

        expect(filters.role).toBe("LECTURER");
    });

    it("Bỏ qua vai trò không hợp lệ", () => {
        const filters = parseUserFilters({
            role: "INVALID",
        });

        expect(filters.role).toBe("ALL");
    });

    it("Giới hạn từ khóa tìm kiếm tối đa 100 ký tự", () => {
        const filters = parseUserFilters({
            q: "a".repeat(200),
        });

        expect(filters.q).toHaveLength(100);
    });

    it("Giữ bộ lọc khi chuyển trang", () => {
        const filters = parseUserFilters({
            q: "Lan",
            role: "STUDENT",
            page: "1",
        });

        expect(userFilterParams(filters, 3)).toEqual({
            q: "Lan",
            role: "STUDENT",
            page: 3,
        });
    });

    it("Bỏ vai trò mặc định khi tạo tham số URL", () => {
        const filters = parseUserFilters({});

        expect(userFilterParams(filters)).toEqual({
            q: "",
            role: "",
            page: 1,
        });
    });
});

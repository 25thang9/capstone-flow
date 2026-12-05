
import { describe, expect, it } from "vitest";

import { checkCanChangeRole } from "@/features/users/rules";

describe("ADMIN - Quy tắc đổi vai trò", () => {
    it("không cho ADMIN tự đổi vai trò", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "admin-1",
                role: "ADMIN",
                topicCount: 0,
            },
            nextRole: "STUDENT",
        });

        expect(result).toBe("SELF");
    });

    it("không cho chọn lại vai trò hiện tại", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "student-1",
                role: "STUDENT",
                topicCount: 0,
            },
            nextRole: "STUDENT",
        });

        expect(result).toBe("SAME_ROLE");
    });

    it("chặn đổi giảng viên có đề tài thành sinh viên", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "lecturer-1",
                role: "LECTURER",
                topicCount: 2,
            },
            nextRole: "STUDENT",
        });

        expect(result).toBe("HAS_TOPICS");
    });

    it("chặn đổi giảng viên có đề tài thành ADMIN", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "lecturer-1",
                role: "LECTURER",
                topicCount: 1,
            },
            nextRole: "ADMIN",
        });

        expect(result).toBe("HAS_TOPICS");
    });

    it("cho phép đổi giảng viên không có đề tài", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "lecturer-1",
                role: "LECTURER",
                topicCount: 0,
            },
            nextRole: "STUDENT",
        });

        expect(result).toBeNull();
    });

    it("cho phép đổi sinh viên thành giảng viên", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "student-1",
                role: "STUDENT",
                topicCount: 0,
            },
            nextRole: "LECTURER",
        });

        expect(result).toBeNull();
    });

    it("cho phép đổi vai trò tài khoản khác thành ADMIN", () => {
        const result = checkCanChangeRole({
            actorId: "admin-1",
            target: {
                id: "student-1",
                role: "STUDENT",
                topicCount: 0,
            },
            nextRole: "ADMIN",
        });

        expect(result).toBeNull();
    });
});

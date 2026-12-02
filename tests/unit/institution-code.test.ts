
import { describe, expect, it } from "vitest";

import { institutionCodeSchema } from "@/features/users/schema";

describe("institutionCodeSchema", () => {
    it("giữ số 0 ở đầu mã sinh viên", () => {
        expect(
            institutionCodeSchema.parse(" 00123456 "),
        ).toBe("00123456");
    });

    it("chấp nhận mã giảng viên có chữ và dấu gạch", () => {
        expect(
            institutionCodeSchema.parse(" GV-DEMO-001 "),
        ).toBe("GV-DEMO-001");
    });

    it("chuyển chữ thường thành chữ hoa", () => {
        expect(
            institutionCodeSchema.parse(" gv0001 "),
        ).toBe("GV0001");
    });

    it("cho phép xóa mã bằng cách bỏ trống", () => {
        expect(
            institutionCodeSchema.parse("   "),
        ).toBeNull();
    });

    it("từ chối mã chứa khoảng trắng hoặc ký tự lạ", () => {
        expect(
            institutionCodeSchema.safeParse("GV 001").success,
        ).toBe(false);

        expect(
            institutionCodeSchema.safeParse("a@b").success,
        ).toBe(false);
    });

    it("giới hạn mã số tối đa 30 ký tự", () => {
        expect(
            institutionCodeSchema.safeParse(
                "A".repeat(31),
            ).success,
        ).toBe(false);
    });
});

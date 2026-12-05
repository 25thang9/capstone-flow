
import { describe, expect, it } from "vitest";

import { catalogNameSchema } from "@/features/catalog/schema";

describe("Catalog name validation", () => {
    it("chấp nhận tên bộ môn hợp lệ", () => {
        const result = catalogNameSchema.safeParse({
            name: "Vật lý Tin học",
        });

        expect(result.success).toBe(true);
    });

    it("chấp nhận tên thẻ hợp lệ", () => {
        const result = catalogNameSchema.safeParse({
            name: "Machine Learning",
        });

        expect(result.success).toBe(true);
    });

    it("tự loại bỏ khoảng trắng đầu và cuối", () => {
        const result = catalogNameSchema.safeParse({
            name: "  Công nghệ thông tin  ",
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.name).toBe(
                "Công nghệ thông tin",
            );
        }
    });

    it("không chấp nhận tên dưới 2 ký tự", () => {
        const result = catalogNameSchema.safeParse({
            name: "A",
        });

        expect(result.success).toBe(false);
    });

    it("không chấp nhận tên quá 60 ký tự", () => {
        const result = catalogNameSchema.safeParse({
            name: "A".repeat(61),
        });

        expect(result.success).toBe(false);
    });

    it("chấp nhận tên có đúng 60 ký tự", () => {
        const result = catalogNameSchema.safeParse({
            name: "A".repeat(60),
        });

        expect(result.success).toBe(true);
    });

    it("không chấp nhận tên không tạo được slug", () => {
        const result = catalogNameSchema.safeParse({
            name: "!!!",
        });

        expect(result.success).toBe(false);
    });
});

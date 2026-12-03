import { describe, expect, it } from "vitest";

import { registrationSchema } from "@/features/registrations/schema";

const validRegistration = {
  studentCode: "12345678",
  className: "CNTT01",
  phone: "0912345678",
  message: "",
};

describe("registrationSchema", () => {
  it("chấp nhận lớp và số điện thoại hợp lệ", () => {
    expect(registrationSchema.safeParse(validRegistration).success).toBe(true);
  });

  it("chỉ chấp nhận MSSV sinh viên gồm đúng 8 chữ số", () => {
    for (const studentCode of ["123456", "ABC123", "123456789", "1234AB78"]) {
      const result = registrationSchema.safeParse({ ...validRegistration, studentCode });
      expect(result.success).toBe(false);
    }
  });

  it("bắt buộc sinh viên nhập lớp", () => {
    const result = registrationSchema.safeParse({ ...validRegistration, className: "  " });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === "className")).toBe(true);
    }
  });

  it("bắt buộc sinh viên nhập số điện thoại hợp lệ", () => {
    const result = registrationSchema.safeParse({ ...validRegistration, phone: "" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === "phone")).toBe(true);
    }
  });
});

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { signUpSchema } from "@/features/auth/schema";

const valid = {
  name: "Nguyễn Văn An",
  email: "student@vanlanguni.edu.vn",
  mssv: "22130116",
  password: "MatKhau123!",
  confirmPassword: "MatKhau123!",
};

describe("đăng ký tài khoản sinh viên – MSSV", () => {
  it("chuẩn hóa và chấp nhận MSSV gồm đúng 8 chữ số", () => {
    expect(signUpSchema.parse({ ...valid, mssv: " 22130116 " }).mssv).toBe("22130116");
  });

  it("từ chối MSSV trống, có chữ hoặc không đủ 8 chữ số", () => {
    for (const mssv of ["", "2213abcd", "2213011", "221301160"]) {
      expect(signUpSchema.safeParse({ ...valid, mssv }).success).toBe(false);
    }
  });

  it("trả lỗi rõ ràng cho MSSV không hợp lệ", () => {
    const result = signUpSchema.safeParse({ ...valid, mssv: "abc" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(z.flattenError(result.error).fieldErrors.mssv).toContain("Mã số sinh viên gồm đúng 8 chữ số.");
  });
});

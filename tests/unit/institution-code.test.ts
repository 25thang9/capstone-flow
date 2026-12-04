import { describe, expect, it } from "vitest";

import {
  institutionCodeSchema,
  lecturerInstitutionCodeSchema,
  studentInstitutionCodeSchema,
} from "@/features/users/schema";

describe("institutionCodeSchema", () => {
  it("chấp nhận MSSV sinh viên gồm đúng 8 chữ số", () => {
    expect(studentInstitutionCodeSchema.parse("00123456")).toBe("00123456");
  });

  it("từ chối MSSV sinh viên không đủ 8 chữ số", () => {
    expect(studentInstitutionCodeSchema.safeParse("1234").success).toBe(false);
    expect(studentInstitutionCodeSchema.safeParse("123456789").success).toBe(false);
  });

  it("chấp nhận mã giảng viên gồm đúng 4 chữ số", () => {
    expect(lecturerInstitutionCodeSchema.parse("0123")).toBe("0123");
  });

  it("từ chối mã giảng viên không đủ 4 chữ số", () => {
    expect(lecturerInstitutionCodeSchema.safeParse("GV01").success).toBe(false);
    expect(lecturerInstitutionCodeSchema.safeParse("123").success).toBe(false);
  });

  it("giữ mã số khi mã thuộc một trong hai định dạng hợp lệ", () => {
    expect(institutionCodeSchema.parse("12345678")).toBe("12345678");
    expect(institutionCodeSchema.parse("1234")).toBe("1234");
  });
});

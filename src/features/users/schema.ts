
import { z } from "zod";

/**
 * Kiểm tra mã số sinh viên hoặc giảng viên
 * do Quản trị khoa (ADMIN) nhập.
 */
export const institutionCodeSchema = z
    .string()
    .trim()
    .toUpperCase()
    .max(30, "Mã số tối đa 30 ký tự.")
    .refine(
        (value) =>
            value === "" || /^[A-Z0-9_-]+$/.test(value),
        "Mã số chỉ gồm chữ cái, chữ số, dấu gạch ngang hoặc gạch dưới.",
    )
    .transform((value) => (value === "" ? null : value));

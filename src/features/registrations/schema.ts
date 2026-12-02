import { z } from "zod";

const optionalText = (max: number, label: string) => 
    z
        .string()
        .trim()
        .max(max, `${label} tối đa ${max} ký tự`)
        .transform((value) => (value === "" ? null : value));

export const registrationSchema = z.object({
    studentCode: z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9]{6,12}$/, "MSSV gồm 8 chữ số viết liền."),
    className: z
        .string()
        .trim()
        .min(1, "Hãy nhập lớp.")
        .max(50, "Lớp tối đa 50 ký tự."),
    phone: z
        .string()
        .trim()
        .regex(/^0\d{9}$/, "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0."),
    message: optionalText(1000, "Giới thiệu đôi nét về bản thân"),
});
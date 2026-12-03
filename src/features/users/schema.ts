import { z } from "zod";

export const studentInstitutionCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{8}$/, "Mã sinh viên gồm đúng 8 chữ số.");

export const lecturerInstitutionCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{4}$/, "Mã giảng viên gồm đúng 4 chữ số.");

export const institutionCodeSchema = z.union([
  studentInstitutionCodeSchema,
  lecturerInstitutionCodeSchema,
]);

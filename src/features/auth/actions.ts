"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

import { type ActionState, failure, validationFailure } from "@/lib/action-state";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { homePathFor, safeRedirectPath } from "@/lib/roles";

import { signInSchema, signUpSchema } from "./schema";

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);

  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) return failure("Email hoặc mật khẩu không đúng.", formData);
    throw error;
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { role: true },
  });
  redirect(safeRedirectPath(formData.get("next"), homePathFor(user?.role ?? "STUDENT")));
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    mssv: String(formData.get("mssv") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);
  const { name, email, mssv, password } = parsed.data;

  const existingStudent = await prisma.user.findUnique({
    where: { mssv },
    select: { id: true },
  });
  if (existingStudent) {
    return {
      status: "error",
      message: "Mã số sinh viên này đã được đăng ký.",
      fieldErrors: { mssv: ["Mã số sinh viên này đã được sử dụng cho một tài khoản khác."] },
      values: { name, email, mssv },
    };
  }

  try {
    await auth.api.signUpEmail({ body: { name, email, password }, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) {
      const taken = error.status === "UNPROCESSABLE_ENTITY" || /exist/i.test(error.message);
      return taken
        ? {
            status: "error",
            message: "Email này đã được đăng ký.",
            fieldErrors: { email: ["Email này đã được đăng ký. Hãy đăng nhập."] },
            values: { name, email, mssv },
          }
        : failure("Không tạo được tài khoản. Vui lòng thử lại.", formData);
    }
    throw error;
  }

  try {
    await prisma.user.update({
      where: { email },
      data: { mssv },
      select: { id: true },
    });
  } catch {
    await prisma.user.deleteMany({ where: { email } });
    return {
      status: "error",
      message: "Không lưu được mã số sinh viên. Vui lòng thử lại.",
      fieldErrors: { mssv: ["Mã số sinh viên chưa thể gắn với tài khoản."] },
      values: { name, email, mssv },
    };
  }

  redirect(safeRedirectPath(formData.get("next"), "/topics"));
}

export async function signOutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}

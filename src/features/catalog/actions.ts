
"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import {
    type ActionState,
    failure,
    success,
    validationFailure,
} from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/text";

import {
    CATALOG_LABEL,
    type CatalogKind,
    catalogNameSchema,
} from "./schema";

function isDuplicateError(error: unknown): boolean {
    return (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
    );
}

function duplicateNameState(
    kind: CatalogKind,
    name: string,
): ActionState {
    const message = `Đã có ${CATALOG_LABEL[kind]} trùng tên.`;

    return {
        status: "error",
        message,
        fieldErrors: {
            name: [message],
        },
        values: {
            name,
        },
    };
}

function parseName(formData: FormData) {
    return catalogNameSchema.safeParse({
        name: String(formData.get("name") ?? ""),
    });
}

// Thêm bộ môn hoặc thẻ.
export async function createCatalogItemAction(
    kind: CatalogKind,
    _previousState: ActionState,
    formData: FormData,
): Promise<ActionState> {
    await requireRole("ADMIN");

    const parsed = parseName(formData);

    if (!parsed.success) {
        return validationFailure(parsed.error, formData);
    }

    const data = {
        name: parsed.data.name,
        slug: slugify(parsed.data.name),
    };

    try {
        if (kind === "department") {
            await prisma.department.create({ data });
        } else {
            await prisma.tag.create({ data });
        }
    } catch (error) {
        if (isDuplicateError(error)) {
            return duplicateNameState(kind, data.name);
        }

        throw error;
    }

    revalidatePath("/", "layout");

    return success(
        `Đã thêm ${CATALOG_LABEL[kind]} “${data.name}”.`,
    );
}

// Đổi tên bộ môn hoặc thẻ.
export async function renameCatalogItemAction(
    kind: CatalogKind,
    id: string,
    _previousState: ActionState,
    formData: FormData,
): Promise<ActionState> {
    await requireRole("ADMIN");

    const parsed = parseName(formData);

    if (!parsed.success) {
        return validationFailure(parsed.error, formData);
    }

    const data = {
        name: parsed.data.name,
        slug: slugify(parsed.data.name),
    };

    try {
        const result =
            kind === "department"
                ? await prisma.department.updateMany({
                    where: { id },
                    data,
                })
                : await prisma.tag.updateMany({
                    where: { id },
                    data,
                });

        if (result.count === 0) {
            return failure(
                `Không tìm thấy ${CATALOG_LABEL[kind]}.`,
                formData,
            );
        }
    } catch (error) {
        if (isDuplicateError(error)) {
            return duplicateNameState(kind, data.name);
        }

        throw error;
    }

    revalidatePath("/", "layout");

    return success("Đã đổi tên.");
}

// Xóa bộ môn hoặc thẻ.
export async function deleteCatalogItemAction(
    kind: CatalogKind,
    id: string,
): Promise<ActionState> {
    await requireRole("ADMIN");

    if (kind === "department") {
        const result = await prisma.department.deleteMany({
            where: {
                id,
                topics: {
                    none: {},
                },
            },
        });

        if (result.count === 0) {
            return failure(
                "Không thể xoá bộ môn đang có đề tài hoặc không tồn tại.",
            );
        }
    } else {
        const result = await prisma.tag.deleteMany({
            where: { id },
        });

        if (result.count === 0) {
            return failure("Không tìm thấy thẻ.");
        }
    }

    revalidatePath("/", "layout");

    return success(`Đã xoá ${CATALOG_LABEL[kind]}.`);
}

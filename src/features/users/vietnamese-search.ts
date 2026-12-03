
import { prisma } from "@/lib/prisma";

/**
 * Bảng chuyển ký tự tiếng Việt có dấu
 * thành chữ cái không dấu trong PostgreSQL.
 */
const VIETNAMESE_CHARACTERS = [
    ["a", "àáảãạăằắẳẵặâầấẩẫậ"],
    ["e", "èéẻẽẹêềếểễệ"],
    ["i", "ìíỉĩị"],
    ["o", "òóỏõọôồốổỗộơờớởỡợ"],
    ["u", "ùúủũụưừứửữự"],
    ["y", "ỳýỷỹỵ"],
    ["d", "đ"],
] as const;

const charactersWithAccents = VIETNAMESE_CHARACTERS
    .map(([, characters]) => characters)
    .join("");

const charactersWithoutAccents = VIETNAMESE_CHARACTERS
    .map(([letter, characters]) =>
        letter.repeat(characters.length),
    )
    .join("");

/**
 * Chuẩn hóa từ khóa tìm kiếm:
 * " Nguyễn " -> "nguyen"
 */
export function normalizeVietnameseText(
    value: string,
): string {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replace(/đ/g, "d");
}

/**
 * Tìm ID người dùng có họ tên khớp
 * với từ khóa không dấu.
 */
export async function findUserIdsByVietnameseName(
    keyword: string,
): Promise<string[]> {
    const normalizedKeyword =
        normalizeVietnameseText(keyword);

    if (!normalizedKeyword) {
        return [];
    }

    const users = await prisma.$queryRaw<
        Array<{ id: string }>
    >`
    SELECT "id"
    FROM "user"
    WHERE strpos(
      translate(
        lower("name"),
        ${charactersWithAccents},
        ${charactersWithoutAccents}
      ),
      ${normalizedKeyword}
    ) > 0
  `;

    return users.map((user) => user.id);
}

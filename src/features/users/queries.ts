
import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { requireRole } from "@/lib/dal";
import { paginate } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";

import type { UserFilters } from "./filters";
import { findUserIdsByVietnameseName } from "./vietnamese-search";

/** Danh sách người dùng dành cho quản trị khoa. */
export async function listUsers(
    filters: UserFilters,
    pageSize = 10
) {
    await requireRole("ADMIN");


    const escapedQuery = filters.q.replace(
        /[\\%_]/g,
        "\\$&"
    );

    const contains = {
        contains: escapedQuery,
        mode: "insensitive",
    } as const;

    const matchedNameIds = filters.q
        ? await findUserIdsByVietnameseName(filters.q)
        : [];

    const where: Prisma.UserWhereInput = {
        ...(filters.role !== "ALL"
            ? { role: filters.role }
            : {}),

        ...(filters.q
            ? {

                OR: [
                    { name: contains },
                    { email: contains },
                    { institutionCode: contains },
                    ...(matchedNameIds.length > 0
                        ? [{ id: { in: matchedNameIds } }]
                        : []),
                ],

            }
            : {}),
    };

    const total = await prisma.user.count({ where });

    const pagination = paginate(
        total,
        filters.page,
        pageSize
    );

    const users = await prisma.user.findMany({
        where,

        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],

        skip: pagination.skip,
        take: pagination.pageSize,


        select: {
            id: true,
            name: true,
            email: true,
            institutionCode: true,
            role: true,
            createdAt: true,


            _count: {
                select: {
                    topics: true,
                    registrations: true,
                },
            },
        },
    });

    return { users, pagination };
}

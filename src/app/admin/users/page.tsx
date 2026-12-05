import { UsersIcon } from "lucide-react";
import { Suspense } from "react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationNav } from "@/components/shared/pagination-nav";
import { AdminUserFiltersForm } from "@/features/users/components/admin-user-filters-form";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    parseUserFilters,
    userFilterParams,
} from "@/features/users/filters";
import { listUsers } from "@/features/users/queries";
import { requireRole } from "@/lib/dal";
import { ROLE_LABEL } from "@/lib/roles";
import { formatDate } from "@/lib/text";
import { changeRoleAction } from "@/features/users/actions";
import { RoleForm } from "@/features/users/components/role-form";

export const metadata: Metadata = {
    title: "Người dùng",
};

export default function AdminUsersPage({
    searchParams,
}: PageProps<"/admin/users">) {
    return (
        <>
            <PageHeader
                title="Người dùng"
                description="Tài khoản mới mặc định là sinh viên. Cấp vai trò giảng viên cho tài khoản của thầy cô tại đây."
            />

            <Suspense
                fallback={<Skeleton className="h-96 w-full" />}
            >
                <Users searchParams={searchParams} />
            </Suspense>
        </>
    );
}

async function Users({
    searchParams,
}: Pick<PageProps<"/admin/users">, "searchParams">) {
    const admin = await requireRole("ADMIN");
    const filters = parseUserFilters(await searchParams);
    const { users, pagination } = await listUsers(filters);

    return (
        <>

            <AdminUserFiltersForm />

            {users.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        icon={UsersIcon}
                        title="Không có người dùng khớp bộ lọc"
                    />
                </div>
            ) : (
                <div className="mt-6 overflow-x-auto rounded-lg border bg-card">
                    <Table className="min-w-[52rem]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Người dùng</TableHead>
                                <TableHead>Mã số</TableHead>
                                <TableHead className="text-right">
                                    Đề tài
                                </TableHead>
                                <TableHead className="text-right">
                                    Đăng ký
                                </TableHead>
                                <TableHead>Ngày tạo</TableHead>
                                <TableHead>Vai trò</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <p className="font-medium">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </TableCell>

                                    <TableCell>
                                        {user.role === "STUDENT"
                                            ? (user.mssv ?? "—")
                                            : user.role === "LECTURER"
                                                ? (user.mscb ?? "—")
                                                : "—"}
                                    </TableCell>


                                    <TableCell className="text-right tabular-nums">
                                        {user._count.topics}
                                    </TableCell>

                                    <TableCell className="text-right tabular-nums">
                                        {user._count.registrations}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(user.createdAt)}
                                    </TableCell>

                                    <TableCell>
                                        {user.id === admin.id ? (
                                            <span className="text-sm">
                                                {ROLE_LABEL[user.role]} (bạn)
                                            </span>
                                        ) : (
                                            <RoleForm
                                                action={changeRoleAction.bind(null, user.id)}
                                                userName={user.name}
                                                currentRole={user.role}
                                            />
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <PaginationNav
                pagination={pagination}
                pathname="/admin/users"
                params={userFilterParams(filters)}
            />
        </>
    );
}

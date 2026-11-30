
"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "lucide-react";

import { FilterForm } from "@/components/shared/filter-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { Role } from "@/generated/prisma/enums";
import { ROLE_LABEL } from "@/lib/roles";

export function AdminUserFiltersForm() {
    const searchParams = useSearchParams();

    const q = searchParams.get("q") ?? "";
    const roleParam = searchParams.get("role") ?? "ALL";

    const role = Object.values(Role).includes(roleParam as Role)
        ? roleParam
        : "ALL";

    const searchRef = useRef<HTMLInputElement>(null);
    const roleRef = useRef<HTMLSelectElement>(null);

    useEffect(() => {
        if (
            searchRef.current &&
            searchRef.current.value !== q
        ) {
            searchRef.current.value = q;
        }

        if (
            roleRef.current &&
            roleRef.current.value !== role
        ) {
            roleRef.current.value = role;
        }
    }, [q, role]);

    return (
        <FilterForm
            pathname="/admin/users"
            defaults={{ role: "ALL" }}
            className="flex flex-wrap items-end gap-3"
        >
            <div className="grid min-w-56 flex-1 gap-1.5 sm:max-w-sm">
                <Label htmlFor="user-q">
                    Họ tên, email hoặc mã số
                </Label>

                <Input
                    ref={searchRef}
                    id="user-q"
                    name="q"
                    type="search"
                    defaultValue={q}
                    maxLength={100}
                />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="user-role">Vai trò</Label>

                <NativeSelect
                    ref={roleRef}
                    id="user-role"
                    name="role"
                    defaultValue={role}
                >
                    <NativeSelectOption value="ALL">
                        Tất cả
                    </NativeSelectOption>

                    {Object.values(Role).map((value) => (
                        <NativeSelectOption
                            key={value}
                            value={value}
                        >
                            {ROLE_LABEL[value]}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            <Button type="submit" variant="outline">
                <SearchIcon aria-hidden="true" />
                Lọc
            </Button>
        </FilterForm>
    );
}

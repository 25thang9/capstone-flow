
"use client";

import { useActionState } from "react";

import { useSuccessToast } from "@/components/shared/form-helpers";
import { SubmitButton } from "@/components/shared/submit-button";
import { Input } from "@/components/ui/input";
import { type ActionState, idleState } from "@/lib/action-state";

type InstitutionCodeFormProps = {
    action: (
        state: ActionState,
        formData: FormData,
    ) => Promise<ActionState>;
    userName: string;
    currentCode: string | null;
};

/** ADMIN xem và chỉnh sửa mã số sinh viên/giảng viên. */
export function InstitutionCodeForm({
    action,
    userName,
    currentCode,
}: InstitutionCodeFormProps) {
    const [state, formAction] = useActionState(
        action,
        idleState,
    );

    useSuccessToast(state);

    return (
        <form action={formAction}>
            <div className="flex items-center gap-2">
                <Input
                    name="institutionCode"
                    type="text"
                    aria-label={`Mã số của ${userName}`}
                    aria-invalid={state.status === "error"}
                    defaultValue={currentCode ?? ""}
                    placeholder="Chưa có mã"
                    maxLength={30}
                    className="h-8 w-32 font-mono text-xs"
                    autoComplete="off"
                />

                <SubmitButton
                    variant="outline"
                    size="sm"
                    pendingLabel="Đang lưu…"
                >
                    Lưu
                </SubmitButton>
            </div>

            {state.status === "error" ? (
                <p
                    role="alert"
                    className="mt-1 max-w-64 text-xs whitespace-normal text-destructive"
                >
                    {state.message}
                </p>
            ) : null}
        </form>
    );
}

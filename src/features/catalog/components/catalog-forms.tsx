
"use client";

import { useActionState, useState } from "react";
import { PlusIcon } from "lucide-react";

import { controlProps } from "@/components/shared/form-field";
import {
    FormError,
    fieldState,
    useSuccessToast,
} from "@/components/shared/form-helpers";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    type ActionState,
    idleState,
} from "@/lib/action-state";

type FormAction = (
    state: ActionState,
    formData: FormData,
) => Promise<ActionState>;

type CatalogAddFormProps = {
    action: FormAction;
    label: string;
    inputId: string;
};

export function CatalogAddForm({
    action,
    label,
    inputId,
}: CatalogAddFormProps) {
    const [state, formAction] = useActionState(
        action,
        idleState,
    );

    useSuccessToast(state);

    const nameField = fieldState(state, "name");

    return (
        <form action={formAction} noValidate>
            <Label htmlFor={inputId}>{label}</Label>

            <div className="mt-1.5 flex gap-2">
                <Input
                    name="name"
                    defaultValue={nameField.value ?? ""}
                    maxLength={60}
                    autoComplete="off"
                    {...controlProps(inputId, {
                        error: nameField.error,
                        required: true,
                    })}
                />

                <SubmitButton pendingLabel="Đang thêm…">
                    <PlusIcon aria-hidden="true" />
                    Thêm
                </SubmitButton>
            </div>

            {nameField.error ? (
                <FieldError
                    id={`${inputId}-error`}
                    className="mt-1.5"
                >
                    {nameField.error}
                </FieldError>
            ) : null}

            <div className="mt-2 empty:hidden">
                <FormError state={state} />
            </div>
        </form>
    );
}

type CatalogRenameDialogProps = {
    action: FormAction;
    currentName: string;
};

export function CatalogRenameDialog({
    action,
    currentName,
}: CatalogRenameDialogProps) {
    const [open, setOpen] = useState(false);

    const [state, formAction] = useActionState(
        action,
        idleState,
    );

    useSuccessToast(state, () => setOpen(false));

    const nameField = fieldState(state, "name");
    const inputId = "rename-input";

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Đổi tên ${currentName}`}
                >
                    Đổi tên
                </Button>
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Đổi tên</DialogTitle>

                    <DialogDescription>
                        Tên mới áp dụng cho mọi đề tài
                        đang dùng “{currentName}”.
                    </DialogDescription>
                </DialogHeader>

                <form
                    action={formAction}
                    noValidate
                    className="grid gap-4"
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor={inputId}>
                            Tên mới
                        </Label>

                        <Input
                            name="name"
                            defaultValue={
                                nameField.value ??
                                currentName
                            }
                            maxLength={60}
                            autoComplete="off"
                            {...controlProps(inputId, {
                                error: nameField.error,
                                required: true,
                            })}
                        />

                        {nameField.error ? (
                            <FieldError
                                id={`${inputId}-error`}
                            >
                                {nameField.error}
                            </FieldError>
                        ) : null}
                    </div>

                    <FormError state={state} />

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                            >
                                Huỷ
                            </Button>
                        </DialogClose>

                        <SubmitButton pendingLabel="Đang lưu…">
                            Lưu
                        </SubmitButton>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

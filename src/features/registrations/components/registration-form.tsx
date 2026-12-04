"use client";

import { useActionState, useRef } from "react";

import { FormField, controlProps } from "@/components/shared/form-field";
import {
  fieldState,
  FormError,
  useFocusFirstInvalid,
  useSuccessToast,
} from "@/components/shared/form-helpers";
import { SubmitButton } from "@/components/shared/submit-button";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ActionState, idleState } from "@/lib/action-state";

type RegistrationFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  mssv?: string | null;
};

export function RegistrationForm({ action, mssv }: RegistrationFormProps) {
  const [state, formAction] = useActionState(action, idleState);
  const formRef = useRef<HTMLFormElement>(null);

  useSuccessToast(state);
  useFocusFirstInvalid(state, formRef);

  const studentCode = fieldState(state, "studentCode");
  const className = fieldState(state, "className");
  const phone = fieldState(state, "phone");
  const message = fieldState(state, "message");
  const messageHint = "Giới thiệu ngắn về bạn và lý do chọn đề tài. Tối đa 1000 ký tự.";

  return (
    <form ref={formRef} action={formAction} noValidate>
      <FieldGroup>
        <FormError state={state} />

        {state.status === "success" ? (
          <p role="status">{state.message}</p>
        ) : (
          <>
            <FormField id="studentCode" label="Mã số sinh viên" required error={studentCode.error}>
              <Input
                name="studentCode"
                inputMode="numeric"
                pattern="[0-9]{8}"
                maxLength={8}
                defaultValue={studentCode.value ?? mssv ?? ""}
                readOnly={Boolean(mssv)}
                className={mssv ? "read-only:cursor-not-allowed read-only:bg-muted read-only:text-muted-foreground dark:read-only:bg-muted" : undefined}
                {...controlProps("studentCode", { error: studentCode.error, required: true })}
              />
            </FormField>

            <FormField id="className" label="Lớp" required error={className.error}>
              <Input
                name="className"
                maxLength={50}
                defaultValue={className.value ?? ""}
                {...controlProps("className", { error: className.error, required: true })}
              />
            </FormField>

            <FormField id="phone" label="Số điện thoại" required error={phone.error}>
              <Input
                name="phone"
                type="tel"
                maxLength={10}
                defaultValue={phone.value ?? ""}
                {...controlProps("phone", { error: phone.error, required: true })}
              />
            </FormField>

            <FormField
              id="message"
              label="Lời nhắn cho giảng viên"
              error={message.error}
              hint={messageHint}
            >
              <Textarea
                name="message"
                rows={4}
                maxLength={1000}
                defaultValue={message.value ?? ""}
                {...controlProps("message", { error: message.error, hint: messageHint })}
              />
            </FormField>

            <SubmitButton pendingLabel="Đang gửi…" className="w-full">
              Gửi đăng ký
            </SubmitButton>
          </>
        )}
      </FieldGroup>
    </form>
  );
}
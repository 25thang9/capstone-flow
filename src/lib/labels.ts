import type { RegistrationStatus } from "@/generated/prisma/enums";
import type { Availability } from "@/features/registrations/rules";

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  OPEN: "Đang nhận",
  FULL: "Đã đủ",
  CLOSED: "Đã đóng",
};

export const REGISTRATION_STATUS_LABEL: Record<RegistrationStatus, string> = {
  PENDING: "Chờ phản hồi",
  ACCEPTED: "Đã nhận",
  REJECTED: "Từ chối",
};

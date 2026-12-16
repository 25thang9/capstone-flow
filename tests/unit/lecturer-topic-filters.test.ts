import { describe, expect, it } from "vitest";
import {
  lecturerTopicFilterParams,
  lecturerTopicWhere,
  parseLecturerTopicFilters,
} from "@/features/lecturer/topics/filters";

describe("bộ lọc danh sách đề tài giảng viên", () => {
  it("chỉ nhận trạng thái hợp lệ, cắt từ khóa 100 ký tự", () => {
    expect(parseLecturerTopicFilters({ status: "INVALID", q: "  AI  " })).toEqual({ q: "AI", status: "ALL", page: 1 });
    expect(parseLecturerTopicFilters({ status: "closed", q: "x".repeat(120) }).q).toHaveLength(100);
    expect(parseLecturerTopicFilters({ status: "closed" }).status).toBe("CLOSED");
  });
  it("xử lý page sai hoặc mảng query string an toàn", () => {
    expect(parseLecturerTopicFilters({ page: "-6", status: ["OPEN", "CLOSED"] })).toEqual({ q: "", status: "OPEN", page: 1 });
    expect(parseLecturerTopicFilters({ page: "3" }).page).toBe(3);
  });
  it("lọc luôn gắn lecturerId do server cấp, không nhận từ URL", () => {
    const filters = parseLecturerTopicFilters({ q: "  ESP32 ", status: "OPEN", lecturerId: "attacker" });
    expect(lecturerTopicWhere("lecturer-real", filters)).toEqual({
      lecturerId: "lecturer-real",
      status: "OPEN",
      title: { contains: "ESP32", mode: "insensitive" },
    });
  });
  it("URL phân trang giữ lại bộ lọc và bỏ giá trị mặc định", () => {
    const filters = parseLecturerTopicFilters({ q: "robot", status: "CLOSED", page: "2" });
    expect(lecturerTopicFilterParams(filters, 3)).toEqual({ q: "robot", status: "CLOSED", page: 3 });
    expect(lecturerTopicFilterParams(parseLecturerTopicFilters({})).status).toBe("");
  });
  it("chỉ sử dụng giá trị đầu tiên khi URL có nhiều tham số cùng tên", () => {
    expect(parseLecturerTopicFilters({ q: ["  cảm biến ", "không dùng"], status: ["open", "CLOSED"] }))
      .toEqual({ q: "cảm biến", status: "OPEN", page: 1 });
  });
  it("không thêm điều kiện tìm kiếm khi dùng bộ lọc mặc định", () => {
    expect(lecturerTopicWhere("lecturer-1", parseLecturerTopicFilters({})))
      .toEqual({ lecturerId: "lecturer-1" });
  });
  it("chỉ lọc đề tài đã đóng khi không có từ khóa", () => {
    expect(lecturerTopicWhere("lecturer-2", parseLecturerTopicFilters({ status: "CLOSED" })))
      .toEqual({ lecturerId: "lecturer-2", status: "CLOSED" });
  });
});

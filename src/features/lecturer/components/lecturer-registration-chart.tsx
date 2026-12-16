"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type RegistrationChartRow = {
  id: string;
  title: string;
  accepted: number;
  pending: number;
  rejected: number;
};

function shorten(title: string, max = 25) {
  return title.length > max ? `${title.slice(0, max - 1)}…` : title;
}

/** Biểu đồ số lượng đăng ký theo đề tài; bảng sr-only bảo đảm số liệu vẫn đọc được bằng screen reader. */
export function LecturerRegistrationChart({ data }: { data: RegistrationChartRow[] }) {
  return (
    <>
      <div className="w-full" style={{ height: Math.max(180, data.length * 48 + 70) }} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 12, bottom: 4, left: 0 }} barSize={18}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
            <YAxis
              type="category"
              dataKey="title"
              width={170}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: string) => shorten(value)}
            />
            <Tooltip />
            <Legend />
            <Bar name="Đã nhận" dataKey="accepted" stackId="registrations" fill="var(--chart-3)" isAnimationActive={false} />
            <Bar name="Chờ phản hồi" dataKey="pending" stackId="registrations" fill="var(--chart-4)" isAnimationActive={false} />
            <Bar name="Từ chối" dataKey="rejected" stackId="registrations" fill="var(--chart-5)" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Số đăng ký theo đề tài và trạng thái</caption>
        <thead><tr><th scope="col">Đề tài</th><th scope="col">Đã nhận</th><th scope="col">Chờ phản hồi</th><th scope="col">Từ chối</th></tr></thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.title}</th>
              <td>{row.accepted}</td><td>{row.pending}</td><td>{row.rejected}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

"use client";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PSBS } from "@/lib/data";
export default function BusinessChart() {
  return (
    <div className="card p-4 h-80" role="img" aria-label="Stacked bar chart of deposits and advances by bank (demo data)">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={PSBS}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="short" /><YAxis unit=" L Cr" width={70} />
          <Tooltip /><Legend />
          <Bar dataKey="deposits" stackId="a" fill="#244A73" name="Deposits" />
          <Bar dataKey="advances" stackId="a" fill="#D8A94C" name="Advances" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

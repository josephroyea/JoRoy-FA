"use client";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
export default function BusinessChart({ data }: { data: { short: string; deposits: number; advances: number }[] }) {
  return (
    <div className="card p-4 h-80" role="img" aria-label="Stacked bar chart of deposits and advances by bank">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="short" /><YAxis unit=" L Cr" width={70} /><Tooltip /><Legend />
          <Bar dataKey="deposits" stackId="a" fill="#244A73" name="Deposits (₹ lakh crore)" /><Bar dataKey="advances" stackId="a" fill="#D8A94C" name="Advances (₹ lakh crore)" /></BarChart>
      </ResponsiveContainer>
    </div>
  );
}

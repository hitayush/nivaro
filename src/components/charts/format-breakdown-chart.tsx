"use client";

import { useReducedMotion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface FormatPerformancePoint {
  format: string;
  avgEngagement: number;
}

export function FormatBreakdownChart({ data }: { data: FormatPerformancePoint[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E8E6E1" strokeDasharray="3 3" />
          <XAxis
            dataKey="format"
            tick={{ fill: "#777777", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#777777", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E6E1",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#171717",
              boxShadow: "0 8px 20px -4px rgba(23, 23, 23, 0.10)",
            }}
          />
          <Bar
            dataKey="avgEngagement"
            name="Avg Engagement"
            fill="#FF6B35"
            radius={[6, 6, 0, 0]}
            maxBarSize={44}
            isAnimationActive={!prefersReducedMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

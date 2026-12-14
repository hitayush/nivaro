"use client";

import { useReducedMotion } from "motion/react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface EngagementTrendPoint {
  date: string;
  engagementRate: number;
  benchmarkRate: number;
}

export function EngagementTrendChart({ data }: { data: EngagementTrendPoint[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E8E6E1" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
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
          <Line
            type="monotone"
            dataKey="engagementRate"
            name="Engagement Rate"
            stroke="#FF6B35"
            strokeWidth={2.25}
            dot={{ r: 3, fill: "#FF6B35", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#FF6B35" }}
            isAnimationActive={!prefersReducedMotion}
          />
          <Line
            type="monotone"
            dataKey="benchmarkRate"
            name="Prior 30d Baseline"
            stroke="#777777"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
            isAnimationActive={!prefersReducedMotion}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ChartData {
  aqi: number
  timestamp: Date
}

export default function AirQualityChart({ data }: { data: ChartData[] }) {
  const chartData = data.reverse().map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    aqi: Math.round(item.aqi),
  }))

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis dataKey="time" stroke="rgba(148,163,184,0.6)" style={{ fontSize: "12px" }} />
          <YAxis stroke="rgba(148,163,184,0.6)" style={{ fontSize: "12px" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(71,85,105,0.5)",
              borderRadius: "8px",
              color: "#e2e8f0",
            }}
          />
          <Line
            type="monotone"
            dataKey="aqi"
            stroke="#a78bfa"
            strokeWidth={3}
            dot={{ fill: "#a78bfa", r: 4 }}
            activeDot={{ r: 6 }}
            isAnimationActive={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

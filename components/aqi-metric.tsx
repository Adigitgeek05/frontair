import type React from "react"
interface AQIMetricProps {
  label: string
  value: number
  unit: string
  threshold: number
  icon: React.ReactNode
  color: string
}

export default function AQIMetric({ label, value, unit, threshold, icon, color }: AQIMetricProps) {
  const isExceeded = value > threshold
  const percentage = Math.min((value / threshold) * 100, 100)

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-300">{label}</h3>
        <div className={`${color} bg-opacity-20 p-2 rounded-lg`}>{icon}</div>
      </div>

      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">{Math.round(value * 10) / 10}</span>
          <span className="text-sm text-slate-400">{unit}</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">Threshold: {threshold}</p>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isExceeded ? "bg-red-500" : `${color} bg-opacity-80`}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isExceeded && <p className="text-xs text-red-400 mt-2 font-semibold">⚠️ Threshold Exceeded</p>}
    </div>
  )
}

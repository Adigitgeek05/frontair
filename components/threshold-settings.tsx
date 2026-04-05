"use client"

import { useState } from "react"

interface ThresholdSettingsProps {
  thresholds: Record<string, number>
  setThresholds: (thresholds: Record<string, number>) => void
}

export default function ThresholdSettings({ thresholds, setThresholds }: ThresholdSettingsProps) {
  const [localThresholds, setLocalThresholds] = useState(thresholds)

  const handleSave = () => {
    setThresholds(localThresholds)
  }

  const metrics = [
    { key: "aqi", label: "AQI", unit: "index" },
    { key: "pm25", label: "PM2.5", unit: "µg/m³" },
    { key: "pm10", label: "PM10", unit: "µg/m³" },
    { key: "no2", label: "NO₂", unit: "ppb" },
    { key: "o3", label: "O₃", unit: "ppb" },
    { key: "co2", label: "CO₂", unit: "ppm" },
  ]

  return (
    <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
      <h3 className="text-lg font-semibold mb-6 text-slate-200">Threshold Settings</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {metrics.map(({ key, label, unit }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {label} ({unit})
            </label>
            <input
              type="number"
              value={localThresholds[key as keyof typeof localThresholds]}
              onChange={(e) =>
                setLocalThresholds({
                  ...localThresholds,
                  [key]: Number.parseFloat(e.target.value),
                })
              }
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 focus:outline-none focus:border-blue-500"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
        >
          Save Thresholds
        </button>
        <button className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors">
          Reset to Defaults
        </button>
      </div>
    </div>
  )
}

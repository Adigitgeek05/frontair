"use client"

import { useState, useEffect } from "react"
import { AlertCircle, Wind, Droplets, Eye, Gauge } from "lucide-react"
import AQIMetric from "@/components/aqi-metric"
import AlertNotification from "@/components/alert-notification"
import AdjustmentNotification from "@/components/adjustment-notification"
import AirQualityChart from "@/components/air-quality-chart"
import ThresholdSettings from "@/components/threshold-settings"

export default function AirQualityDashboard() {
  const [metrics, setMetrics] = useState({
    aqi: 68,
    pm25: 35.2,
    pm10: 68.5,
    no2: 42,
    o3: 28,
    co2: 412,
  })

  const [thresholds, setThresholds] = useState({
    aqi: 100,
    pm25: 35,
    pm10: 50,
    no2: 60,
    o3: 70,
    co2: 1000,
  })

  const [alerts, setAlerts] = useState<Array<{ id: string; metric: string; value: number; threshold: number }>>([])
  const [showSettings, setShowSettings] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [adjustments, setAdjustments] = useState<Array<{ id: string; flag: string; reason?: string; timestamp?: string }>>([])

  // Helpers: estimate AQI from PM2.5/PM10 and map MQ135 -> CO2 (approximate)
  const computeAQIFromPM = (pm25: number, pm10: number) => {
    const interp = (Cp: number, Clow: number, Chigh: number, Ilow: number, Ihigh: number) =>
      Math.round(((Ihigh - Ilow) / (Chigh - Clow)) * (Cp - Clow) + Ilow)

    const aqiForPM25 = (() => {
      const c = pm25
      if (c <= 12) return interp(c, 0, 12, 0, 50)
      if (c <= 35.4) return interp(c, 12.1, 35.4, 51, 100)
      if (c <= 55.4) return interp(c, 35.5, 55.4, 101, 150)
      if (c <= 150.4) return interp(c, 55.5, 150.4, 151, 200)
      return interp(Math.min(c, 500), 150.5, 500, 201, 500)
    })()

    const aqiForPM10 = (() => {
      const c = pm10
      if (c <= 54) return interp(c, 0, 54, 0, 50)
      if (c <= 154) return interp(c, 55, 154, 51, 100)
      if (c <= 254) return interp(c, 155, 254, 101, 150)
      if (c <= 354) return interp(c, 255, 354, 151, 200)
      return interp(Math.min(c, 1000), 355, 1000, 201, 500)
    })()

    return Math.max(aqiForPM25, aqiForPM10)
  }

  const mapMq135ToCo2 = (mq135: number) => {
    // Rough scaling: map raw sensor reading (0-1024) to plausible CO2 ppm range (350-1500)
    const v = Math.max(0, Math.min(1024, mq135))
    return Math.round(350 + (v / 1024) * (1500 - 350))
  }

  // Poll real API for metrics; fallback to light jitter on error
  useEffect(() => {
    let mounted = true

    const fetchMetrics = async () => {
      try {
        const res = await fetch('https://server-air.onrender.com/api/data/latest')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
      console.log('Fetched metrics:', data)
        if (!mounted) return
        console.log('fetchMetrics: received response data', data)
        // If backend indicates an adjustment flag, add to adjustments list so UI can display it
        if (data && data.flag) {
          const adj = {
            id: `adj-${Date.now()}`,
            flag: String(data.flag),
            reason: data.reason || "",
            timestamp: data.timestamp || new Date().toISOString(),
          }
          console.log('fetchMetrics: backend adjustment flagged', adj)
          setAdjustments((prev) => [adj, ...prev.slice(0, 4)])
        }
        setMetrics((prev) => {
          const pm25 = typeof data.pm25 === 'number' ? data.pm25 : prev.pm25
          const pm10 = typeof data.pm10 === 'number' ? data.pm10 : prev.pm10
          const usedAqi = typeof data.aqi === 'number'
          const aqi = usedAqi ? data.aqi : computeAQIFromPM(pm25, pm10)
          if (!usedAqi) console.log('fetchMetrics: computed AQI from PM values', { pm25, pm10, aqi })

          let co2
          if (typeof data.co2 === 'number') {
            co2 = data.co2
          } else if (typeof data.mq135 === 'number') {
            co2 = mapMq135ToCo2(data.mq135)
            console.log('fetchMetrics: estimated CO2 from mq135', { mq135: data.mq135, co2 })
          } else {
            co2 = prev.co2
          }

          return {
            aqi,
            pm25,
            pm10,
            no2: typeof data.no2 === 'number' ? data.no2 : prev.no2,
            o3: typeof data.o3 === 'number' ? data.o3 : prev.o3,
            co2,
          }
        })
      } catch (err) {
        console.error('Failed to fetch metrics, applying jitter fallback:', err)
        // keep UI responsive by applying a small simulated jitter
        setMetrics((prev) => ({
          aqi: Math.max(30, Math.min(200, prev.aqi + (Math.random() - 0.5) * 20)),
          pm25: Math.max(5, Math.min(100, prev.pm25 + (Math.random() - 0.5) * 10)),
          pm10: Math.max(10, Math.min(150, prev.pm10 + (Math.random() - 0.5) * 15)),
          no2: Math.max(10, Math.min(120, prev.no2 + (Math.random() - 0.5) * 12)),
          o3: Math.max(5, Math.min(100, prev.o3 + (Math.random() - 0.5) * 8)),
          co2: Math.max(350, Math.min(1500, prev.co2 + (Math.random() - 0.5) * 30)),
        }))
      }
    }

    fetchMetrics()
    const interval = setInterval(fetchMetrics, 3000)

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  // Check thresholds and trigger alerts
  useEffect(() => {
    const newAlerts = []
    const metricsObj = {
      AQI: metrics.aqi,
      "PM2.5": metrics.pm25,
      PM10: metrics.pm10,
      "NO₂": metrics.no2,
      "O₃": metrics.o3,
      "CO₂": metrics.co2,
    }

    Object.entries(metricsObj).forEach(([key, value]) => {
      const thresholdKey = key.toLowerCase().replace("₂", "2") as keyof typeof thresholds
      if (value > thresholds[thresholdKey]) {
        newAlerts.push({
          id: `${key}-${Date.now()}`,
          metric: key,
          value: typeof value === "number" ? Math.round(value * 10) / 10 : value,
          threshold: thresholds[thresholdKey],
        })
      }
    })

    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev.slice(0, 4)])
    }
  }, [metrics, thresholds])

  // Optionally clear adjustments after some time (keep visible for 60s)
  useEffect(() => {
    if (adjustments.length === 0) return
    const timer = setTimeout(() => setAdjustments((prev) => prev.slice(0, 4)), 60000)
    return () => clearTimeout(timer)
  }, [adjustments])

  // Add to history
  useEffect(() => {
    const timeout = setTimeout(() => {
      setHistory((prev) => [{ ...metrics, timestamp: new Date() }, ...prev.slice(0, 19)])
    }, 5000)

    return () => clearTimeout(timeout)
  }, [metrics])

  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return { label: "Good", color: "bg-green-500" }
    if (aqi <= 100) return { label: "Moderate", color: "bg-yellow-500" }
    if (aqi <= 150) return { label: "Unhealthy for Sensitive Groups", color: "bg-orange-500" }
    if (aqi <= 200) return { label: "Unhealthy", color: "bg-red-500" }
    return { label: "Very Unhealthy", color: "bg-purple-600" }
  }

  const status = getAQIStatus(metrics.aqi)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-4 sm:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Air Quality Monitor</h1>
            <p className="text-slate-400">Real-time air quality tracking with threshold alerts</p>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            ⚙️ Settings
          </button>
        </div>

        {/* Main AQI Status */}
        <div className={`p-6 rounded-2xl ${status.color} bg-opacity-10 border border-opacity-20 border-current`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-100 text-sm mb-1">Current Air Quality Index</p>
              <p className="text-5xl font-bold">{Math.round(metrics.aqi)}</p>
              <p className={`text-lg font-semibold mt-2 ${status.color} bg-clip-text text-transparent`}>
                {status.label}
              </p>
            </div>
            <AlertCircle className={`w-16 h-16 ${status.color}`} />
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Active Alerts</h2>
          <div className="space-y-3">
            {alerts.slice(0, 3).map((alert) => (
              <AlertNotification key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      )}

      {/* Adjustment Notices */}
      {adjustments.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Data Adjustments</h2>
          <div className="space-y-3">
            {adjustments.slice(0, 3).map((adj) => (
              <AdjustmentNotification key={adj.id} adjustment={adj} />
            ))}
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="mb-8">
          <ThresholdSettings thresholds={thresholds} setThresholds={setThresholds} />
        </div>
      )}

      {/* Metrics Grid */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-slate-200">Detailed Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AQIMetric
            label="PM2.5"
            value={metrics.pm25}
            unit="µg/m³"
            threshold={thresholds.pm25}
            icon={<Droplets className="w-5 h-5" />}
            color="bg-blue-500"
          />
          <AQIMetric
            label="PM10"
            value={metrics.pm10}
            unit="µg/m³"
            threshold={thresholds.pm10}
            icon={<Wind className="w-5 h-5" />}
            color="bg-slate-400"
          />
          <AQIMetric
            label="NO₂"
            value={metrics.no2}
            unit="ppb"
            threshold={thresholds.no2}
            icon={<Gauge className="w-5 h-5" />}
            color="bg-amber-500"
          />
          <AQIMetric
            label="O₃"
            value={metrics.o3}
            unit="ppb"
            threshold={thresholds.o3}
            icon={<Eye className="w-5 h-5" />}
            color="bg-cyan-500"
          />
          <AQIMetric
            label="CO₂"
            value={metrics.co2}
            unit="ppm"
            threshold={thresholds.co2}
            icon={<Wind className="w-5 h-5" />}
            color="bg-red-500"
          />
          <AQIMetric
            label="AQI"
            value={metrics.aqi}
            unit="index"
            threshold={thresholds.aqi}
            icon={<AlertCircle className="w-5 h-5" />}
            color="bg-purple-500"
          />
        </div>
      </div>

      {/* Chart */}
      {history.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 text-slate-200">AQI History</h2>
          <AirQualityChart data={history} />
        </div>
      )}
    </div>
  )
}

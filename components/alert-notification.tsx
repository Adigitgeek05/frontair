interface Alert {
  id: string
  metric: string
  value: number
  threshold: number
}

export default function AlertNotification({ alert }: { alert: Alert }) {
  return (
    <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 p-4 rounded-lg flex items-center gap-3">
      <div className="flex-shrink-0">
        <div className="animate-pulse w-2 h-2 bg-red-500 rounded-full" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-red-400">{alert.metric} Alert</p>
        <p className="text-xs text-red-300/80">
          Current level {alert.value} exceeds threshold of {alert.threshold}
        </p>
      </div>
      <button className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded hover:bg-red-500 hover:bg-opacity-10 transition-colors">
        Dismiss
      </button>
    </div>
  )
}

interface Adjustment {
  id: string
  flag: string
  reason?: string
  timestamp?: string
}

export default function AdjustmentNotification({ adjustment }: { adjustment: Adjustment }) {
  return (
    <div className="bg-yellow-500 bg-opacity-10 border border-yellow-500 border-opacity-30 p-4 rounded-lg flex items-center gap-3">
      <div className="flex-shrink-0">
        <div className="animate-pulse w-2 h-2 bg-yellow-500 rounded-full" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-yellow-400">Data Adjustment: {adjustment.flag}</p>
        <p className="text-xs text-yellow-300/80">{adjustment.reason}</p>
        {adjustment.timestamp && (
          <p className="text-[10px] text-yellow-200/70 mt-1">{new Date(adjustment.timestamp).toLocaleString()}</p>
        )}
      </div>
      <button className="text-yellow-400 hover:text-yellow-300 text-sm px-2 py-1 rounded hover:bg-yellow-500 hover:bg-opacity-10 transition-colors">
        Dismiss
      </button>
    </div>
  )
}

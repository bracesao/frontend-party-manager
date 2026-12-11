interface LoadingStateProps {
  label: string
  compact?: boolean
}

export function LoadingState({ label, compact = false }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-3 rounded-2xl border border-[#30483e]/10 bg-[#f7f7f0] text-sm text-[#526158] ${compact ? 'px-4 py-3' : 'px-5 py-6'}`}
    >
      <span
        aria-hidden="true"
        className="size-5 shrink-0 animate-spin rounded-full border-2 border-[#b8d7bf] border-t-[#30483e]"
      />
      <span className="font-semibold">{label}</span>
    </div>
  )
}

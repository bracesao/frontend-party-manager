import { AlertTriangle, X } from 'lucide-react'
import { useCallback } from 'react'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  message: string
  confirmLabel?: string
  variant?: 'danger' | 'warning' | 'primary'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title = 'Confirmar eliminação',
  message,
  confirmLabel = 'Eliminar',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const iconTone = {
    danger: 'bg-rose-100 text-rose-700',
    warning: 'bg-amber-100 text-amber-700',
    primary: 'bg-emerald-100 text-emerald-800',
  }[variant]
  const buttonTone = {
    danger: 'bg-rose-700 hover:bg-rose-800',
    warning: 'bg-amber-700 hover:bg-amber-800',
    primary: 'bg-[#30483E] hover:bg-[#1d2d27]',
  }[variant]
  const close = useCallback(() => {
    if (open) onCancel()
  }, [onCancel, open])

  useDismissibleModal(open, close)

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-black/5 bg-white p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="flex items-start gap-4">
          <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconTone}`}>
            <AlertTriangle size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h2 id="confirm-dialog-title" className="text-lg font-extrabold text-[#20231f]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancelar"
                className="rounded-lg p-1 text-[#6b706b] hover:bg-black/5"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-2 text-sm leading-6 text-[#6b706b]">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-bold text-[#30483e] hover:bg-[#f2f0e9]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold text-white ${buttonTone}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

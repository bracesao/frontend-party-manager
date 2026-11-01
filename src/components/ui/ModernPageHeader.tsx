import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface ModernPageHeaderProps {
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  action?: ReactNode
  tone?: 'green' | 'amber' | 'blue'
}

const toneStyles = {
  green: 'from-[#263a32] via-[#30483e] to-[#426854]',
  amber: 'from-[#8a5a2b] via-[#a15c1d] to-[#c17a35]',
  blue: 'from-[#304b70] via-[#4564a4] to-[#6688c1]',
}

export function ModernPageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  action,
  tone = 'green',
}: ModernPageHeaderProps) {
  return (
    <header className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${toneStyles[tone]} px-6 py-7 text-white shadow-xl shadow-[#263a32]/10 sm:px-8 sm:py-8`}>
      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/75 backdrop-blur">
            <Icon size={14} />
            {eyebrow}
          </div>
          <h1 className="text-3xl font-extrabold tracking-[-0.05em] sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65 sm:text-base">{description}</p>
        </div>
        {action && <div className="shrink-0 [&>button]:w-full sm:[&>button]:w-auto">{action}</div>}
      </div>
      <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-48 right-24 size-96 rounded-full border border-white/10" />
    </header>
  )
}

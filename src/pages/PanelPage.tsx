import type { ReactNode } from 'react'

interface PanelPageProps {
  title: string
  description: string
  children?: ReactNode
}

export function PanelPage({ title, description, children }: PanelPageProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 border-b border-black/5 pb-6">
        <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#30483e]">
          Party manager
        </p>
        <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-[#20231f] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#6b706b]">{description}</p>
      </div>

      {children ?? (
        <div className="rounded-xl border border-black/5 bg-white p-8 shadow-sm">
          <p className="text-sm text-[#6b706b]">
            Esta área ficará disponível em breve.
          </p>
        </div>
      )}
    </div>
  )
}

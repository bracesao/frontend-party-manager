import {
  ArrowUpRight,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  Download,
  PackageCheck,
  TrendingUp,
} from 'lucide-react'

const metrics = [
  { label: 'Receita total', value: '850.000 AOA', note: '+15% este mês', icon: DollarSign, tone: 'bg-[#e6f4eb] text-[#23734b]' },
  { label: 'Reservas ativas', value: '12 eventos', note: '+3 face ao mês anterior', icon: CalendarCheck, tone: 'bg-[#e8eefb] text-[#4564a4]' },
  { label: 'Taxa de ocupação', value: '78%', note: 'Alta procura em mobiliário', icon: BarChart3, tone: 'bg-[#fff0d9] text-[#a15c1d]' },
  { label: 'Ativos no inventário', value: '145 unidades', note: '95% disponíveis', icon: PackageCheck, tone: 'bg-[#f5eafa] text-[#7d4a9c]' },
]

const bars = [38, 48, 42, 63, 54, 72, 61, 84, 76, 92, 82, 100]

export function ReportsPage() {
  return (
    <div className="modern-page mx-auto max-w-7xl space-y-8">
      <header className="relative overflow-hidden rounded-[2rem] bg-[#263a32] px-6 py-7 text-white shadow-xl shadow-[#263a32]/10 sm:px-8 sm:py-9">
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/75 backdrop-blur">
              <BarChart3 size={14} /> Análise e desempenho
            </div>
            <h1 className="text-3xl font-extrabold tracking-[-0.05em] sm:text-4xl">
              O pulso do seu negócio.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
              Transforme os dados dos seus eventos em decisões mais rápidas e rentáveis.
            </p>
          </div>
          <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20">
            <Download size={16} /> Exportar relatório
          </button>
        </div>
        <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 right-24 size-96 rounded-full border border-white/10" />
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#20231f]">Resumo de performance</p>
          <p className="mt-1 text-xs text-[#858a84]">Comparação com os últimos 30 dias</p>
        </div>
        <select className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#30483e] shadow-sm outline-none transition focus:border-[#30483e] sm:w-auto">
          <option>Últimos 30 dias</option>
          <option>Últimos 90 dias</option>
          <option>Este ano</option>
        </select>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, note, icon: Icon, tone }) => (
          <article key={label} className="group rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-[#263a32]/[0.06]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-[#6b706b]">{label}</p>
              <span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
            </div>
            <p className="mt-5 text-2xl font-extrabold tracking-[-0.04em] text-[#20231f]">{value}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#23734b]"><TrendingUp size={13} />{note}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.6fr)]">
        <article className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#20231f]">Receita ao longo do tempo</h2>
              <p className="mt-1 text-sm text-[#858a84]">Desempenho financeiro dos seus eventos</p>
            </div>
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-[#23734b] sm:inline-flex"><span className="size-2 rounded-full bg-[#23734b]" /> Receita</span>
          </div>
          <div className="mt-8 flex h-56 items-end gap-2 border-b border-l border-black/[0.08] px-3 sm:gap-4 sm:px-5">
            {bars.map((height, index) => (
              <div key={index} className="group flex h-full flex-1 items-end">
                <div className="relative w-full rounded-t-lg bg-gradient-to-t from-[#30483e] to-[#6e9a80] opacity-80 transition-all group-hover:opacity-100" style={{ height: `${height}%` }}>
                  <span className="absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-md bg-[#20231f] px-1.5 py-1 text-[10px] font-bold text-white group-hover:block">{Math.round(height * 8.5)}k</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between px-1 text-[10px] font-medium text-[#9a9e99] sm:px-5">
            {['Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out'].map((month) => <span key={month}>{month}</span>)}
          </div>
          <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f7f8f5] px-4 py-3">
            <span className="text-xs text-[#6b706b]">Receita gerada este período</span>
            <span className="text-sm font-extrabold text-[#20231f]">850.000 AOA</span>
          </div>
        </article>

        <article className="rounded-2xl bg-[#f8ead5] p-6 text-[#20231f] shadow-sm">
          <div className="flex items-center justify-between">
            <div className="grid size-11 place-items-center rounded-xl bg-white/70 text-[#a15c1d]"><CalendarDays size={20} /></div>
            <ArrowUpRight size={20} className="text-[#a15c1d]" />
          </div>
          <p className="mt-8 text-sm font-semibold text-[#7d5b39]">Próximo objetivo</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.04em]">Mais 4 reservas este mês</h2>
          <p className="mt-3 text-sm leading-6 text-[#7d5b39]">Está a 67% do objetivo mensal. Continue a acompanhar os leads em aberto.</p>
          <div className="mt-7 h-2 overflow-hidden rounded-full bg-[#d9bd91]"><div className="h-full w-[67%] rounded-full bg-[#a15c1d]" /></div>
          <p className="mt-2 text-right text-xs font-bold text-[#7d5b39]">8 de 12 reservas</p>
        </article>
      </section>

      <section className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 border-b border-black/[0.06] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#20231f]">Desempenho do inventário</h2>
            <p className="mt-1 text-sm text-[#858a84]">Veja quais categorias estão a gerar mais procura.</p>
          </div>
          <span className="text-xs font-semibold text-[#6b706b]">Atualizado hoje, 09:42</span>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {[
            { label: 'Mobiliário', value: 85, color: 'bg-[#30483e]' },
            { label: 'Estruturas e tendas', value: 60, color: 'bg-[#648e72]' },
            { label: 'Som e audiovisual', value: 40, color: 'bg-[#a15c1d]' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#6b706b]"><span>{label}</span><span className="text-[#20231f]">{value}%</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#eef0eb]"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="mt-7 grid gap-3 border-t border-black/[0.06] pt-5 sm:grid-cols-3">
          {[
            { label: 'Melhor categoria', value: 'Mobiliário', icon: CheckCircle2 },
            { label: 'Eventos este mês', value: '12 confirmados', icon: CalendarCheck },
            { label: 'Crescimento', value: '+15% mensal', icon: TrendingUp },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-xl bg-[#f7f8f5] p-3"><Icon size={17} className="text-[#23734b]" /><div><p className="text-[11px] text-[#858a84]">{label}</p><p className="mt-0.5 text-xs font-bold text-[#20231f]">{value}</p></div></div>
          ))}
        </div>
      </section>
    </div>
  )
}

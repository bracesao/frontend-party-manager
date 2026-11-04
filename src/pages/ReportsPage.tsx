import { BarChart3, TrendingUp, DollarSign, PackageCheck, CalendarCheck } from 'lucide-react'

export function ReportsPage() {
  return (
    <div className="space-y-8 p-6 lg:p-8 bg-[#FBF9F5] min-h-screen text-slate-800">
      <div className="border-b border-emerald-900/10 pb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
          <BarChart3 size={16} /> Análise e Desempenho
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
          Relatórios e Métricas
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Acompanhe o volume de negócios, receitas e taxa de ocupação dos equipamentos.
        </p>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Receita Total</span>
            <DollarSign className="text-emerald-800" size={20} />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950">850.000 AOA</div>
          <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
            <TrendingUp size={12} /> +15% este mês
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Reservas Ativas</span>
            <CalendarCheck className="text-emerald-800" size={20} />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950">12 Eventos</div>
          <span className="text-xs text-slate-500">Próximos 30 dias</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Taxa de Ocupação</span>
            <BarChart3 className="text-emerald-800" size={20} />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950">78%</div>
          <span className="text-xs text-emerald-700 font-semibold">Alta procura em mobiliário</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Ativos no Inventário</span>
            <PackageCheck className="text-emerald-800" size={20} />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950">145 Unidades</div>
          <span className="text-xs text-slate-500">95% disponíveis</span>
        </div>
      </div>

      {/* Gráfico Simulado / Secção Informativa */}
      <div className="bg-white p-8 rounded-2xl border border-emerald-900/10 shadow-xs space-y-6">
        <h2 className="text-lg font-bold text-emerald-950">Desempenho por Categoria de Material</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Mobiliário (Cadeiras e Mesas)</span>
              <span>85% Alugado</span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div className="bg-emerald-800 h-full rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Estruturas e Tendas</span>
              <span>60% Alugado</span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div className="bg-emerald-800 h-full rounded-full" style={{ width: '60%' }}></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Som e Audiovisual</span>
              <span>40% Alugado</span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div className="bg-emerald-800 h-full rounded-full" style={{ width: '40%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
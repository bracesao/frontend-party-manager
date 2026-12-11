import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CircleDollarSign, Package, RefreshCw, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/LoadingState'
import { getApiError, getFinancialSummary, listEvents, listMaterials, type EventRecord, type FinancialSummary, type Material } from '@/lib/api'

type MaterialWithUnits = Material & { units: { status: string }[] }
type SessionUser = { companyId: string }

function periodStart() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
}

function currency(value: number) {
  return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(value)
}

export function DashboardPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [events, setEvents] = useState<EventRecord[]>([])
  const [materials, setMaterials] = useState<MaterialWithUnits[]>([])
  const [finance, setFinance] = useState<FinancialSummary | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const refreshDashboard = useCallback(async () => {
    setRefreshing(true)
    setError('')
    const now = new Date().toISOString()
    try {
      const [eventData, materialData, financialData] = await Promise.all([
        listEvents(companyId),
        listMaterials(companyId),
        getFinancialSummary(companyId, periodStart(), now),
      ])
      setEvents(eventData)
      setMaterials(materialData)
      setFinance(financialData)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [companyId])

  useEffect(() => {
    void refreshDashboard()
    function refreshWhenVisible() {
      if (!document.hidden) void refreshDashboard()
    }
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => document.removeEventListener('visibilitychange', refreshWhenVisible)
  }, [refreshDashboard])

  const units = materials.flatMap((material) => material.units)
  const cards = [
    { label: 'Eventos', value: String(events.length), detail: 'eventos registados', icon: CalendarDays },
    { label: 'Unidades no inventário', value: String(units.length), detail: `${units.filter((unit) => unit.status === 'AVAILABLE').length} disponíveis`, icon: Package },
    { label: 'Recebido este mês', value: finance ? currency(finance.totalReceived) : '—', detail: 'pagamentos confirmados', icon: CircleDollarSign },
  ]

  return <div className="mx-auto max-w-7xl space-y-8">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#30483e]">Party Manager</p><h1 className="text-3xl font-extrabold tracking-tight text-[#20231f]">Dashboard</h1><p className="mt-2 text-sm text-[#6b706b]">Resumo atualizado a partir dos dados da empresa.</p></div><Button type="button" variant="outline" isLoading={loading || refreshing} onClick={() => void refreshDashboard()}><RefreshCw size={16} />Atualizar</Button></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"><TriangleAlert className="mr-2 inline" size={16} />{error}</p>}
    {loading ? <LoadingState label="A carregar o painel..." /> : <>
      <section className="grid gap-4 md:grid-cols-3" aria-label="Indicadores"><>{cards.map(({ label, value, detail, icon: Icon }) => <article key={label} className="rounded-xl border border-black/5 bg-white p-5 shadow-sm"><div className="flex justify-between"><div><p className="text-sm font-semibold text-[#6b706b]">{label}</p><p className="mt-3 text-2xl font-extrabold text-[#20231f]">{value}</p></div><Icon className="text-emerald-800" /></div><p className="mt-2 text-xs text-[#858a84]">{detail}</p></article>)}</></section>
      <section className="rounded-xl border border-black/5 bg-white shadow-sm"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-lg font-extrabold text-[#20231f]">Eventos da empresa</h2><p className="mt-1 text-sm text-[#6b706b]">Lista obtida do backend.</p></div>{events.length ? <ul className="divide-y divide-black/5">{events.map((event) => <li key={event.id} className="flex items-center justify-between gap-4 px-5 py-4"><div><p className="font-bold">{event.title}</p><p className="text-xs text-slate-500">{event.status}</p></div></li>)}</ul> : <p className="px-5 py-8 text-sm text-slate-600">Ainda não existem eventos.</p>}<div className="border-t border-black/5 px-5 py-4"><Link to="/pacotes" className="text-sm font-bold text-emerald-900 hover:underline">Gerir eventos e pacotes</Link></div></section>
    </>}
  </div>
}

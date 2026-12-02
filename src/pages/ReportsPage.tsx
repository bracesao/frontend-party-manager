import { useEffect, useState } from 'react'
import { BarChart3, CircleDollarSign, Pencil, Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/LoadingState'
import { addExpense, deleteExpense, getApiError, getFinancialSummary, getFinancialTransactions, updateExpense, type FinancialSummary, type FinancialTransaction } from '@/lib/api'

type SessionUser = { companyId: string }
type ExpenseCategory = 'MATERIALS' | 'LABOR' | 'TRANSPORT' | 'RENTAL' | 'OTHER'
type ExpenseMethod = 'CASH' | 'BANK_TRANSFER' | 'MULTICAIXA_EXPRESS'
const dateRange = () => {
  const endDate = new Date().toISOString()
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
  return { startDate: start.toISOString(), endDate }
}
const formatMoney = (amount: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(amount)
const formatDate = (date: string) => new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(date))

export function ReportsPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [busy, setBusy] = useState(false)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('MATERIALS')
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<ExpenseMethod>('CASH')
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10))
  const [editingExpense, setEditingExpense] = useState<FinancialTransaction | null>(null)

  async function loadReport() {
    setLoading(true); setError('')
    const range = dateRange()
    try {
      const [summaryData, transactionData] = await Promise.all([getFinancialSummary(companyId, range.startDate, range.endDate), getFinancialTransactions(companyId, range.startDate, range.endDate)])
      setSummary(summaryData); setTransactions(transactionData)
    } catch (err) { setError(getApiError(err)) } finally { setLoading(false) }
  }
  useEffect(() => { void loadReport() }, [companyId])

  async function createExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const expense = { description, category, amount: Number(amount), paymentMethod, expenseDate: new Date(`${expenseDate}T12:00:00`).toISOString(), reservationId: editingExpense?.reservationId ?? null }
      if (editingExpense) await updateExpense(companyId, editingExpense.id, expense)
      else await addExpense(companyId, expense)
      setModal(false); setEditingExpense(null); setDescription(''); setAmount(''); setExpenseDate(new Date().toISOString().slice(0, 10))
      await loadReport()
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function removeExpense(item: FinancialTransaction) {
    if (!window.confirm('Eliminar esta despesa?')) return
    try { await deleteExpense(companyId, item.id); await loadReport() }
    catch (err) { setError(getApiError(err)) }
  }

  function editExpense(item: FinancialTransaction) {
    setEditingExpense(item); setDescription(item.description); setAmount(String(item.amount))
    setCategory(item.category as ExpenseCategory); setPaymentMethod(item.paymentMethod as ExpenseMethod)
    setExpenseDate(item.transactionDate.slice(0, 10)); setModal(true)
  }

  const metrics = [
    { name: 'Receita confirmada', amount: summary?.totalReceived, icon: TrendingUp },
    { name: 'Despesas', amount: summary?.totalExpenses, icon: TrendingDown },
    { name: 'Fluxo líquido', amount: summary?.netFlow, icon: CircleDollarSign },
  ]

  return <div className="mx-auto max-w-7xl space-y-8 text-slate-800">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><BarChart3 size={16} />Financeiro</div><h1 className="text-3xl font-extrabold text-emerald-950">Caixa e despesas</h1><p className="mt-1 text-sm text-slate-600">Receitas confirmadas, despesas e fluxo líquido deste mês.</p></div><Button onClick={() => { setEditingExpense(null); setDescription(''); setAmount(''); setCategory('MATERIALS'); setPaymentMethod('CASH'); setExpenseDate(new Date().toISOString().slice(0, 10)); setModal(true) }} className="inline-flex items-center gap-2 bg-emerald-900 text-white"><Plus size={17} />Registar despesa</Button></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading && <LoadingState compact label="A carregar movimentos financeiros..." />}
    <section className="grid gap-4 sm:grid-cols-3">{metrics.map(({ name, amount: value, icon: Icon }) => <article key={name} className="space-y-2 rounded-2xl border border-emerald-900/10 bg-white p-6"><div className="flex items-center justify-between text-slate-500"><span className="text-xs font-bold uppercase tracking-wider">{name}</span><Icon className="text-emerald-800" size={20} /></div><p className="text-2xl font-extrabold text-emerald-950">{loading ? '…' : formatMoney(value ?? 0)}</p></article>)}</section>
    <section className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white"><header className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-emerald-950">Transações</h2></header>{transactions.length ? <div className="divide-y">{transactions.map((item) => <article key={`${item.type}-${item.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-semibold">{item.description}</p><p className="text-xs text-slate-500">{item.category} · {item.paymentMethod} · {formatDate(item.transactionDate)}</p></div><div className="flex items-center gap-3"><p className={`font-bold ${item.type === 'INCOME' ? 'text-emerald-800' : 'text-rose-700'}`}>{item.type === 'EXPENSE' ? '−' : '+'}{formatMoney(item.amount)}</p>{item.type === 'EXPENSE' && <><button type="button" onClick={() => editExpense(item)} aria-label="Editar despesa" className="text-slate-500 hover:text-emerald-800"><Pencil size={16} /></button><button type="button" onClick={() => void removeExpense(item)} aria-label="Eliminar despesa" className="text-slate-500 hover:text-rose-700"><Trash2 size={16} /></button></>}</div></article>)}</div> : <p className="p-8 text-center text-sm text-slate-600">{loading ? 'A carregar transações…' : 'Sem transações neste período.'}</p>}</section>
    {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={createExpense} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">{editingExpense ? 'Editar despesa' : 'Registar despesa'}</h2><label className="block text-sm">Descrição<input required maxLength={255} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Categoria<select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="mt-1 w-full rounded border p-2"><option value="MATERIALS">Materiais</option><option value="LABOR">Mão de obra</option><option value="TRANSPORT">Transporte</option><option value="RENTAL">Aluguer</option><option value="OTHER">Outra</option></select></label><label className="block text-sm">Valor (AOA)<input required min="1" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Método de pagamento<select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as ExpenseMethod)} className="mt-1 w-full rounded border p-2"><option value="CASH">Dinheiro</option><option value="BANK_TRANSFER">Transferência bancária</option><option value="MULTICAIXA_EXPRESS">Multicaixa Express</option></select></label><label className="block text-sm">Data<input required type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => { setModal(false); setEditingExpense(null) }}>Cancelar</Button><Button type="submit" isLoading={busy}>{editingExpense ? 'Guardar alterações' : 'Guardar despesa'}</Button></div></form></div>}
  </div>
}

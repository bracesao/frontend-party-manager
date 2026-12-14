import { useEffect, useState } from 'react'
import { CircleDollarSign, FileText, Plus, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/LoadingState'
import {
  addPayment,
  getApiError,
  issueReceipt,
  listCustomers,
  listPayments,
  listReceipts,
  listReservations,
  validatePayment,
  type Customer,
  type PaymentRecord,
  type ReceiptRecord,
  type ReservationRecord,
} from '@/lib/api'
import { openReceiptPdf } from '@/lib/receiptPdf'

type SessionUser = { companyId: string; userId: string }
const money = (amount: number) => new Intl.NumberFormat('pt-AO', {
  style: 'currency', currency: 'AOA', maximumFractionDigits: 0,
}).format(amount)

export function PaymentsPage() {
  const user = JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [receipts, setReceipts] = useState<ReceiptRecord[]>([])
  const [modal, setModal] = useState(false)
  const [reservationId, setReservationId] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentRecord['method']>('IBAN')
  const [proofReference, setProofReference] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyReceiptId, setBusyReceiptId] = useState('')
  const [busyDecisionId, setBusyDecisionId] = useState('')
  const [error, setError] = useState('')

  async function reload() {
    setLoading(true)
    try {
      const [reservationData, customerData, receiptData] = await Promise.all([
        listReservations(user.companyId),
        listCustomers(user.companyId),
        listReceipts(),
      ])
      const paymentData = await listPayments(user.companyId, reservationData)
      setReservations(reservationData)
      setCustomers(customerData)
      setReceipts(receiptData)
      setPayments(paymentData)
      if (!reservationId && reservationData[0]) setReservationId(reservationData[0].id)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void reload().catch((err: unknown) => setError(getApiError(err)))
  }, [user.companyId])

  const reservationById = Object.fromEntries(reservations.map((reservation) => [reservation.id, reservation]))
  const customerById = Object.fromEntries(customers.map((customer) => [customer.id, customer.name]))
  const receiptByPaymentId = Object.fromEntries(receipts.map((receipt) => [receipt.paymentId, receipt]))

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const reservation = reservationById[reservationId]
    if (!reservation) return
    setBusy(true)
    setError('')
    try {
      const payment = await addPayment(user.companyId, reservation, {
        method,
        amount: Number(amount),
        proofReference: proofReference || null,
      })
      setPayments((current) => [payment, ...current])
      setModal(false)
      setAmount('')
      setProofReference('')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  async function decide(payment: PaymentRecord, action: 'confirm' | 'reject') {
    const reservation = reservationById[payment.reservationId]
    if (!reservation) return
    setBusyDecisionId(payment.id)
    setError('')
    try {
      const updated = await validatePayment(user.companyId, reservation, payment, action)
      setPayments((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusyDecisionId('')
    }
  }

  async function issueAndPrintReceipt(payment: PaymentRecord) {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setError('Permita pop-ups para abrir o comprovativo em PDF.')
      return
    }

    setBusyReceiptId(payment.id)
    setError('')
    try {
      const receipt = await issueReceipt(payment.id)
      setReceipts((current) => [...current.filter((item) => item.paymentId !== payment.id), receipt])
      openReceiptPdf(receipt, printWindow)
    } catch (err) {
      printWindow.close()
      setError(getApiError(err))
    } finally {
      setBusyReceiptId('')
    }
  }

  function printExistingReceipt(receipt: ReceiptRecord) {
    if (!openReceiptPdf(receipt)) setError('Permita pop-ups para abrir o comprovativo em PDF.')
  }

  return <div className="mx-auto max-w-7xl space-y-8">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[#30483e]">Controlo financeiro</p>
        <h1 className="text-3xl font-extrabold text-[#20231f]">Pagamentos e recibos</h1>
        <p className="mt-2 text-sm text-[#6b706b]">Pagamentos e recibos guardados no backend.</p>
      </div>
      <Button onClick={() => setModal(true)} disabled={!reservations.length} className="inline-flex items-center gap-2 bg-emerald-900 text-white">
        <Plus size={17} />Registar pagamento
      </Button>
    </header>

    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

    {loading ? <LoadingState label="A carregar pagamentos e recibos..." /> : <>
    <section className="grid gap-4 sm:grid-cols-3">
      {[
        { label: 'Pagamentos', value: payments.length },
        { label: 'Pendentes', value: payments.filter((item) => item.status === 'PENDING').length },
        { label: 'Recibos', value: receipts.length },
      ].map((item) => <article key={item.label} className="rounded-xl border border-black/5 bg-white p-5">
        <p className="text-sm text-slate-500">{item.label}</p>
        <p className="mt-2 text-3xl font-extrabold">{item.value}</p>
      </article>)}
    </section>

    <section className="overflow-hidden rounded-xl border border-black/5 bg-white">
      <header className="border-b px-5 py-4"><h2 className="font-bold">Pagamentos</h2></header>
      {payments.length ? <div className="divide-y">{payments.map((payment) => {
        const reservation = reservationById[payment.reservationId]
        const receipt = receiptByPaymentId[payment.id]
        return <article key={payment.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-start gap-3">
            <CircleDollarSign className="mt-1 text-emerald-800" size={20} />
            <div>
              <p className="font-bold">{reservation ? customerById[reservation.customerId] || 'Cliente' : 'Reserva'} · {money(payment.amount)}</p>
              <p className="mt-1 text-xs text-slate-500">{payment.method} · {payment.proofReference || 'Sem referência'} · {new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(payment.createdAt))}</p>
              {receipt && <p className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-800"><Receipt size={13} />Recibo {receipt.receiptNumber} emitido</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{payment.status === 'CONFIRMED' ? 'Confirmado' : payment.status === 'REJECTED' ? 'Rejeitado' : 'Pendente'}</span>
            {payment.status === 'PENDING' && <>
              <Button size="sm" onClick={() => void decide(payment, 'confirm')} isLoading={busyDecisionId === payment.id}>Confirmar</Button>
              <Button size="sm" variant="danger" onClick={() => void decide(payment, 'reject')} isLoading={busyDecisionId === payment.id}>Rejeitar</Button>
            </>}
            {payment.status === 'CONFIRMED' && (receipt
              ? <Button size="sm" variant="outline" onClick={() => printExistingReceipt(receipt)}>Abrir PDF</Button>
              : <Button size="sm" onClick={() => void issueAndPrintReceipt(payment)} isLoading={busyReceiptId === payment.id}>Emitir recibo PDF</Button>)}
          </div>
        </article>
      })}</div> : <p className="p-8 text-center text-sm text-slate-600">Ainda não há pagamentos registados.</p>}
    </section>

    <section className="overflow-hidden rounded-xl border border-black/5 bg-white">
      <header className="border-b px-5 py-4">
        <h2 className="inline-flex items-center gap-2 font-bold"><FileText size={17} />Recibos emitidos</h2>
        <p className="mt-1 text-xs text-slate-500">Abra o comprovativo e escolha Guardar como PDF para o partilhar.</p>
      </header>
      {receipts.length ? <div className="divide-y">{receipts.map((receipt) => <article key={receipt.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="font-bold">Recibo {receipt.receiptNumber}</p>
          <p className="text-xs text-slate-500">{receipt.customerNameSnapshot} · {new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(receipt.issuedAt))}</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="font-semibold">{money(receipt.amount)}</p>
          <Button size="sm" variant="outline" onClick={() => printExistingReceipt(receipt)}>Abrir PDF</Button>
        </div>
      </article>)}</div> : <p className="p-6 text-sm text-slate-600">Ainda não há recibos emitidos.</p>}
    </section>
    </>}

    {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <form onSubmit={create} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold">Registar pagamento</h2>
        <label className="block text-sm">Reserva
          <select required value={reservationId} onChange={(event) => setReservationId(event.target.value)} className="mt-1 w-full rounded border p-2">
            {reservations.map((item) => <option key={item.id} value={item.id}>
              {customerById[item.customerId] || 'Cliente'} · {item.items.map((reservationItem) => `${reservationItem.packageName} × ${reservationItem.quantity}`).join(', ')} · {money(item.totalAmount)}
            </option>)}
          </select>
        </label>
        <label className="block text-sm">Valor (AOA)
          <input required min="1" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block text-sm">Método
          <select value={method} onChange={(event) => setMethod(event.target.value as PaymentRecord['method'])} className="mt-1 w-full rounded border p-2">
            <option value="IBAN">Transferência bancária</option>
            <option value="MULTICAIXA_EXPRESS">Multicaixa Express</option>
          </select>
        </label>
        <label className="block text-sm">Referência do comprovativo
          <input value={proofReference} onChange={(event) => setProofReference(event.target.value)} className="mt-1 w-full rounded border p-2" />
        </label>
        <p className="text-xs text-slate-500">O backend guarda apenas a referência; não recebe ficheiros de comprovativo.</p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setModal(false)}>Cancelar</Button>
          <Button type="submit" isLoading={busy}>Guardar pagamento</Button>
        </div>
      </form>
    </div>}
  </div>
}

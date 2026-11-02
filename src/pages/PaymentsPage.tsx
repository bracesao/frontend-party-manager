import { useCallback, useState } from 'react'
import {
  CheckCircle2,
  CircleDollarSign,
  FileCheck2,
  FileText,
  Plus,
  Receipt,
  Upload,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import type { LucideIcon } from 'lucide-react'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

type PaymentMethod = 'TRANSFER' | 'MULTICAIXA'
type PaymentStatus = 'PENDING' | 'VALIDATED'

interface Payment {
  id: string
  reservationCode: string
  customerName: string
  amount: number
  method: PaymentMethod
  proofName: string
  status: PaymentStatus
  submittedAt: string
  validatedBy?: string
  validatedAt?: string
}

interface ReceiptSnapshot {
  receiptNumber: string
  issuedAt: string
  amount: number
  paymentId: string
  company: {
    name: string
    taxNumber: string
    address: string
  }
  customer: {
    name: string
    contact: string
  }
}

const COMPANY_SNAPSHOT = {
  name: 'Party Manager, Lda.',
  taxNumber: 'NIF 5412345678',
  address: 'Rua Amílcar Cabral, Luanda',
}

const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'payment-1',
    reservationCode: 'RES-2026-001',
    customerName: 'António Silva',
    amount: 450000,
    method: 'TRANSFER',
    proofName: 'comprovativo-res-001.pdf',
    status: 'VALIDATED',
    submittedAt: '2026-10-15',
    validatedBy: 'Gestor de eventos',
    validatedAt: '2026-10-16',
  },
  {
    id: 'payment-2',
    reservationCode: 'RES-2026-002',
    customerName: 'Empresa Kwanza Tech',
    amount: 280000,
    method: 'MULTICAIXA',
    proofName: 'pagamento-kwanza-tech.jpg',
    status: 'PENDING',
    submittedAt: '2026-10-18',
  },
]

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10)
}

function paymentMethodLabel(method: PaymentMethod) {
  return method === 'TRANSFER' ? 'Transferência bancária' : 'Multicaixa Express'
}

export function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>(INITIAL_PAYMENTS)
  const [receipts, setReceipts] = useState<ReceiptSnapshot[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptSnapshot | null>(null)
  const [reservationCode, setReservationCode] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER')
  const [proofName, setProofName] = useState('')
  const closePaymentModal = useCallback(() => setIsModalOpen(false), [])
  const closeReceiptModal = useCallback(() => setSelectedReceipt(null), [])

  useDismissibleModal(isModalOpen, closePaymentModal)
  useDismissibleModal(selectedReceipt !== null, closeReceiptModal)

  function resetForm() {
    setReservationCode('')
    setCustomerName('')
    setAmount('')
    setMethod('TRANSFER')
    setProofName('')
  }

  function handleCreatePayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reservationCode.trim() || !customerName.trim() || !amount || !proofName) return

    setPayments((current) => [
      {
        id: crypto.randomUUID(),
        reservationCode: reservationCode.trim().toUpperCase(),
        customerName: customerName.trim(),
        amount: Number(amount),
        method,
        proofName,
        status: 'PENDING',
        submittedAt: getTodayISO(),
      },
      ...current,
    ])
    resetForm()
    setIsModalOpen(false)
  }

  function validatePayment(paymentId: string) {
    const today = getTodayISO()
    setPayments((current) =>
      current.map((payment) =>
        payment.id === paymentId
          ? {
              ...payment,
              status: 'VALIDATED',
              validatedBy: 'Gestor de eventos',
              validatedAt: today,
            }
          : payment,
      ),
    )
  }

  function issueReceipt(payment: Payment) {
    const existingReceipt = receipts.find((receipt) => receipt.paymentId === payment.id)
    if (existingReceipt) {
      setSelectedReceipt(existingReceipt)
      return
    }

    const receipt: ReceiptSnapshot = {
      receiptNumber: `REC-${getTodayISO().slice(0, 4)}-${String(receipts.length + 1).padStart(4, '0')}`,
      issuedAt: getTodayISO(),
      amount: payment.amount,
      paymentId: payment.id,
      company: { ...COMPANY_SNAPSHOT },
      customer: {
        name: payment.customerName,
        contact: `Reserva ${payment.reservationCode}`,
      },
    }
    setReceipts((current) => [receipt, ...current])
    setSelectedReceipt(receipt)
  }

  return (
    <div className="modern-page space-y-8">
      <ModernPageHeader
        eyebrow="Controlo financeiro"
        title="Pagamentos claros, decisões rápidas."
        description="Valide comprovativos e feche o ciclo financeiro das reservas com confiança."
        icon={CircleDollarSign}
        action={(
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            Registar pagamento
          </Button>
        )}
      />

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Resumo financeiro">
        {[
          { label: 'Total de pagamentos', value: payments.length, icon: CircleDollarSign },
          {
            label: 'Aguardam validação',
            value: payments.filter(({ status }) => status === 'PENDING').length,
            icon: FileCheck2,
          },
          { label: 'Recibos emitidos', value: receipts.length, icon: Receipt },
        ].map(({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) => (
          <article key={label as string} className="rounded-xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#6b706b]">{label}</p>
              <span className="grid size-10 place-items-center rounded-lg bg-[#e5f0e9] text-[#23734b]">
                <Icon size={19} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#20231f]">{value}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm">
        <div className="border-b border-black/5 px-5 py-5">
          <h2 className="text-lg font-extrabold text-[#20231f]">Registos de pagamento</h2>
          <p className="mt-1 text-sm text-[#6b706b]">
            Só os pagamentos validados pelo manager podem originar um recibo.
          </p>
        </div>
        <div className="divide-y divide-black/5">
          {payments.map((payment) => (
            <article key={payment.id} className="grid gap-4 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#f2f0e9] text-[#30483e]">
                  <CircleDollarSign size={19} />
                </span>
                <div>
                  <p className="font-bold text-[#20231f]">{payment.customerName}</p>
                  <p className="mt-1 text-xs text-[#6b706b]">
                    {payment.reservationCode} · {paymentMethodLabel(payment.method)} · {formatDate(payment.submittedAt)}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#6b706b]">
                    <FileText size={13} /> {payment.proofName}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <p className="text-lg font-extrabold text-[#20231f]">{formatCurrency(payment.amount)}</p>
                {payment.status === 'PENDING' ? (
                  <Button
                    onClick={() => validatePayment(payment.id)}
                    size="sm"
                    className="inline-flex items-center gap-2 bg-emerald-900 text-white hover:bg-emerald-950"
                  >
                    <CheckCircle2 size={15} />
                    Validar
                  </Button>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 size={13} />
                      Validado
                    </span>
                    <Button
                      onClick={() => issueReceipt(payment)}
                      size="sm"
                      className="inline-flex items-center gap-2 bg-[#30483e] text-white hover:bg-[#1d2d27]"
                    >
                      <Receipt size={15} />
                      Emitir recibo
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closePaymentModal()
        }}>
          <form onSubmit={handleCreatePayment} className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#20231f]">Registar pagamento</h2>
                <p className="mt-1 text-sm text-[#6b706b]">Anexe o comprovativo para validação.</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Fechar">
                <X size={20} className="text-[#6b706b]" />
              </button>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-[#30483e]">
                Código da reserva
                <input required value={reservationCode} onChange={(event) => setReservationCode(event.target.value)} placeholder="RES-2026-003" className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" />
              </label>
              <label className="block text-sm font-semibold text-[#30483e]">
                Cliente
                <input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-[#30483e]">
                  Valor (AOA)
                  <input required min="1" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" />
                </label>
                <label className="block text-sm font-semibold text-[#30483e]">
                  Método
                  <select value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800">
                    <option value="TRANSFER">Transferência bancária</option>
                    <option value="MULTICAIXA">Multicaixa Express</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm font-semibold text-[#30483e]">
                Comprovativo
                <span className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-black/15 px-3 py-3 text-sm font-normal text-[#6b706b]">
                  <Upload size={17} />
                  {proofName || 'Selecionar ficheiro'}
                  <input
                    required
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(event) => setProofName(event.target.files?.[0]?.name ?? '')}
                  />
                </span>
              </label>
            </div>
            <Button type="submit" className="mt-6 w-full bg-emerald-900 text-white hover:bg-emerald-950">
              Guardar para validação
            </Button>
          </form>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeReceiptModal()
        }}>
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#30483e]">Recibo emitido</p>
                <h2 className="mt-1 text-xl font-extrabold text-[#20231f]">{selectedReceipt.receiptNumber}</h2>
              </div>
              <button type="button" onClick={() => setSelectedReceipt(null)} aria-label="Fechar recibo">
                <X size={20} className="text-[#6b706b]" />
              </button>
            </div>
            <div className="space-y-4 rounded-lg border border-black/5 bg-[#fbfaf7] p-4 text-sm">
              <div>
                <p className="font-bold text-[#20231f]">{selectedReceipt.company.name}</p>
                <p className="text-xs text-[#6b706b]">{selectedReceipt.company.taxNumber} · {selectedReceipt.company.address}</p>
              </div>
              <div className="border-t border-black/5 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#858a84]">Cliente</p>
                <p className="mt-1 font-bold text-[#20231f]">{selectedReceipt.customer.name}</p>
                <p className="text-xs text-[#6b706b]">{selectedReceipt.customer.contact}</p>
              </div>
              <div className="flex justify-between border-t border-black/5 pt-3">
                <span className="text-[#6b706b]">Valor pago</span>
                <span className="font-extrabold text-[#20231f]">{formatCurrency(selectedReceipt.amount)}</span>
              </div>
              <p className="text-xs text-[#6b706b]">Emitido em {formatDate(selectedReceipt.issuedAt)}</p>
            </div>
            <p className="mt-4 text-xs text-[#858a84]">
              Os dados apresentados são snapshots históricos guardados no momento da emissão.
            </p>
            <Button type="button" onClick={() => window.print()} className="mt-5 w-full bg-[#30483e] text-white hover:bg-[#1d2d27]">
              Imprimir recibo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

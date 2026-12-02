import { useEffect, useMemo, useState } from 'react'
import { Calendar, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/LoadingState'
import { addReservation, getApiError, listCustomers, listEvents, listPackages, listReservations, setReservationStatus, type CatalogPackage, type Customer, type EventRecord, type ReservationRecord } from '@/lib/api'

type SessionUser = { companyId: string }
const statusLabel: Record<ReservationRecord['status'], string> = { IN_PREPARATION: 'Em preparação', MATERIALS_DELIVERED: 'Material entregue', AWAITING_RETURN: 'A aguardar devolução', COMPLETED: 'Concluída', CANCELLED: 'Cancelada' }
const nextStatus: Partial<Record<ReservationRecord['status'], ReservationRecord['status']>> = { IN_PREPARATION: 'MATERIALS_DELIVERED', MATERIALS_DELIVERED: 'AWAITING_RETURN', AWAITING_RETURN: 'COMPLETED' }
const money = (amount: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(amount)
const localDateTimeNow = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

export function ReservationsPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [events, setEvents] = useState<EventRecord[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [packages, setPackages] = useState<CatalogPackage[]>([])
  const [modal, setModal] = useState(false)
  const [eventId, setEventId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [packageId, setPackageId] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [deliveryOption, setDeliveryOption] = useState<ReservationRecord['deliveryOption']>('CUSTOMER_PICKUP')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyReservationId, setBusyReservationId] = useState('')
  const [error, setError] = useState('')

  async function reload() {
    setLoading(true)
    try {
      const [eventData, customerData, reservationData] = await Promise.all([listEvents(companyId), listCustomers(companyId), listReservations(companyId)])
      setEvents(eventData); setCustomers(customerData); setReservations(reservationData)
      if (!eventId && eventData[0]) setEventId(eventData[0].id)
      if (!customerId && customerData[0]) setCustomerId(customerData[0].id)
      setPackages(await listPackages(companyId, eventData))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { void reload().catch((err: unknown) => setError(getApiError(err))) }, [companyId])
  const eventPackages = useMemo(() => packages.filter((item) => item.eventId === eventId), [packages, eventId])
  useEffect(() => { if (!eventPackages.some((item) => item.id === packageId)) setPackageId(eventPackages[0]?.id || '') }, [eventPackages, packageId])

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const created = await addReservation(companyId, { eventId, customerId, packageId, eventDate, eventLocation, deliveryOption })
      setReservations((current) => [created, ...current]); setModal(false); setEventDate(''); setEventLocation('')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function advance(reservation: ReservationRecord) {
    const status = nextStatus[reservation.status]
    if (!status) return
    setBusyReservationId(reservation.id)
    try {
      const updated = await setReservationStatus(companyId, reservation, status)
      setReservations((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(getApiError(err)) } finally { setBusyReservationId('') }
  }

  const eventById = Object.fromEntries(events.map((item) => [item.id, item.title]))
  const customerById = Object.fromEntries(customers.map((item) => [item.id, item.name]))
  const packageById = Object.fromEntries(packages.map((item) => [item.id, item.name]))

  return <div className="space-y-8">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#30483e]"><Calendar size={15} />Operação</p><h1 className="text-3xl font-extrabold text-[#20231f]">Reservas</h1><p className="mt-2 text-sm text-[#6b706b]">Reservas e estados carregados do backend.</p></div><Button onClick={() => setModal(true)} disabled={!events.length || !customers.length || !packages.length} className="inline-flex items-center gap-2 bg-emerald-900 text-white"><Plus size={17} />Nova reserva</Button></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <LoadingState label="A carregar reservas..." /> : reservations.length ? <section className="overflow-hidden rounded-xl border border-black/5 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-emerald-950/5 text-xs uppercase text-emerald-900"><tr><th className="px-5 py-3">Evento</th><th className="px-5 py-3">Cliente</th><th className="px-5 py-3">Pacote</th><th className="px-5 py-3">Data</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Estado</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y">{reservations.map((item) => <tr key={item.id}><td className="px-5 py-4">{eventById[item.eventId] || '—'}</td><td className="px-5 py-4">{customerById[item.customerId] || '—'}</td><td className="px-5 py-4">{packageById[item.packageId || item.customPackageId || ''] || 'Pacote personalizado'}</td><td className="px-5 py-4">{new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(item.eventDate))}</td><td className="px-5 py-4">{money(item.totalAmount)}</td><td className="px-5 py-4">{statusLabel[item.status]}</td><td className="px-5 py-4">{nextStatus[item.status] && <Button size="sm" isLoading={busyReservationId === item.id} onClick={() => void advance(item)}>Avançar estado</Button>}</td></tr>)}</tbody></table></div></section> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-600">Ainda não há reservas registadas.</p>}
    {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={create} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">Nova reserva</h2><label className="block text-sm">Evento<select required value={eventId} onChange={(e) => setEventId(e.target.value)} className="mt-1 w-full rounded border p-2">{events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label className="block text-sm">Cliente<select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 w-full rounded border p-2">{customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="block text-sm">Pacote<select required value={packageId} onChange={(e) => setPackageId(e.target.value)} className="mt-1 w-full rounded border p-2">{eventPackages.map((item) => <option key={item.id} value={item.id}>{item.name} — {money(item.price)}</option>)}</select></label><label className="block text-sm">Data e hora<input required min={localDateTimeNow()} type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Local<input required value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Entrega<select value={deliveryOption} onChange={(e) => setDeliveryOption(e.target.value as ReservationRecord['deliveryOption'])} className="mt-1 w-full rounded border p-2"><option value="CUSTOMER_PICKUP">Levantamento pelo cliente</option><option value="COMPANY_DELIVERY">Entrega pela empresa</option></select></label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModal(false)}>Cancelar</Button><Button type="submit" isLoading={busy}>Criar reserva</Button></div></form></div>}
  </div>
}

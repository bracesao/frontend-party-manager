import { useEffect, useMemo, useState } from 'react'
import { Calendar, CircleDollarSign, Minus, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingState } from '@/components/ui/LoadingState'
import { addCustomer, addPayment, addReservation, deleteReservation, getApiError, listCustomers, listEvents, listPackages, listReservations, setReservationStatus, updateReservation, type CatalogPackage, type Customer, type EventRecord, type PaymentRecord, type ReservationRecord } from '@/lib/api'

type SessionUser = { companyId: string }
const statusLabel: Record<ReservationRecord['status'], string> = { IN_PREPARATION: 'Em preparação', MATERIALS_DELIVERED: 'Material entregue', AWAITING_RETURN: 'A aguardar devolução', COMPLETED: 'Concluída', CANCELLED: 'Cancelada' }
const nextStatus: Partial<Record<ReservationRecord['status'], ReservationRecord['status']>> = { IN_PREPARATION: 'MATERIALS_DELIVERED', MATERIALS_DELIVERED: 'AWAITING_RETURN', AWAITING_RETURN: 'COMPLETED' }
const money = (amount: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(amount)
const localDateTimeNow = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
const toLocalDateTimeInput = (iso: string) => {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function ReservationsPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [events, setEvents] = useState<EventRecord[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [packages, setPackages] = useState<CatalogPackage[]>([])
  const [modal, setModal] = useState(false)
  const [eventId, setEventId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [newCustomer, setNewCustomer] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [selectedPackages, setSelectedPackages] = useState<Array<{ packageId: string; quantity: number }>>([])
  const [eventDate, setEventDate] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [deliveryOption, setDeliveryOption] = useState<ReservationRecord['deliveryOption']>('CUSTOMER_PICKUP')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyReservationId, setBusyReservationId] = useState('')
  const [reservationToAdvance, setReservationToAdvance] = useState<ReservationRecord | null>(null)
  const [cancellingReservationId, setCancellingReservationId] = useState('')
  const [reservationToCancel, setReservationToCancel] = useState<ReservationRecord | null>(null)
  const [deletingReservationId, setDeletingReservationId] = useState('')
  const [reservationToDelete, setReservationToDelete] = useState<ReservationRecord | null>(null)
  const [editingReservation, setEditingReservation] = useState<ReservationRecord | null>(null)
  const [editEventDate, setEditEventDate] = useState('')
  const [editEventLocation, setEditEventLocation] = useState('')
  const [editDeliveryOption, setEditDeliveryOption] = useState<ReservationRecord['deliveryOption']>('CUSTOMER_PICKUP')
  const [createdReservation, setCreatedReservation] = useState<ReservationRecord | null>(null)
  const [paymentRegistered, setPaymentRegistered] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['method']>('IBAN')
  const [paymentReference, setPaymentReference] = useState('')
  const [error, setError] = useState('')

  async function reload() {
    setLoading(true)
    try {
      const [eventData, customerData, reservationData] = await Promise.all([listEvents(companyId), listCustomers(companyId), listReservations(companyId)])
      setEvents(eventData); setCustomers(customerData); setReservations(reservationData)
      const currentEventId = eventData.some((item) => item.id === eventId)
        ? eventId
        : eventData[0]?.id || ''
      setEventId(currentEventId)
      if (!customerId && customerData[0]) setCustomerId(customerData[0].id)
      const packageData = await listPackages(companyId, eventData)
      setPackages(packageData)
      const availablePackages = packageData.filter((item) => item.eventId === currentEventId)
      setSelectedPackages((current) => {
        const availableIds = new Set(availablePackages.map((item) => item.id))
        const retained = current.filter((item) => availableIds.has(item.packageId))
        if (retained.length) return retained
        return availablePackages[0] ? [{ packageId: availablePackages[0].id, quantity: 1 }] : []
      })
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { void reload().catch((err: unknown) => setError(getApiError(err))) }, [companyId])
  const eventPackages = useMemo(() => packages.filter((item) => item.eventId === eventId), [packages, eventId])

  function selectEvent(nextEventId: string) {
    const nextEventPackages = packages.filter((item) => item.eventId === nextEventId)
    setEventId(nextEventId)
    setSelectedPackages((current) => {
      const availableIds = new Set(nextEventPackages.map((item) => item.id))
      const retained = current.filter((item) => availableIds.has(item.packageId))
      if (retained.length) return retained
      return nextEventPackages[0] ? [{ packageId: nextEventPackages[0].id, quantity: 1 }] : []
    })
  }

  function addPackageSelection() {
    setSelectedPackages((current) => {
      const selectedIds = new Set(current.map((item) => item.packageId))
      const availablePackage = eventPackages.find((item) => !selectedIds.has(item.id))
      if (availablePackage) {
        return [...current, { packageId: availablePackage.id, quantity: 1 }]
      }
      if (current.length) {
        return current.map((item, index) =>
          index === 0 ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return eventPackages[0] ? [{ packageId: eventPackages[0].id, quantity: 1 }] : current
    })
  }

  function updatePackageSelection(index: number, patch: Partial<{ packageId: string; quantity: number }>) {
    setSelectedPackages((current) => {
      if (patch.packageId) {
        const duplicateIndex = current.findIndex((item, itemIndex) =>
          itemIndex !== index && item.packageId === patch.packageId,
        )
        if (duplicateIndex >= 0) {
          const mergedQuantity = current[duplicateIndex].quantity + current[index].quantity
          return current
            .filter((_, itemIndex) => itemIndex !== index)
            .map((item) => item.packageId === patch.packageId
              ? { ...item, quantity: mergedQuantity }
              : item,
            )
        }
      }
      return current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      )
    })
  }

  function removePackageSelection(index: number) {
    setSelectedPackages((current) => current.length > 1
      ? current.filter((_, itemIndex) => itemIndex !== index)
      : current)
  }

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const customer = newCustomer
        ? await addCustomer(companyId, { name: customerName, phone: customerPhone, email: customerEmail || null, address: customerAddress || null, identityDocument: null })
        : customers.find((item) => item.id === customerId)
      if (!customer) throw new Error('Escolha um cliente para continuar.')
      if (newCustomer) {
        setCustomers((current) => [customer, ...current])
        setCustomerId(customer.id)
        setNewCustomer(false)
        setCustomerName(''); setCustomerPhone(''); setCustomerEmail(''); setCustomerAddress('')
      }
      const created = await addReservation(companyId, {
        eventId,
        customerId: customer.id,
        items: selectedPackages,
        eventDate,
        eventLocation,
        deliveryOption,
      })
      setReservations((current) => [created, ...current]); setCreatedReservation(created); setPaymentRegistered(false); setModal(false); setEventDate(''); setEventLocation('')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function registerPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!createdReservation) return
    setBusy(true); setError('')
    try {
      await addPayment(companyId, createdReservation, { amount: Number(paymentAmount), method: paymentMethod, proofReference: paymentReference || null })
      setPaymentOpen(false); setPaymentRegistered(true); setPaymentAmount(''); setPaymentReference('')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function advance() {
    if (!reservationToAdvance) return
    const reservation = reservationToAdvance
    const status = nextStatus[reservation.status]
    setReservationToAdvance(null)
    if (!status) return
    setBusyReservationId(reservation.id)
    setError('')
    try {
      const updated = await setReservationStatus(companyId, reservation, status)
      setReservations((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(getApiError(err)) } finally { setBusyReservationId('') }
  }

  async function cancelReservation() {
    if (!reservationToCancel) return
    const reservation = reservationToCancel
    setReservationToCancel(null)
    setCancellingReservationId(reservation.id)
    setError('')
    try {
      const updated = await setReservationStatus(companyId, reservation, 'CANCELLED')
      setReservations((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(getApiError(err)) } finally { setCancellingReservationId('') }
  }

  function openEditReservation(reservation: ReservationRecord) {
    setEditingReservation(reservation)
    setEditEventDate(toLocalDateTimeInput(reservation.eventDate))
    setEditEventLocation(reservation.eventLocation)
    setEditDeliveryOption(reservation.deliveryOption)
    setError('')
  }

  async function saveEditedReservation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editingReservation) return
    setBusy(true); setError('')
    try {
      const updated = await updateReservation(companyId, editingReservation, {
        eventDate: editEventDate,
        eventLocation: editEventLocation.trim(),
        deliveryOption: editDeliveryOption,
      })
      setReservations((current) => current.map((item) => item.id === updated.id ? updated : item))
      if (createdReservation?.id === updated.id) setCreatedReservation(updated)
      setEditingReservation(null)
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function removeReservation() {
    if (!reservationToDelete) return
    const reservation = reservationToDelete
    setReservationToDelete(null)
    setDeletingReservationId(reservation.id)
    setError('')
    try {
      await deleteReservation(companyId, reservation)
      setReservations((current) => current.filter((item) => item.id !== reservation.id))
      if (createdReservation?.id === reservation.id) setCreatedReservation(null)
    } catch (err) { setError(getApiError(err)) } finally { setDeletingReservationId('') }
  }

  const eventById = Object.fromEntries(events.map((item) => [item.id, item.title]))
  const customerById = Object.fromEntries(customers.map((item) => [item.id, item.name]))
  function advanceWarningMessage(reservation: ReservationRecord) {
    const target = nextStatus[reservation.status]
    if (!target) return ''
    const customerName = customerById[reservation.customerId] || 'cliente'
    if (reservation.status === 'IN_PREPARATION') {
      return `Avançar a reserva de "${customerName}" para "${statusLabel[target]}"? A partir deste estado, a reserva não poderá mais ser editada, cancelada nem apagada e esta alteração não pode ser revertida.`
    }
    if (target === 'COMPLETED') {
      return `Marcar a reserva de "${customerName}" como "${statusLabel[target]}"? Este é o estado final da reserva e não pode ser revertido depois.`
    }
    return `Avançar a reserva de "${customerName}" para "${statusLabel[target]}"? Esta alteração de estado não pode ser revertida.`
  }

  return <div className="mx-auto max-w-7xl space-y-8">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#30483e]"><Calendar size={15} />Operação</p><h1 className="text-3xl font-extrabold text-[#20231f]">Reservas</h1><p className="mt-2 text-sm text-[#6b706b]">Reservas e estados carregados do backend.</p></div><Button onClick={() => setModal(true)} disabled={loading || !events.length || !packages.length} className="inline-flex items-center gap-2 bg-emerald-900 text-white"><Plus size={17} />Nova reserva</Button></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {createdReservation && <section className="flex flex-col gap-4 rounded-2xl border border-emerald-900/10 bg-[#f7f7f0] p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-emerald-950">{paymentRegistered ? 'Pagamento registado e pendente de confirmação' : 'Reserva criada com sucesso'}</p><p className="mt-1 text-sm text-slate-600">{paymentRegistered ? `Valor: ${money(Number(paymentAmount))}. A confirmação e o recibo são geridos em Pagamentos.` : `Total: ${money(createdReservation.totalAmount)}. Se ja recebeu algum valor, registe o pagamento agora.`}</p></div><div className="flex gap-2">{!paymentRegistered && <Button onClick={() => { setPaymentAmount(String(createdReservation.totalAmount)); setPaymentOpen(true) }} className="inline-flex items-center gap-2"><CircleDollarSign size={16} />Registar pagamento</Button>}<Button variant="outline" onClick={() => { setCreatedReservation(null); setPaymentRegistered(false) }}>Concluir</Button></div></section>}
    {!loading && reservations.length > 0 && <section className="space-y-3 md:hidden" aria-label="Lista de reservas">
      {reservations.map((item) => <article key={item.id} className="space-y-3 rounded-xl border border-emerald-900/10 bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-bold text-emerald-950">{eventById[item.eventId] || '—'}</h2>
            <p className="mt-1 truncate text-sm text-slate-600">{customerById[item.customerId] || '—'}</p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-950/5 px-2.5 py-1 text-xs font-semibold text-emerald-900">{statusLabel[item.status]}</span>
        </div>
        <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
          <div className="col-span-2">
            <dt className="text-xs text-slate-500">Pacotes</dt>
            <dd className="mt-1 space-y-1 font-medium">
              {item.items.map((reservationItem) => <p key={reservationItem.packageId}>{reservationItem.packageName} × {reservationItem.quantity}</p>)}
            </dd>
          </div>
          <div><dt className="text-xs text-slate-500">Data</dt><dd className="mt-1 font-medium">{new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(item.eventDate))}</dd></div>
          <div><dt className="text-xs text-slate-500">Local</dt><dd className="mt-1 truncate font-medium">{item.eventLocation}</dd></div>
          <div><dt className="text-xs text-slate-500">Total</dt><dd className="mt-1 font-bold">{money(item.totalAmount)}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-2">
          {nextStatus[item.status] && <Button size="sm" isLoading={busyReservationId === item.id} onClick={() => setReservationToAdvance(item)}>Avançar estado</Button>}
          {item.status === 'IN_PREPARATION' && <Button size="sm" variant="outline" aria-label="Editar reserva" title="Editar reserva" onClick={() => openEditReservation(item)}><Pencil size={14} />Editar</Button>}
          {item.status === 'IN_PREPARATION' && <Button size="sm" variant="danger" isLoading={cancellingReservationId === item.id} onClick={() => setReservationToCancel(item)}>Cancelar</Button>}
          {(item.status === 'IN_PREPARATION' || item.status === 'CANCELLED') && <Button size="sm" variant="danger" aria-label="Apagar reserva" title="Apagar reserva" isLoading={deletingReservationId === item.id} onClick={() => setReservationToDelete(item)}><Trash2 size={14} /></Button>}
        </div>
      </article>)}
    </section>}
    {loading ? <LoadingState label="A carregar reservas..." /> : reservations.length ? <section className="hidden overflow-hidden rounded-xl border border-black/5 bg-white md:block">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-emerald-950/5 text-xs uppercase text-emerald-900">
            <tr><th className="px-5 py-3">Evento</th><th className="px-5 py-3">Cliente</th><th className="px-5 py-3">Pacotes</th><th className="px-5 py-3">Data</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Estado</th><th className="px-5 py-3"></th></tr>
          </thead>
          <tbody className="divide-y">{reservations.map((item) => <tr key={item.id}>
            <td className="px-5 py-4"><p className="font-medium">{eventById[item.eventId] || '—'}</p><p className="text-xs text-slate-500">{item.eventLocation}</p></td>
            <td className="px-5 py-4">{customerById[item.customerId] || '—'}</td>
            <td className="px-5 py-4">{item.items.map((reservationItem) => <p key={reservationItem.packageId}>{reservationItem.packageName} × {reservationItem.quantity}</p>)}</td>
            <td className="px-5 py-4">{new Intl.DateTimeFormat('pt-AO', { dateStyle: 'medium' }).format(new Date(item.eventDate))}</td>
            <td className="px-5 py-4">{money(item.totalAmount)}</td>
            <td className="px-5 py-4">{statusLabel[item.status]}</td>
            <td className="px-5 py-4"><div className="flex flex-wrap gap-2">
              {nextStatus[item.status] && <Button size="sm" isLoading={busyReservationId === item.id} onClick={() => setReservationToAdvance(item)}>Avançar estado</Button>}
              {item.status === 'IN_PREPARATION' && <Button size="sm" variant="outline" aria-label="Editar reserva" title="Editar reserva" onClick={() => openEditReservation(item)}><Pencil size={14} /></Button>}
              {item.status === 'IN_PREPARATION' && <Button size="sm" variant="danger" isLoading={cancellingReservationId === item.id} onClick={() => setReservationToCancel(item)}>Cancelar</Button>}
              {(item.status === 'IN_PREPARATION' || item.status === 'CANCELLED') && <Button size="sm" variant="danger" aria-label="Apagar reserva" title="Apagar reserva" isLoading={deletingReservationId === item.id} onClick={() => setReservationToDelete(item)}><Trash2 size={14} /></Button>}
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-600">Ainda não há reservas registadas.</p>}
    {modal && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4">
      <form onSubmit={create} className="my-auto w-full max-w-2xl space-y-5 rounded-2xl bg-[#fffdf8] p-6 shadow-xl sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Novo atendimento</p>
          <h2 className="mt-1 text-2xl font-extrabold">Criar reserva</h2>
          <p className="mt-1 text-sm text-slate-600">Cliente, evento, pacotes e detalhes da entrega.</p>
        </div>
        <label className="block text-sm font-semibold">Evento
          <select required value={eventId} onChange={(e) => selectEvent(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5">
            {events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <section className="space-y-3 rounded-xl border border-emerald-900/10 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold">Pacotes da reserva</h3>
            <Button type="button" variant="outline" onClick={addPackageSelection} disabled={!eventPackages.length}>
              <Plus size={15} />Adicionar pacote
            </Button>
          </div>
          {selectedPackages.map((selection, index) => {
            const selectedIds = new Set(selectedPackages
              .filter((_, selectedIndex) => selectedIndex !== index)
              .map((item) => item.packageId))
            return <div key={`${selection.packageId}-${index}`} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
              <label className="block text-sm font-semibold">Pacote
                <select required value={selection.packageId} onChange={(e) => updatePackageSelection(index, { packageId: e.target.value })} className="mt-1 w-full rounded-lg border bg-white p-2.5">
                  {eventPackages.filter((item) => item.id === selection.packageId || !selectedIds.has(item.id)).map((item) =>
                    <option key={item.id} value={item.id}>{item.name} - {money(item.price)}</option>,
                  )}
                </select>
              </label>
              <label className="block text-sm font-semibold">Quantidade
                <div className="mt-1 flex items-center gap-2">
                  <Button type="button" size="sm" variant="outline" aria-label="Diminuir quantidade do pacote" className="size-11 shrink-0 p-0" onClick={() => updatePackageSelection(index, { quantity: Math.max(1, selection.quantity - 1) })}>
                    <Minus size={18} />
                  </Button>
                  <input required min="1" step="1" type="number" inputMode="numeric" value={selection.quantity} onChange={(e) => updatePackageSelection(index, { quantity: Math.max(1, Math.floor(Number(e.target.value) || 1)) })} className="min-w-0 flex-1 rounded-lg border bg-white p-2.5 text-center" />
                  <Button type="button" size="sm" variant="outline" aria-label="Aumentar quantidade do pacote" className="size-11 shrink-0 p-0" onClick={() => updatePackageSelection(index, { quantity: selection.quantity + 1 })}>
                    <Plus size={18} />
                  </Button>
                </div>
              </label>
              <div className="flex items-end">
                <Button type="button" size="sm" variant="danger" onClick={() => removePackageSelection(index)} disabled={selectedPackages.length <= 1} aria-label="Remover pacote">
                  <Trash2 size={14} />Remover
                </Button>
              </div>
            </div>
          })}
          {!eventPackages.length && <p className="text-sm text-slate-500">Este evento ainda não tem pacotes disponíveis.</p>}
        </section>
        <section className="space-y-3 rounded-xl border border-emerald-900/10 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-bold"><UserRound size={17} />Cliente</h3>
            <button type="button" onClick={() => setNewCustomer((value) => !value)} className="text-sm font-bold text-emerald-800">
              {newCustomer ? 'Escolher cliente existente' : '+ Cadastrar cliente'}
            </button>
          </div>
          {newCustomer ? <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Nome<input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-1 w-full rounded-lg border p-2" /></label>
            <label className="text-sm">Telefone<input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="mt-1 w-full rounded-lg border p-2" /></label>
            <label className="text-sm">Email (opcional)<input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="mt-1 w-full rounded-lg border p-2" /></label>
            <label className="text-sm">Morada (opcional)<input value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className="mt-1 w-full rounded-lg border p-2" /></label>
          </div> : <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full rounded-lg border bg-white p-2.5">
            <option value="">Selecionar cliente</option>
            {customers.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.phone}</option>)}
          </select>}
        </section>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Data e hora<input required min={localDateTimeNow()} type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label>
          <label className="block text-sm font-semibold">Local do evento<input required value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label>
        </div>
        <label className="block text-sm font-semibold">Entrega
          <select value={deliveryOption} onChange={(e) => setDeliveryOption(e.target.value as ReservationRecord['deliveryOption'])} className="mt-1 w-full rounded-lg border bg-white p-2.5">
            <option value="CUSTOMER_PICKUP">Levantamento pelo cliente</option>
            <option value="COMPANY_DELIVERY">Entrega pela empresa</option>
          </select>
        </label>
        {selectedPackages.length > 0 && <div className="flex items-center justify-between rounded-xl bg-[#eaf1e8] px-4 py-3">
          <span className="text-sm font-semibold text-emerald-950">Subtotal dos pacotes</span>
          <strong className="text-lg text-emerald-950">{money(selectedPackages.reduce((total, selection) =>
            total + (eventPackages.find((item) => item.id === selection.packageId)?.price || 0) * selection.quantity, 0,
          ))}</strong>
        </div>}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={() => setModal(false)}>Cancelar</Button>
          <Button type="submit" isLoading={busy} disabled={!selectedPackages.length}>Criar reserva</Button>
        </div>
      </form>
    </div>}
{paymentOpen && createdReservation && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={registerPayment} className="w-full max-w-lg space-y-4 rounded-2xl bg-[#fffdf8] p-6 shadow-xl"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Reserva criada</p><h2 className="mt-1 text-xl font-extrabold">Registar pagamento</h2><p className="mt-1 text-sm text-slate-600">O pagamento fica pendente ate ser confirmado.</p></div><label className="block text-sm font-semibold">Valor recebido (AOA)<input required min="1" max={createdReservation.totalAmount} type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label><label className="block text-sm font-semibold">Metodo<select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentRecord['method'])} className="mt-1 w-full rounded-lg border bg-white p-2.5"><option value="IBAN">Transferencia bancaria</option><option value="MULTICAIXA_EXPRESS">Multicaixa Express</option></select></label><label className="block text-sm font-semibold">Referencia do comprovativo (opcional)<input value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label><div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => { setPaymentOpen(false); setCreatedReservation(null) }}>Agora nao</Button><Button type="submit" isLoading={busy}>Guardar pagamento</Button></div></form></div>}
    {editingReservation && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4"><form onSubmit={(e) => void saveEditedReservation(e)} className="my-auto w-full max-w-lg space-y-4 rounded-2xl bg-[#fffdf8] p-6 shadow-xl"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Reserva em preparação</p><h2 className="mt-1 text-xl font-extrabold">Editar reserva</h2></div><label className="block text-sm font-semibold">Data e hora<input required min={localDateTimeNow()} type="datetime-local" value={editEventDate} onChange={(e) => setEditEventDate(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label><label className="block text-sm font-semibold">Local do evento<input required value={editEventLocation} onChange={(e) => setEditEventLocation(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2.5" /></label><label className="block text-sm font-semibold">Entrega<select value={editDeliveryOption} onChange={(e) => setEditDeliveryOption(e.target.value as ReservationRecord['deliveryOption'])} className="mt-1 w-full rounded-lg border bg-white p-2.5"><option value="CUSTOMER_PICKUP">Levantamento pelo cliente</option><option value="COMPANY_DELIVERY">Entrega pela empresa</option></select></label><div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setEditingReservation(null)}>Cancelar</Button><Button type="submit" isLoading={busy}>Guardar alterações</Button></div></form></div>}
    <ConfirmDialog
      open={reservationToAdvance !== null}
      title="Confirmar avanço de estado"
      confirmLabel="Avançar estado"
      variant="warning"
      message={reservationToAdvance ? advanceWarningMessage(reservationToAdvance) : ''}
      onConfirm={() => void advance()}
      onCancel={() => setReservationToAdvance(null)}
    />
    <ConfirmDialog
      open={reservationToCancel !== null}
      title="Confirmar cancelamento"
      confirmLabel="Cancelar reserva"
      message={reservationToCancel ? `Cancelar a reserva de "${customerById[reservationToCancel.customerId] || 'cliente'}"? A reserva ficará no histórico e quaisquer pagamentos associados não serão apagados nem reembolsados automaticamente.` : ''}
      onConfirm={() => void cancelReservation()}
      onCancel={() => setReservationToCancel(null)}
    />
    <ConfirmDialog
      open={reservationToDelete !== null}
      message={reservationToDelete ? `Apagar permanentemente a reserva de "${customerById[reservationToDelete.customerId] || 'cliente'}"? Reservas com pagamentos, despesas ou alugueres associados não podem ser apagadas.` : ''}
      onConfirm={() => void removeReservation()}
      onCancel={() => setReservationToDelete(null)}
    />
  </div>
}

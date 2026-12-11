import { useEffect, useState } from 'react'
import { CalendarDays, Layers3, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingState } from '@/components/ui/LoadingState'
import { addEvent, addPackage, addPackageMaterial, deleteCatalogPackage, deleteEvent, getApiError, listEvents, listMaterials, listPackageMaterials, listPackages, type CatalogPackage, type CatalogPackageMaterial, type EventRecord, type Material } from '@/lib/api'

type SessionUser = { companyId: string }
const formatMoney = (amount: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(amount)

export function PackagesPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [events, setEvents] = useState<EventRecord[]>([])
  const [packages, setPackages] = useState<CatalogPackage[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [packageMaterials, setPackageMaterials] = useState<Record<string, CatalogPackageMaterial[]>>({})
  const [materialDraft, setMaterialDraft] = useState<Record<string, { materialId: string; quantity: string }>>({})
  const [eventNames, setEventNames] = useState<Record<string, string>>({})
  const [eventModal, setEventModal] = useState(false)
  const [packageModal, setPackageModal] = useState(false)
  const [eventTitle, setEventTitle] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [packageName, setPackageName] = useState('')
  const [packagePrice, setPackagePrice] = useState('')
  const [eventId, setEventId] = useState('')
  const [busy, setBusy] = useState(false)
  const [deletingPackageId, setDeletingPackageId] = useState('')
  const [packageToDelete, setPackageToDelete] = useState<CatalogPackage | null>(null)
  const [deletingEventId, setDeletingEventId] = useState('')
  const [eventToDelete, setEventToDelete] = useState<EventRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function reload() {
    setLoading(true)
    try {
      const loadedEvents = await listEvents(companyId)
      setEvents(loadedEvents)
      setEventNames(Object.fromEntries(loadedEvents.map((event) => [event.id, event.title])))
      const [loadedPackages, loadedMaterials] = await Promise.all([listPackages(companyId, loadedEvents), listMaterials(companyId)])
      setPackages(loadedPackages); setMaterials(loadedMaterials)
      const compositions = await Promise.all(loadedPackages.map(async (item) => [item.id, await listPackageMaterials(companyId, item)] as const))
      setPackageMaterials(Object.fromEntries(compositions))
      if (!eventId && loadedEvents[0]) setEventId(loadedEvents[0].id)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { void reload().catch((err: unknown) => setError(getApiError(err))) }, [companyId])

  async function saveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const created = await addEvent(companyId, eventTitle, eventDescription)
      setEvents((current) => [...current, created]); setEventNames((current) => ({ ...current, [created.id]: created.title })); setEventId(created.id)
      setEventTitle(''); setEventDescription(''); setEventModal(false)
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function savePackage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const created = await addPackage(companyId, eventId, packageName, Number(packagePrice))
      setPackages((current) => [created, ...current]); setPackageMaterials((current) => ({ ...current, [created.id]: [] })); setPackageName(''); setPackagePrice(''); setPackageModal(false)
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function savePackageMaterial(e: React.FormEvent<HTMLFormElement>, item: CatalogPackage) {
    e.preventDefault()
    const draft = materialDraft[item.id]
    if (!draft?.materialId) return
    setError('')
    try {
      const added = await addPackageMaterial(companyId, item, draft.materialId, Number(draft.quantity))
      setPackageMaterials((current) => ({ ...current, [item.id]: [...(current[item.id] || []), added] }))
      setMaterialDraft((current) => ({ ...current, [item.id]: { ...draft, quantity: '1' } }))
    } catch (err) { setError(getApiError(err)) }
  }

  async function removePackage() {
    if (!packageToDelete) return
    const item = packageToDelete
    setPackageToDelete(null)
    setDeletingPackageId(item.id); setError('')
    try {
      await deleteCatalogPackage(companyId, item)
      setPackages((current) => current.filter((candidate) => candidate.id !== item.id))
      setPackageMaterials((current) => {
        const remaining = { ...current }
        delete remaining[item.id]
        return remaining
      })
    } catch (err) { setError(getApiError(err)) } finally { setDeletingPackageId('') }
  }

  async function removeEvent() {
    if (!eventToDelete) return
    const item = eventToDelete
    setEventToDelete(null)
    setDeletingEventId(item.id); setError('')
    try {
      await deleteEvent(companyId, item.id)
      const removedPackageIds = packages.filter((candidate) => candidate.eventId === item.id).map((candidate) => candidate.id)
      setEvents((current) => current.filter((candidate) => candidate.id !== item.id))
      setEventNames((current) => {
        const remaining = { ...current }
        delete remaining[item.id]
        return remaining
      })
      setPackages((current) => current.filter((candidate) => candidate.eventId !== item.id))
      setPackageMaterials((current) => {
        const remaining = { ...current }
        removedPackageIds.forEach((packageId) => delete remaining[packageId])
        return remaining
      })
      if (eventId === item.id) setEventId(events.find((candidate) => candidate.id !== item.id)?.id || '')
    } catch (err) { setError(getApiError(err)) } finally { setDeletingEventId('') }
  }

  return <div className="mx-auto max-w-7xl space-y-8">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[#30483e]">Catálogo comercial</p><h1 className="text-3xl font-extrabold text-[#20231f]">Eventos e pacotes</h1><p className="mt-2 text-sm text-[#6b706b]">Eventos e preços guardados no backend.</p></div><div className="flex gap-2"><Button onClick={() => setEventModal(true)} variant="outline" className="inline-flex items-center gap-2"><CalendarDays size={17} />Novo evento</Button><Button onClick={() => setPackageModal(true)} disabled={!events.length} className="inline-flex items-center gap-2 bg-emerald-900 text-white"><Plus size={17} />Novo pacote</Button></div></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {!loading && events.length > 0 && <section className="space-y-3" aria-labelledby="events-heading">
      <div className="flex items-end justify-between"><div><h2 id="events-heading" className="text-xl font-extrabold text-[#20231f]">Eventos</h2><p className="mt-1 text-sm text-[#6b706b]">Eventos registados na empresa.</p></div><span className="text-sm font-semibold text-[#6b706b]">{events.length} {events.length === 1 ? 'evento' : 'eventos'}</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <article key={event.id} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-bold text-[#20231f]">{event.title}</h3>{event.description && <p className="mt-1 text-sm text-[#6b706b]">{event.description}</p>}<p className="mt-3 text-xs font-semibold text-[#a15c1d]">Estado: {event.status}</p></div><Button type="button" size="sm" variant="danger" aria-label={`Apagar evento ${event.title}`} title="Apagar evento" isLoading={deletingEventId === event.id} onClick={() => setEventToDelete(event)}><Trash2 size={16} /></Button></div>
      </article>)}</div>
    </section>}
    {loading ? <LoadingState label="A carregar eventos e pacotes..." /> : packages.length ? <section className="grid gap-4 lg:grid-cols-2">{packages.map((item) => <article key={item.id} className="rounded-xl border border-black/5 bg-white p-5 shadow-sm"><div className="flex items-start gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#f8ead5] text-[#a15c1d]"><Layers3 size={21} /></span><div className="min-w-0 flex-1"><h2 className="font-extrabold text-[#20231f]">{item.name}</h2><p className="mt-1 text-xs font-semibold text-[#a15c1d]">{eventNames[item.eventId] || 'Evento'}</p></div><Button type="button" size="sm" variant="danger" aria-label={`Apagar pacote ${item.name}`} title="Apagar pacote" isLoading={deletingPackageId === item.id} onClick={() => setPackageToDelete(item)}><Trash2 size={16} /></Button></div><p className="mt-4 text-lg font-bold text-emerald-900">{formatMoney(item.price)}</p><p className="mt-2 text-xs text-slate-500">Estado: {item.status}</p><div className="mt-4 border-t pt-4"><p className="mb-2 text-xs font-bold uppercase text-slate-500">Materiais</p>{(packageMaterials[item.id] || []).length ? <ul className="mb-3 space-y-1 text-sm">{packageMaterials[item.id].map((part) => <li key={part.materialId} className="flex justify-between"><span>{part.materialName}</span><strong>×{part.quantity}</strong></li>)}</ul> : <p className="mb-3 text-xs text-slate-500">Sem materiais associados.</p>}{materials.length ? <form onSubmit={(e) => void savePackageMaterial(e, item)} className="flex gap-2"><select required value={materialDraft[item.id]?.materialId || ''} onChange={(e) => setMaterialDraft((current) => ({ ...current, [item.id]: { materialId: e.target.value, quantity: current[item.id]?.quantity || '1' } }))} className="min-w-0 flex-1 rounded-lg border px-2 py-2 text-sm"><option value="">Selecionar material</option>{materials.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}</select><input aria-label="Quantidade" required min="1" type="number" value={materialDraft[item.id]?.quantity || '1'} onChange={(e) => setMaterialDraft((current) => ({ ...current, [item.id]: { materialId: current[item.id]?.materialId || '', quantity: e.target.value } }))} className="w-20 rounded-lg border px-2" /><Button type="submit" size="sm">Adicionar</Button></form> : <p className="text-xs text-slate-500">Crie materiais no inventário para associá-los ao pacote.</p>}</div></article>)}</section> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-600">{events.length ? 'Ainda não há pacotes.' : 'Crie um evento para começar a configurar pacotes.'}</p>}
    {eventModal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={saveEvent} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">Novo evento</h2><label className="block text-sm">Nome do evento<input required value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Descrição<textarea value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setEventModal(false)}>Cancelar</Button><Button type="submit" isLoading={busy}>Criar evento</Button></div></form></div>}
    {packageModal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={savePackage} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">Novo pacote</h2><label className="block text-sm">Evento<select required value={eventId} onChange={(e) => setEventId(e.target.value)} className="mt-1 w-full rounded border p-2">{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select></label><label className="block text-sm">Nome<input required value={packageName} onChange={(e) => setPackageName(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Preço (AOA)<input required min="0" type="number" value={packagePrice} onChange={(e) => setPackagePrice(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setPackageModal(false)}>Cancelar</Button><Button type="submit" isLoading={busy}>Criar pacote</Button></div></form></div>}
    <ConfirmDialog
      open={packageToDelete !== null}
      message={packageToDelete ? `Apagar o pacote "${packageToDelete.name}"? Pacotes com reservas associadas não podem ser apagados. Esta ação não pode ser desfeita.` : ''}
      onConfirm={() => void removePackage()}
      onCancel={() => setPackageToDelete(null)}
    />
    <ConfirmDialog
      open={eventToDelete !== null}
      message={eventToDelete ? `Apagar o evento "${eventToDelete.title}"? Primeiro apague os pacotes associados. Eventos com reservas ou pacotes personalizados não podem ser apagados para proteger o histórico.` : ''}
      onConfirm={() => void removeEvent()}
      onCancel={() => setEventToDelete(null)}
    />
  </div>
}

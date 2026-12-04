import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, Filter, Package, Plus, Search, Trash2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingState } from '@/components/ui/LoadingState'
import { addMaterial, addMaterialUnit, deleteMaterial, deleteMaterialUnit, getApiError, listMaterials, setMaterialUnitStatus, type Material, type MaterialUnit } from '@/lib/api'

type InventoryMaterial = Material & { units: MaterialUnit[] }
type SessionUser = { companyId: string }
const UNIT_STATUSES: MaterialUnit['status'][] = ['AVAILABLE', 'RENTED', 'DAMAGED', 'LOST']
const STATUS_LABEL: Record<MaterialUnit['status'], string> = { AVAILABLE: 'Disponível', RENTED: 'Alugado', DAMAGED: 'Danificado', LOST: 'Perdido' }

export function InventoryPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser).companyId
  const [materials, setMaterials] = useState<InventoryMaterial[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [active, setActive] = useState<InventoryMaterial | null>(null)
  const [materialToDelete, setMaterialToDelete] = useState<InventoryMaterial | null>(null)
  const [unitToDelete, setUnitToDelete] = useState<MaterialUnit | null>(null)
  const [deletingMaterialId, setDeletingMaterialId] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Mobiliário')
  const [description, setDescription] = useState('')
  const [newCode, setNewCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function refresh() {
    setLoading(true)
    try {
      setMaterials(await listMaterials(companyId))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { void refresh() }, [companyId])

  const categories = ['Todas', ...new Set(materials.map((item) => item.category))]
  const filtered = useMemo(() => materials.filter((item) =>
    (selectedCategory === 'Todas' || item.category === selectedCategory)
      && `${item.name} ${item.description || ''}`.toLowerCase().includes(searchTerm.toLowerCase()),
  ), [materials, searchTerm, selectedCategory])

  function nextUnitCode() {
    const highestNumber = materials
      .flatMap((material) => material.units)
      .reduce((highest, unit) => {
        const match = /^UNIT-(\d+)$/i.exec(unit.code)
        return match ? Math.max(highest, Number(match[1])) : highest
      }, 0)
    return `UNIT-${String(highestNumber + 1).padStart(3, '0')}`
  }

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const material = await addMaterial(companyId, { name, category, description })
      setMaterials((current) => [{ ...material, units: [] }, ...current]); setCreateOpen(false); setName(''); setDescription('')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function createUnit(code: string) {
    if (!active) return
    setBusy(true); setError('')
    try {
      const unit = await addMaterialUnit(companyId, active.id, code)
      const updated = { ...active, units: [...active.units, unit] }
      setActive(updated); setMaterials((items) => items.map((item) => item.id === updated.id ? updated : item)); setNewCode('')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  async function addUnit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    await createUnit(newCode.trim().toUpperCase())
  }

  async function removeMaterial() {
    if (!materialToDelete) return
    const material = materialToDelete
    setMaterialToDelete(null)
    setDeletingMaterialId(material.id)
    setError('')
    try {
      await deleteMaterial(companyId, material.id)
      setMaterials((current) => current.filter((item) => item.id !== material.id))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setDeletingMaterialId('')
    }
  }

  async function changeStatus(unit: MaterialUnit, status: MaterialUnit['status']) {
    if (!active) return
    try {
      const updatedUnit = await setMaterialUnitStatus(companyId, active.id, unit.id, status)
      const updated = { ...active, units: active.units.map((current) => current.id === unit.id ? updatedUnit : current) }
      setActive(updated); setMaterials((items) => items.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(getApiError(err)) }
  }

  async function removeUnit() {
    if (!active || !unitToDelete) return
    const material = active
    const unit = unitToDelete
    setUnitToDelete(null)
    try {
      await deleteMaterialUnit(companyId, material.id, unit.id)
      const updated = { ...material, units: material.units.filter((current) => current.id !== unit.id) }
      setActive(updated); setMaterials((items) => items.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(getApiError(err)) }
  }

  return <div className="mx-auto max-w-7xl space-y-8 text-slate-800">
    <header className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><Package size={16} />Inventário</p><h1 className="text-3xl font-extrabold text-emerald-950">Materiais e unidades</h1><p className="mt-1 text-sm text-slate-600">Catálogo e estado real de cada unidade.</p></div><Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2 bg-emerald-900 text-white"><Plus size={18} />Novo material</Button></header>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <div className="flex flex-col gap-4 rounded-xl border border-emerald-900/10 bg-white p-4 md:flex-row"><div className="relative flex-1"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Pesquisar materiais" className="w-full rounded-lg border bg-slate-50 py-2 pl-10 pr-3 text-sm" /></div><label className="flex items-center gap-2 text-sm"><Filter size={17} /><select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="rounded-lg border bg-slate-50 px-3 py-2">{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    {!loading && filtered.length > 0 && <section className="space-y-3 md:hidden" aria-label="Materiais do inventário">{filtered.map((item) => <article key={item.id} className="space-y-3 rounded-xl border border-emerald-900/10 bg-white p-4"><div><h2 className="font-bold text-emerald-950">{item.name}</h2><p className="mt-1 text-sm text-slate-600">{item.description || 'Sem descrição'}</p></div><dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm"><div><dt className="text-xs text-slate-500">Categoria</dt><dd className="mt-1 font-medium">{item.category}</dd></div><div><dt className="text-xs text-slate-500">Unidades</dt><dd className="mt-1 font-medium">{item.units.length}</dd></div><div><dt className="text-xs text-slate-500">Disponíveis</dt><dd className="mt-1 font-medium">{item.units.filter((unit) => unit.status === 'AVAILABLE').length}</dd></div></dl><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setActive(item)}>Gerir unidades</Button><Button type="button" size="sm" variant="danger" aria-label={`Apagar material ${item.name}`} isLoading={deletingMaterialId === item.id} onClick={() => setMaterialToDelete(item)}><Trash2 size={15} /></Button></div></article>)}</section>}
    {loading ? <LoadingState label="A carregar inventário..." /> : filtered.length ? <div className="hidden overflow-hidden rounded-xl border border-emerald-900/10 bg-white md:block"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-emerald-950/5 text-xs uppercase text-emerald-900"><tr><th className="px-5 py-3">Material</th><th className="px-5 py-3">Categoria</th><th className="px-5 py-3">Unidades</th><th className="px-5 py-3">Disponíveis</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y">{filtered.map((item) => <tr key={item.id}><td className="px-5 py-4"><p className="font-semibold">{item.name}</p><p className="text-xs text-slate-500">{item.description || 'Sem descrição'}</p></td><td className="px-5 py-4">{item.category}</td><td className="px-5 py-4">{item.units.length}</td><td className="px-5 py-4">{item.units.filter((unit) => unit.status === 'AVAILABLE').length}</td><td className="px-5 py-4 text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setActive(item)}>Gerir unidades</Button><Button type="button" size="sm" variant="danger" aria-label={`Apagar material ${item.name}`} isLoading={deletingMaterialId === item.id} onClick={() => setMaterialToDelete(item)}><Trash2 size={15} /></Button></div></td></tr>)}</tbody></table></div></div> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-600">{materials.length ? 'Nenhum material corresponde à pesquisa.' : 'Ainda não há materiais no inventário.'}</p>}

    {createOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={create} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">Novo material</h2><label className="block text-sm">Nome<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Categoria<input required value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><label className="block text-sm">Descrição<textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded border p-2" /></label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancelar</Button><Button type="submit" isLoading={busy}>Guardar</Button></div></form></div>}
    {active && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><section className="max-h-[90vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-xl bg-white p-6 shadow-xl"><header className="flex justify-between"><div><h2 className="text-xl font-bold">{active.name}</h2><p className="text-sm text-slate-500">Unidades e respetivo estado</p></div><button type="button" onClick={() => setActive(null)} aria-label="Fechar">×</button></header><form onSubmit={addUnit} className="flex gap-2"><input required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Código da unidade" className="min-w-0 flex-1 rounded-lg border p-2" /><Button type="submit" isLoading={busy}>Adicionar</Button></form><Button type="button" variant="outline" isLoading={busy} onClick={() => void createUnit(nextUnitCode())}>Adicionar automaticamente ({nextUnitCode()})</Button>{active.units.length ? <div className="divide-y">{active.units.map((unit) => <div key={unit.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span className="font-mono text-sm">{unit.code}</span><div className="flex items-center gap-2"><span className="text-slate-500">{unit.status === 'AVAILABLE' ? <CheckCircle2 size={16} /> : unit.status === 'RENTED' ? <Clock size={16} /> : unit.status === 'DAMAGED' ? <AlertTriangle size={16} /> : <XCircle size={16} />}</span><select value={unit.status} onChange={(e) => void changeStatus(unit, e.target.value as MaterialUnit['status'])} className="rounded border px-2 py-1 text-sm">{UNIT_STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}</select><button type="button" onClick={() => setUnitToDelete(unit)} className="text-rose-700" aria-label={`Remover ${unit.code}`}><Trash2 size={15} /></button></div></div>)}</div> : <p className="text-sm text-slate-500">Este material ainda não tem unidades.</p>}</section></div>}
    <ConfirmDialog
      open={materialToDelete !== null}
      message={materialToDelete ? `Apagar o material "${materialToDelete.name}"? Só é possível apagar materiais sem unidades nem associações a pacotes.` : ''}
      onConfirm={() => void removeMaterial()}
      onCancel={() => setMaterialToDelete(null)}
    />
    <ConfirmDialog
      open={unitToDelete !== null}
      message={unitToDelete ? `Remover a unidade "${unitToDelete.code}"? Unidades com aluguer associado não podem ser removidas.` : ''}
      onConfirm={() => void removeUnit()}
      onCancel={() => setUnitToDelete(null)}
    />
  </div>
}

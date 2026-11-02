import { useCallback, useState } from 'react'
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Layers, 
  Tag, 
  Trash2, 
  Boxes,
  QrCode,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

interface MaterialUnit {
  id: string
  code: string
  status: 'AVAILABLE' | 'RENTED' | 'DAMAGED' | 'LOST'
}

interface Material {
  id: string
  name: string
  category: string
  description: string
  units: MaterialUnit[]
}

const INITIAL_MATERIALS: Material[] = [
  {
    id: '1',
    name: 'Cadeira Tiffany Branca',
    category: 'Mobiliário',
    description: 'Cadeira em resina branca de alta resistência para banquetes e cerimónias.',
    units: [
      { id: 'u1', code: 'CHAIR-001', status: 'AVAILABLE' },
      { id: 'u2', code: 'CHAIR-002', status: 'AVAILABLE' },
      { id: 'u3', code: 'CHAIR-003', status: 'RENTED' },
      { id: 'u4', code: 'CHAIR-004', status: 'DAMAGED' },
    ],
  },
  {
    id: '2',
    name: 'Mesa Redonda 8 Lugares',
    category: 'Mobiliário',
    description: 'Mesa de madeira dobrável com diâmetro de 1.80m.',
    units: [
      { id: 'u5', code: 'TABLE-001', status: 'AVAILABLE' },
      { id: 'u6', code: 'TABLE-002', status: 'AVAILABLE' },
    ],
  },
]

export function InventoryPage() {
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas')
  
  const [isNewMaterialModalOpen, setIsNewMaterialModalOpen] = useState(false)
  const [activeMaterialForUnits, setActiveMaterialForUnits] = useState<Material | null>(null)

  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('Mobiliário')
  const [newDescription, setNewDescription] = useState('')

  const [newUnitCode, setNewUnitCode] = useState('')
  const [pendingDeletion, setPendingDeletion] = useState<(() => void) | null>(null)
  const closeUnitsModal = useCallback(() => setActiveMaterialForUnits(null), [])
  const closeNewMaterialModal = useCallback(() => setIsNewMaterialModalOpen(false), [])

  useDismissibleModal(activeMaterialForUnits !== null, closeUnitsModal)
  useDismissibleModal(isNewMaterialModalOpen, closeNewMaterialModal)

  const categories = ['Todas', ...Array.from(new Set(materials.map((m) => m.category)))]

  const filteredMaterials = materials.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  function handleCreateMaterial(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return

    const newMaterial: Material = {
      id: crypto.randomUUID(),
      name: newName,
      category: newCategory,
      description: newDescription,
      units: [],
    }

    setMaterials([newMaterial, ...materials])
    setNewName('')
    setNewDescription('')
    setIsNewMaterialModalOpen(false)
  }

  function handleAddUnit(e: React.FormEvent) {
    e.preventDefault()
    if (!newUnitCode.trim() || !activeMaterialForUnits) return

    const updatedUnits: MaterialUnit[] = [
      ...activeMaterialForUnits.units,
      {
        id: crypto.randomUUID(),
        code: newUnitCode.trim().toUpperCase(),
        status: 'AVAILABLE',
      },
    ]

    const updatedMaterials = materials.map((m) => 
      m.id === activeMaterialForUnits.id ? { ...m, units: updatedUnits } : m
    )

    setMaterials(updatedMaterials)
    setActiveMaterialForUnits({ ...activeMaterialForUnits, units: updatedUnits })
    setNewUnitCode('')
  }

  function handleUpdateUnitStatus(unitId: string, newStatus: MaterialUnit['status']) {
    if (!activeMaterialForUnits) return

    const updatedUnits = activeMaterialForUnits.units.map((u) => 
      u.id === unitId ? { ...u, status: newStatus } : u
    )

    const updatedMaterials = materials.map((m) => 
      m.id === activeMaterialForUnits.id ? { ...m, units: updatedUnits } : m
    )

    setMaterials(updatedMaterials)
    setActiveMaterialForUnits({ ...activeMaterialForUnits, units: updatedUnits })
  }

  function handleDeleteUnit(unitId: string) {
    if (!activeMaterialForUnits) return

    setPendingDeletion(() => () => {
      const updatedUnits = activeMaterialForUnits.units.filter((u) => u.id !== unitId)
      const updatedMaterials = materials.map((m) =>
        m.id === activeMaterialForUnits.id ? { ...m, units: updatedUnits } : m
      )

      setMaterials(updatedMaterials)
      setActiveMaterialForUnits({ ...activeMaterialForUnits, units: updatedUnits })
      setPendingDeletion(null)
    })
  }

  function renderStatusBadge(status: MaterialUnit['status']) {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 size={12} /> Disponível
          </span>
        )
      case 'RENTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-semibold">
            <Clock size={12} /> Alugado
          </span>
        )
      case 'DAMAGED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-orange-100 text-orange-800 text-xs font-semibold">
            <AlertTriangle size={12} /> Danificado
          </span>
        )
      case 'LOST':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 text-xs font-semibold">
            <XCircle size={12} /> Perdido
          </span>
        )
    }
  }

  return (
    <div className="modern-page mx-auto max-w-7xl space-y-8">
      <ModernPageHeader
        eyebrow="Gestão de inventário e ativos"
        title="Tudo o que possui, sob controlo."
        description="Gira materiais, unidades físicas e disponibilidade num só lugar."
        icon={Package}
        action={(
          <Button
          onClick={() => setIsNewMaterialModalOpen(true)}
          > <Plus size={18} /> Novo material </Button>
        )}
      />

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-white p-4 rounded-xl border border-emerald-900/10 shadow-xs">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar por nome ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-emerald-800 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-950/5 border-b border-emerald-900/10 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <th className="py-3.5 px-6">Material</th>
                <th className="py-3.5 px-6">Categoria</th>
                <th className="py-3.5 px-6">Controlo de Unidades Físicas</th>
                <th className="py-3.5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map((item) => {
                  const total = item.units.length
                  const available = item.units.filter((u) => u.status === 'AVAILABLE').length

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-emerald-950">{item.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description || 'Sem descrição'}</div>
                      </td>

                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-900/10 text-emerald-900 text-xs font-medium">
                          <Tag size={12} />
                          {item.category}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <button
                          onClick={() => setActiveMaterialForUnits(item)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-colors cursor-pointer border border-emerald-900/10"
                        >
                          <Boxes size={16} className="text-emerald-800" />
                          <span className="font-bold">{available}</span>
                          <span className="text-xs text-slate-600">disponíveis de {total} total</span>
                        </button>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => setActiveMaterialForUnits(item)}
                          className="px-3 py-1.5 text-xs font-medium bg-emerald-900 text-white rounded-lg hover:bg-emerald-950 transition-colors cursor-pointer"
                        >
                          Gerir Unidades
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    Nenhum material encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeMaterialForUnits && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeUnitsModal()
        }}>
          <div className="bg-white rounded-2xl shadow-2xl border border-emerald-900/10 w-full max-w-2xl p-6 sm:p-8 relative space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Unidades Físicas Individuais</span>
                <h2 className="text-xl font-bold text-emerald-950">{activeMaterialForUnits.name}</h2>
              </div>
              <button 
                onClick={() => setActiveMaterialForUnits(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUnit} className="flex gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="relative flex-1">
                <QrCode size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="text"
                  placeholder="Código da unidade (ex: CHAIR-005)"
                  value={newUnitCode}
                  onChange={(e) => setNewUnitCode(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 uppercase focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>
              <Button type="submit" className="bg-emerald-900 hover:bg-emerald-950 text-white cursor-pointer">
                <Plus size={16} /> Adicionar Unidade
              </Button>
            </form>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Lista de Unidades Registadas ({activeMaterialForUnits.units.length})
              </h3>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {activeMaterialForUnits.units.length > 0 ? (
                  activeMaterialForUnits.units.map((unit) => (
                    <div key={unit.id} className="flex items-center justify-between p-3.5 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-emerald-950 bg-emerald-900/10 px-2.5 py-1 rounded-md text-xs">
                          {unit.code}
                        </span>
                        {renderStatusBadge(unit.status)}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={unit.status}
                          onChange={(e) => handleUpdateUnitStatus(unit.id, e.target.value as MaterialUnit['status'])}
                          className="text-xs bg-slate-100 border border-slate-200 rounded-md px-2 py-1 font-medium text-slate-700 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-emerald-800"
                        >
                          <option value="AVAILABLE">Disponível</option>
                          <option value="RENTED">Alugado</option>
                          <option value="DAMAGED">Danificado</option>
                          <option value="LOST">Perdido</option>
                        </select>

                        <button
                          onClick={() => handleDeleteUnit(unit.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Remover unidade"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    Ainda não existem unidades físicas registadas para este material.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setActiveMaterialForUnits(null)}
                className="cursor-pointer"
              >
                Concluir e Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {isNewMaterialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeNewMaterialModal()
        }}>
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-900/10 w-full max-w-lg p-6 sm:p-8 relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-emerald-950 flex items-center gap-2">
                <Layers size={20} className="text-emerald-800" /> Registar Novo Material
              </h2>
              <button 
                onClick={() => setIsNewMaterialModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nome do Material
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Cadeira Tiffany Dourada"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Categoria
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 cursor-pointer"
                >
                  <option value="Mobiliário">Mobiliário</option>
                  <option value="Estruturas">Estruturas</option>
                  <option value="Iluminação">Iluminação</option>
                  <option value="Som e Audiovisual">Som e Audiovisual</option>
                  <option value="Decoração">Decoração</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Descrição / Notas
                </label>
                <textarea
                  rows={3}
                  placeholder="Insira detalhes técnicos..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsNewMaterialModalOpen(false)}
                  className="cursor-pointer"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-900 hover:bg-emerald-950 text-white cursor-pointer"
                >
                  Guardar Material
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeletion !== null}
        message="Tem a certeza de que pretende eliminar esta unidade?"
        onConfirm={() => pendingDeletion?.()}
        onCancel={() => setPendingDeletion(null)}
      />
    </div>
  )
}
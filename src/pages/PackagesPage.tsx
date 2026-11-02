import { useCallback, useState } from 'react'
import { CheckCircle2, Layers3, PackagePlus, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

interface PackageMaterial {
  materialName: string
  quantity: number
}

interface MaterialPackage {
  id: string
  name: string
  eventType: string
  description: string
  materials: PackageMaterial[]
}

const MATERIALS = [
  'Cadeira Tiffany Branca',
  'Mesa Redonda 8 Lugares',
  'Tenda Piramidal 10x10m',
  'Toalha de Mesa Branca',
  'Iluminação Decorativa',
]

const INITIAL_PACKAGES: MaterialPackage[] = [
  {
    id: '1',
    name: 'Pacote Casamento Prata',
    eventType: 'Casamento',
    description: 'Estrutura base para uma celebração elegante até 100 convidados.',
    materials: [
      { materialName: 'Cadeira Tiffany Branca', quantity: 100 },
      { materialName: 'Mesa Redonda 8 Lugares', quantity: 12 },
      { materialName: 'Toalha de Mesa Branca', quantity: 12 },
    ],
  },
  {
    id: '2',
    name: 'Pacote Gala Empresarial',
    eventType: 'Evento corporativo',
    description: 'Equipamento essencial para uma gala ou conferência empresarial.',
    materials: [
      { materialName: 'Cadeira Tiffany Branca', quantity: 80 },
      { materialName: 'Mesa Redonda 8 Lugares', quantity: 10 },
      { materialName: 'Iluminação Decorativa', quantity: 4 },
    ],
  },
]

export function PackagesPage() {
  const [packages, setPackages] = useState<MaterialPackage[]>(INITIAL_PACKAGES)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [eventType, setEventType] = useState('Casamento')
  const [description, setDescription] = useState('')
  const [selectedMaterials, setSelectedMaterials] = useState<PackageMaterial[]>([
    { materialName: MATERIALS[0], quantity: 1 },
  ])
  const [pendingDeletion, setPendingDeletion] = useState<(() => void) | null>(null)
  const closeModal = useCallback(() => setIsModalOpen(false), [])

  useDismissibleModal(isModalOpen, closeModal)

  function requestMaterialRemoval(index: number) {
    setPendingDeletion(() => () => {
      setSelectedMaterials((current) => current.filter((_, materialIndex) => materialIndex !== index))
      setPendingDeletion(null)
    })
  }

  function updateMaterial(index: number, field: 'materialName' | 'quantity', value: string) {
    setSelectedMaterials((current) =>
      current.map((material, materialIndex) =>
        materialIndex === index
          ? { ...material, [field]: field === 'quantity' ? Math.max(1, Number(value)) : value }
          : material,
      ),
    )
  }

  function handleCreatePackage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || selectedMaterials.length === 0) return

    setPackages((current) => [
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        eventType,
        description: description.trim() || 'Pacote personalizado de materiais.',
        materials: selectedMaterials,
      },
      ...current,
    ])
    setName('')
    setDescription('')
    setSelectedMaterials([{ materialName: MATERIALS[0], quantity: 1 }])
    setIsModalOpen(false)
  }

  return (
    <div className="modern-page space-y-8">
      <ModernPageHeader
        eyebrow="Catálogo comercial"
        title="Pacotes prontos para vender melhor."
        description="Crie combinações pré-definidas de materiais para acelerar cada reserva."
        icon={Layers3}
        action={(
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            Novo pacote
          </Button>
        )}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {packages.map((materialPackage) => (
          <article
            key={materialPackage.id}
            className="rounded-xl border border-black/5 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f8ead5] text-[#a15c1d]">
                <Layers3 size={21} />
              </span>
              <div>
                <h2 className="font-extrabold text-[#20231f]">{materialPackage.name}</h2>
                <p className="mt-1 text-xs font-semibold text-[#a15c1d]">
                  {materialPackage.eventType}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#6b706b]">{materialPackage.description}</p>
            <div className="mt-4 border-t border-black/5 pt-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#858a84]">
                Materiais incluídos
              </p>
              <ul className="space-y-2">
                {materialPackage.materials.map((material) => (
                  <li key={material.materialName} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-[#30483e]">
                      <CheckCircle2 size={15} className="text-emerald-700" />
                      {material.materialName}
                    </span>
                    <span className="font-bold text-[#20231f]">x{material.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <form onSubmit={handleCreatePackage} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#20231f]">Novo pacote</h2>
                <p className="mt-1 text-sm text-[#6b706b]">Associe materiais e quantidades ao pacote.</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Fechar">
                <X size={20} className="text-[#6b706b]" />
              </button>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-[#30483e]">
                Nome do pacote
                <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" />
              </label>
              <label className="block text-sm font-semibold text-[#30483e]">
                Tipo de evento
                <select value={eventType} onChange={(event) => setEventType(event.target.value)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800">
                  <option>Casamento</option>
                  <option>Aniversário</option>
                  <option>Evento corporativo</option>
                  <option>Batizado</option>
                  <option>Outro</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-[#30483e]">
                Descrição
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" />
              </label>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#30483e]">Materiais</p>
                  <button type="button" onClick={() => setSelectedMaterials((current) => [...current, { materialName: MATERIALS[0], quantity: 1 }])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                    <PackagePlus size={15} /> Adicionar material
                  </button>
                </div>
                <div className="space-y-2">
                  {selectedMaterials.map((material, index) => (
                    <div key={`${material.materialName}-${index}`} className="flex gap-2">
                      <select value={material.materialName} onChange={(event) => updateMaterial(index, 'materialName', event.target.value)} className="min-w-0 flex-1 rounded-lg border border-black/10 px-3 py-2 text-sm">
                        {MATERIALS.map((availableMaterial) => <option key={availableMaterial}>{availableMaterial}</option>)}
                      </select>
                      <input type="number" min="1" value={material.quantity} onChange={(event) => updateMaterial(index, 'quantity', event.target.value)} className="w-20 rounded-lg border border-black/10 px-3 py-2 text-sm" aria-label={`Quantidade de ${material.materialName}`} />
                      {selectedMaterials.length > 1 && (
                        <button
                          type="button"
                          onClick={() => requestMaterialRemoval(index)}
                          aria-label="Remover material"
                        >
                          <X size={17} className="text-[#6b706b]" />
                        </button>
                      )}

                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Button type="submit" className="mt-6 w-full bg-emerald-900 text-white hover:bg-emerald-950">
              Guardar pacote
            </Button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeletion !== null}
        message="Tem a certeza de que pretende remover este material do pacote?"
        onConfirm={() => pendingDeletion?.()}
        onCancel={() => setPendingDeletion(null)}
      />
    </div>
  )
}

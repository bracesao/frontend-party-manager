import { useState } from 'react'
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Layers, 
  Tag, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Boxes 
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

// Interface baseada na tabela MATERIAL do banco de dados
interface Material {
  id: string
  name: string
  category: string
  description: string
  totalUnits: number
  availableUnits: number
}

// Dados simulados para visualização inicial
const INITIAL_MATERIALS: Material[] = [
  {
    id: '1',
    name: 'Cadeira Tiffany Branca',
    category: 'Mobiliário',
    description: 'Cadeira em resina branca de alta resistência para banquetes e cerimónias.',
    totalUnits: 150,
    availableUnits: 120,
  },
  {
    id: '2',
    name: 'Mesa Redonda 8 Lugares',
    category: 'Mobiliário',
    description: 'Mesa de madeira dobrável com diâmetro de 1.80m.',
    totalUnits: 20,
    availableUnits: 15,
  },
  {
    id: '3',
    name: 'Tenda Piramidal 10x10m',
    category: 'Estruturas',
    description: 'Tenda impermeável com estrutura em alumínio reforçado.',
    totalUnits: 4,
    availableUnits: 2,
  },
  {
    id: '4',
    name: 'Refletor LED RGB 54x3W',
    category: 'Iluminação',
    description: 'Iluminação cénica para ambientes internos e externos.',
    totalUnits: 30,
    availableUnits: 28,
  },
]

export function InventoryPage() {
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Estados do Formulário de Novo Material
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('Mobiliário')
  const [newDescription, setNewDescription] = useState('')

  // Lista de categorias únicas para o filtro
  const categories = ['Todas', ...Array.from(new Set(materials.map((m) => m.category)))]

  // Filtragem dinâmica por pesquisa e categoria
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
      totalUnits: 0,
      availableUnits: 0,
    }

    setMaterials([newMaterial, ...materials])
    setNewName('')
    setNewDescription('')
    setIsModalOpen(false)
  }

  return (
    <div className="space-y-8 p-6 lg:p-8 bg-[#FBF9F5] min-h-screen text-slate-800">
      
      {/* ------------------------------------------------------------- */}
      {/* CABEÇALHO DA PÁGINA DE INVENTÁRIO                             */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-emerald-900/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
            <Package size={16} /> Gestão de Catálogo
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
            Catálogo de Materiais
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Registe e organize os tipos de equipamentos disponíveis para reserva.
          </p>
        </div>

        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-900 hover:bg-emerald-950 text-white font-medium flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Plus size={18} />
          <span>Novo Material</span>
        </Button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* BARRA DE PESQUISA E FILTROS                                   */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-white p-4 rounded-xl border border-emerald-900/10 shadow-xs">
        {/* Campo de Pesquisa */}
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

        {/* Filtro por Categoria */}
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-emerald-800 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TABELA DE MATERIAIS                                           */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-950/5 border-b border-emerald-900/10 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <th className="py-3.5 px-6">Material</th>
                <th className="py-3.5 px-6">Categoria</th>
                <th className="py-3.5 px-6">Unidades Registadas</th>
                <th className="py-3.5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Nome e Descrição */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-emerald-950">{item.name}</div>
                      <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description || 'Sem descrição'}</div>
                    </td>

                    {/* Categoria */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-900/10 text-emerald-900 text-xs font-medium">
                        <Tag size={12} />
                        {item.category}
                      </span>
                    </td>

                    {/* Contagem de Unidades */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Boxes size={16} className="text-slate-400" />
                        <span className="font-semibold text-slate-800">{item.availableUnits}</span>
                        <span className="text-slate-400 text-xs">/ {item.totalUnits} disponíveis</span>
                      </div>
                    </td>

                    {/* Opções de Ação */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          title="Editar" 
                          className="p-1.5 text-slate-400 hover:text-emerald-900 rounded-md hover:bg-emerald-900/10 transition-colors cursor-pointer"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          title="Eliminar" 
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    Nenhum material encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: REGISTAR NOVO MATERIAL (`material`)                    */}
      {/* ------------------------------------------------------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-900/10 w-full max-w-lg p-6 sm:p-8 relative space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-emerald-950 flex items-center gap-2">
                <Layers size={20} className="text-emerald-800" /> Registar Novo Material
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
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
                  placeholder="Insira detalhes técnicos, dimensões ou especificações..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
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
    </div>
  )
}
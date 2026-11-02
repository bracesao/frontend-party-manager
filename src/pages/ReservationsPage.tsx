import { useCallback, useState } from 'react'
import { 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  User,
  ArrowUpRight,
  Eye
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

// Interface alinhada com o modelo de dados (RESERVATION e RESERVATION_ITEM)
export interface ReservationItem {
  id: string
  materialName: string
  quantity: number
  unitPrice: number
}

export interface Reservation {
  id: string
  code: string
  clientName: string
  clientPhone: string
  eventName: string
  startDate: string
  endDate: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  totalAmount: number
  items: ReservationItem[]
}

// Dados simulados para visualização inicial
const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: '1',
    code: 'RES-2026-001',
    clientName: 'António Silva',
    clientPhone: '+244 923 000 111',
    eventName: 'Casamento Quinta das Roseiras',
    startDate: '2026-11-05',
    endDate: '2026-11-07',
    status: 'CONFIRMED',
    totalAmount: 450000,
    items: [
      { id: 'i1', materialName: 'Cadeira Tiffany Branca', quantity: 100, unitPrice: 3500 },
      { id: 'i2', materialName: 'Mesa Redonda 8 Lugares', quantity: 10, unitPrice: 10000 },
    ],
  },
  {
    id: '2',
    code: 'RES-2026-002',
    clientName: 'Empresa Kwanza Tech',
    clientPhone: '+244 912 345 678',
    eventName: 'Gala Anual de Fim de Ano',
    startDate: '2026-11-12',
    endDate: '2026-11-13',
    status: 'PENDING',
    totalAmount: 280000,
    items: [
      { id: 'i3', materialName: 'Tenda Piramidal 10x10m', quantity: 1, unitPrice: 280000 },
    ],
  },
  {
    id: '3',
    code: 'RES-2026-003',
    clientName: 'Maria Domingos',
    clientPhone: '+244 944 888 999',
    eventName: 'Aniversário de 30 Anos',
    startDate: '2026-10-20',
    endDate: '2026-10-21',
    status: 'COMPLETED',
    totalAmount: 120000,
    items: [
      { id: 'i4', materialName: 'Mesa Redonda 8 Lugares', quantity: 4, unitPrice: 10000 },
      { id: 'i5', materialName: 'Cadeira Tiffany Branca', quantity: 20, unitPrice: 4000 },
    ],
  },
]

export function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')

  // Modais
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const closeNewModal = useCallback(() => setIsNewModalOpen(false), [])
  const closeReservationDetails = useCallback(() => setSelectedReservation(null), [])

  useDismissibleModal(isNewModalOpen, closeNewModal)
  useDismissibleModal(selectedReservation !== null, closeReservationDetails)

  // Formulário Nova Reserva
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [eventName, setEventName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [totalAmount, setTotalAmount] = useState('')

  // Filtros
  const filteredReservations = reservations.filter((item) => {
    const matchesSearch = 
      item.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  // Criar Reserva Simples
  function handleCreateReservation(e: React.FormEvent) {
    e.preventDefault()
    if (!clientName || !startDate || !endDate) return

    const newRes: Reservation = {
      id: crypto.randomUUID(),
      code: `RES-2026-${String(reservations.length + 1).padStart(3, '0')}`,
      clientName,
      clientPhone,
      eventName: eventName || 'Evento Geral',
      startDate,
      endDate,
      status: 'PENDING',
      totalAmount: Number(totalAmount) || 0,
      items: [],
    }

    setReservations([newRes, ...reservations])
    setIsNewModalOpen(false)

    // Reset campos
    setClientName('')
    setClientPhone('')
    setEventName('')
    setStartDate('')
    setEndDate('')
    setTotalAmount('')
  }

  // Alterar Estado da Reserva
  function handleUpdateStatus(id: string, newStatus: Reservation['status']) {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    )
    if (selectedReservation && selectedReservation.id === id) {
      setSelectedReservation({ ...selectedReservation, status: newStatus })
    }
  }

  // Helper de Badge de Estado
  function renderStatusBadge(status: Reservation['status']) {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-semibold">
            <Clock size={12} /> Pendente
          </span>
        )
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 size={12} /> Confirmada
          </span>
        )
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-800 text-xs font-semibold">
            <ArrowUpRight size={12} /> Concluída
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 text-xs font-semibold">
            <XCircle size={12} /> Cancelada
          </span>
        )
    }
  }

  // Formatação de Moeda Kwanza
  function formatKwanza(val: number) {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <div className="modern-page mx-auto max-w-7xl space-y-8">
      
      <ModernPageHeader
        eyebrow="Gestão de eventos e agendamentos"
        title="Cada evento, no momento certo."
        description="Acompanhe reservas, clientes e disponibilidade de datas sem perder nenhum detalhe."
        icon={Calendar}
        action={(
          <Button
          onClick={() => setIsNewModalOpen(true)}
          > <Plus size={18} /> Nova reserva </Button>
        )}
      />

      {/* Barra de Pesquisa e Filtros */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-white p-4 rounded-xl border border-emerald-900/10 shadow-xs">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar por código, cliente ou nome do evento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-emerald-800 shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 cursor-pointer"
          >
            <option value="ALL">Todos os Estados</option>
            <option value="PENDING">Pendente</option>
            <option value="CONFIRMED">Confirmada</option>
            <option value="COMPLETED">Concluída</option>
            <option value="CANCELLED">Cancelada</option>
          </select>
        </div>
      </div>

      {/* Tabela de Reservas */}
      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-950/5 border-b border-emerald-900/10 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <th className="py-3.5 px-6">Código / Evento</th>
                <th className="py-3.5 px-6">Cliente</th>
                <th className="py-3.5 px-6">Período</th>
                <th className="py-3.5 px-6">Estado</th>
                <th className="py-3.5 px-6 text-right">Valor Total</th>
                <th className="py-3.5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredReservations.length > 0 ? (
                filteredReservations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-mono text-xs font-bold text-emerald-800 bg-emerald-900/10 inline-block px-2 py-0.5 rounded-md mb-1">
                        {item.code}
                      </div>
                      <div className="font-semibold text-emerald-950">{item.eventName}</div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-medium text-slate-800 flex items-center gap-1.5">
                        <User size={14} className="text-slate-400" />
                        {item.clientName}
                      </div>
                      <div className="text-xs text-slate-500 pl-5">{item.clientPhone || 'Sem telefone'}</div>
                    </td>

                    <td className="py-4 px-6 text-xs text-slate-600">
                      <div><span className="font-medium text-slate-700">De:</span> {item.startDate}</div>
                      <div><span className="font-medium text-slate-700">Até:</span> {item.endDate}</div>
                    </td>

                    <td className="py-4 px-6">
                      {renderStatusBadge(item.status)}
                    </td>

                    <td className="py-4 px-6 text-right font-bold text-emerald-950">
                      {formatKwanza(item.totalAmount)}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => setSelectedReservation(item)}
                        className="p-1.5 text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Ver Detalhes"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Nenhuma reserva encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: VER DETALHES DA RESERVA */}
      {selectedReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeReservationDetails()
        }}>
          <div className="bg-white rounded-2xl shadow-2xl border border-emerald-900/10 w-full max-w-xl p-6 sm:p-8 relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-800">{selectedReservation.code}</span>
                <h2 className="text-xl font-bold text-emerald-950">{selectedReservation.eventName}</h2>
              </div>
              <button 
                onClick={() => setSelectedReservation(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs border border-slate-200">
              <div>
                <span className="text-slate-500 block">Cliente</span>
                <span className="font-bold text-slate-800 text-sm">{selectedReservation.clientName}</span>
                <span className="block text-slate-500 mt-0.5">{selectedReservation.clientPhone}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Estado Atual</span>
                <div className="mt-1">{renderStatusBadge(selectedReservation.status)}</div>
              </div>
              <div>
                <span className="text-slate-500 block">Data de Levantamento</span>
                <span className="font-semibold text-slate-800">{selectedReservation.startDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Data de Devolução</span>
                <span className="font-semibold text-slate-800">{selectedReservation.endDate}</span>
              </div>
            </div>

            {/* Alterar Estado Rápido */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Alterar Estado da Reserva
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedReservation.id, 'PENDING')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                >
                  Pendente
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedReservation.id, 'CONFIRMED')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                >
                  Confirmada
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedReservation.id, 'COMPLETED')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 cursor-pointer"
                >
                  Concluir
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedReservation.id, 'CANCELLED')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>

            {/* Materiais Associados */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Materiais Reservados
              </span>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white text-xs">
                {selectedReservation.items.length > 0 ? (
                  selectedReservation.items.map((item) => (
                    <div key={item.id} className="p-3 flex justify-between items-center">
                      <span className="font-medium text-slate-800">{item.materialName} ({item.quantity}x)</span>
                      <span className="font-semibold text-slate-900">{formatKwanza(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-slate-400">
                    Ainda não foram associados itens específicos a esta reserva.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
              <div>
                <span className="text-xs text-slate-500 block">Total</span>
                <span className="text-lg font-extrabold text-emerald-950">{formatKwanza(selectedReservation.totalAmount)}</span>
              </div>
              <Button variant="outline" onClick={() => setSelectedReservation(null)} className="cursor-pointer">
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CRIAR NOVA RESERVA */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeNewModal()
        }}>
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-900/10 w-full max-w-lg p-6 sm:p-8 relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-emerald-950 flex items-center gap-2">
                <Calendar size={20} className="text-emerald-800" /> Registar Nova Reserva
              </h2>
              <button 
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReservation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nome do Cliente
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ex: João Baptista"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Telefone de Contacto
                </label>
                <input
                  type="text"
                  placeholder="Ex: +244 923 000 000"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nome / Descrição do Evento
                </label>
                <input
                  type="text"
                  placeholder="Ex: Festa de Graduação"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Levantamento
                  </label>
                  <input
                    required
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Devolução
                  </label>
                  <input
                    required
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Valor Estimado (AOA)
                </label>
                <input
                  type="number"
                  placeholder="Ex: 150000"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsNewModalOpen(false)}
                  className="cursor-pointer"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-900 hover:bg-emerald-950 text-white cursor-pointer"
                >
                  Guardar Reserva
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
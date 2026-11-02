import { useCallback, useState } from 'react'
import { CheckSquare, Plus, Clock, CheckCircle2, AlertCircle, User, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

interface Task {
  id: string
  title: string
  event: string
  assignee: string
  dueDate: string
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
}

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Carregar cadeiras Tiffany para o camião',
    event: 'Casamento Quinta das Roseiras',
    assignee: 'Rafael E. Benção',
    dueDate: '2026-11-04',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
  },
  {
    id: '2',
    title: 'Verificar montagem da Tenda 10x10m',
    event: 'Gala Anual Kwanza Tech',
    assignee: 'Manuel Mazunga',
    dueDate: '2026-11-11',
    status: 'TODO',
    priority: 'MEDIUM',
  },
  {
    id: '3',
    title: 'Conferência de inventário pós-evento',
    event: 'Aniversário Maria Domingos',
    assignee: 'João K. C. Simão',
    dueDate: '2026-10-22',
    status: 'DONE',
    priority: 'LOW',
  },
]

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [pendingDeletion, setPendingDeletion] = useState<(() => void) | null>(null)

  const [title, setTitle] = useState('')
  const [event, setEvent] = useState('')
  const [assignee, setAssignee] = useState('')
  const [dueDate, setDueDate] = useState('')
  const priority: Task['priority'] = 'MEDIUM'
  const closeModal = useCallback(() => setIsModalOpen(false), [])

  useDismissibleModal(isModalOpen, closeModal)

  function handleCreateTask(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      event: event || 'Evento Geral',
      assignee: assignee || 'Equipa',
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      status: 'TODO',
      priority,
    }

    setTasks([newTask, ...tasks])
    setIsModalOpen(false)
    setTitle('')
    setEvent('')
    setAssignee('')
    setDueDate('')
  }

  function handleUpdateStatus(id: string, newStatus: Task['status']) {
    setTasks(tasks.map((t) => t.id === id ? { ...t, status: newStatus } : t))
  }

  function handleDeleteTask(id: string) {
    setPendingDeletion(() => () => {
      setTasks((current) => current.filter((task) => task.id !== id))
      setPendingDeletion(null)
    })
  }

  return (
    <div className="modern-page mx-auto max-w-7xl space-y-8">
      <ModernPageHeader
        eyebrow="Operações e tarefas"
        title="A equipa alinhada, o evento impecável."
        description="Organize entregas, montagens e logística de cada evento num fluxo simples."
        icon={CheckSquare}
        action={(
          <Button
          onClick={() => setIsModalOpen(true)}
          > <Plus size={18} /> Nova tarefa </Button>
        )}
      />

      {/* Quadro de Tarefas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Coluna: A Fazer */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Clock size={14} className="text-amber-600" /> A Fazer
            </span>
            <span className="bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full text-xs">
              {tasks.filter((t) => t.status === 'TODO').length}
            </span>
          </div>

          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'TODO').map((task) => (
              <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-emerald-950 text-sm">{task.title}</span>
                  <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-medium">{task.event}</div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="flex items-center gap-1 text-slate-600"><User size={12} /> {task.assignee}</span>
                  <button
                    onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                    className="text-emerald-800 font-semibold hover:underline cursor-pointer"
                  >
                    Iniciar &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coluna: Em Progresso */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <AlertCircle size={14} className="text-blue-600" /> Em Progresso
            </span>
            <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full text-xs">
              {tasks.filter((t) => t.status === 'IN_PROGRESS').length}
            </span>
          </div>

          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'IN_PROGRESS').map((task) => (
              <div key={task.id} className="bg-white p-4 rounded-xl border border-blue-200 shadow-xs space-y-2">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-emerald-950 text-sm">{task.title}</span>
                  <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-medium">{task.event}</div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="flex items-center gap-1 text-slate-600"><User size={12} /> {task.assignee}</span>
                  <button
                    onClick={() => handleUpdateStatus(task.id, 'DONE')}
                    className="text-emerald-800 font-semibold hover:underline cursor-pointer"
                  >
                    Concluir &check;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coluna: Concluído */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" /> Concluído
            </span>
            <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-xs">
              {tasks.filter((t) => t.status === 'DONE').length}
            </span>
          </div>

          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'DONE').map((task) => (
              <div key={task.id} className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs space-y-2 opacity-80">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-emerald-950 text-sm line-through">{task.title}</span>
                  <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-medium">{task.event}</div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="flex items-center gap-1 text-slate-600"><User size={12} /> {task.assignee}</span>
                  <span className="text-emerald-700 font-bold">Feito</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Modal Nova Tarefa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-900/10 w-full max-w-md p-6 relative space-y-4">
            <h2 className="text-lg font-bold text-emerald-950">Criar Nova Tarefa</h2>
            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Título</label>
                <input required type="text" placeholder="Ex: Transporte de material" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Evento</label>
                <input type="text" placeholder="Ex: Casamento Silva" value={event} onChange={(e) => setEvent(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Responsável</label>
                <input type="text" placeholder="Ex: Manuel Mazunga" value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Data Limite</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit" className="bg-emerald-900 text-white">Guardar Tarefa</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeletion !== null}
        message="Tem a certeza de que pretende eliminar esta tarefa?"
        onConfirm={() => pendingDeletion?.()}
        onCancel={() => setPendingDeletion(null)}
      />
    </div>
  )
}
import { CheckSquare, CircleAlert } from 'lucide-react'

export function TasksPage() {
  return <div className="mx-auto min-h-[50vh] max-w-7xl space-y-8">
    <header className="border-b border-emerald-900/10 pb-6"><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><CheckSquare size={16} />Operações</p><h1 className="text-3xl font-extrabold text-emerald-950">Tarefas da equipa</h1></header>
    <div className="flex max-w-2xl items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-950"><CircleAlert className="mt-0.5 shrink-0" size={20} /><div><h2 className="font-bold">Gestão de tarefas ainda não disponível</h2><p className="mt-1 text-sm leading-6">O backend atual não disponibiliza endpoints para criar, consultar ou atualizar tarefas. Não há dados de demonstração nesta página.</p></div></div>
  </div>
}

import { useState } from 'react'
import { Users, Plus, Shield, Mail, Phone, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface TeamMember {
  id: string
  name: string
  role: string
  email: string
  phone: string
  department: string
}

const INITIAL_TEAM: TeamMember[] = [
  { id: '1', name: 'João K. C. Simão', role: 'CEO & Fundador', email: 'joao@party-manager.ao', phone: '+244 923 111 222', department: 'Direção' },
  { id: '2', name: 'Manuel Mazunga De Almeida', role: 'CTO', email: 'manuel@party-manager.ao', phone: '+244 923 333 444', department: 'Tecnologia' },
  { id: '3', name: 'Isaac Videira', role: 'Product Designer', email: 'isaac@party-manager.ao', phone: '+244 923 555 666', department: 'Design' },
  { id: '4', name: 'Rafael E. Benção', role: 'Head of Operations', email: 'rafael@party-manager.ao', phone: '+244 923 777 888', department: 'Logística' },
]

export function TeamPage() {
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState('Logística')

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    const newMember: TeamMember = {
      id: crypto.randomUUID(),
      name,
      role: role || 'Colaborador',
      email: email || 'colaborador@party-manager.ao',
      phone: phone || '+244 900 000 000',
      department,
    }

    setTeam([...team, newMember])
    setIsModalOpen(false)
    setName('')
    setRole('')
    setEmail('')
    setPhone('')
  }

  function handleDeleteMember(id: string) {
    setTeam(team.filter((m) => m.id !== id))
  }

  return (
    <div className="space-y-8 p-6 lg:p-8 bg-[#FBF9F5] min-h-screen text-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-emerald-900/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
            <Users size={16} /> Recursos Humanos e Equipa
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
            Colaboradores e Responsabilidades
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gira os membros da equipa e as suas áreas de atuação.
          </p>
        </div>

        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-900 hover:bg-emerald-950 text-white font-medium flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <Plus size={18} />
          <span>Adicionar Membro</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => (
          <div key={member.id} className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-950/5 px-2.5 py-1 rounded-md">
                  {member.department}
                </span>
                <h3 className="text-lg font-bold text-emerald-950 mt-2">{member.name}</h3>
                <p className="text-xs text-slate-500 font-medium">{member.role}</p>
              </div>
              <button onClick={() => handleDeleteMember(member.id)} className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer">
                <Trash2 size={16} />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400" /> {member.email}</div>
              <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" /> {member.phone}</div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-900/10 w-full max-w-md p-6 relative space-y-4">
            <h2 className="text-lg font-bold text-emerald-950">Adicionar Colaborador</h2>
            <form onSubmit={handleAddMember} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Nome Completo</label>
                <input required type="text" placeholder="Ex: Ana Paula" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Cargo / Função</label>
                <input type="text" placeholder="Ex: Gestora de Eventos" value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Departamento</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 cursor-pointer">
                  <option value="Direção">Direção</option>
                  <option value="Tecnologia">Tecnologia</option>
                  <option value="Design">Design</option>
                  <option value="Logística">Logística</option>
                  <option value="Financeiro">Financeiro</option>
                </select>
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Email</label>
                <input type="email" placeholder="email@party-manager.ao" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Telefone</label>
                <input type="text" placeholder="+244 923 000 000" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit" className="bg-emerald-900 text-white">Guardar Membro</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
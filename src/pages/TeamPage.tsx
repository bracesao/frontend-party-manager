import { useCallback, useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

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

const DEPARTMENTS = ['Direção', 'Tecnologia', 'Design', 'Logística', 'Financeiro']

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function TeamPage() {
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState('Logística')
  const [pendingDeletion, setPendingDeletion] = useState<(() => void) | null>(null)
  const closeModal = useCallback(() => setIsModalOpen(false), [])

  useDismissibleModal(isModalOpen, closeModal)

  const filteredTeam = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return team

    return team.filter((member) =>
      [member.name, member.role, member.department, member.email]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [searchTerm, team])

  function resetForm() {
    setName('')
    setRole('')
    setEmail('')
    setPhone('')
    setDepartment('Logística')
  }

  function handleAddMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return

    setTeam((current) => [
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        role: role.trim() || 'Colaborador',
        email: email.trim() || 'colaborador@party-manager.ao',
        phone: phone.trim() || '+244 900 000 000',
        department,
      },
      ...current,
    ])
    resetForm()
    setIsModalOpen(false)
  }

  function handleDeleteMember(id: string) {
    setPendingDeletion(() => () => {
      setTeam((current) => current.filter((member) => member.id !== id))
      setPendingDeletion(null)
    })
  }

  return (
    <div className="modern-page space-y-8">
      <ModernPageHeader
        eyebrow="Recursos humanos e equipa"
        title="Uma equipa alinhada para cada evento."
        description="Gira colaboradores, responsabilidades e contactos num só lugar."
        icon={Users}
        action={(
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            Novo colaborador
          </Button>
        )}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Colaboradores', value: team.length, icon: Users },
          { label: 'Departamentos', value: new Set(team.map((member) => member.department)).size, icon: BriefcaseBusiness },
          { label: 'Contactos registados', value: team.filter((member) => member.email && member.phone).length, icon: UserRound },
        ].map(({ label, value, icon: Icon }) => (
          <article key={label} className="flex items-center gap-4 rounded-xl border border-black/5 bg-white p-5 shadow-sm">
            <span className="grid size-11 place-items-center rounded-xl bg-[#e5f0e9] text-[#23734b]">
              <Icon size={20} />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-[#20231f]">{value}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#858a84]">{label}</p>
            </div>
          </article>
        ))}
      </section>

      <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white px-4 py-3 shadow-sm">
        <Search size={18} className="shrink-0 text-[#6b706b]" />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Pesquisar por nome, cargo, departamento ou email..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-[#9a9e99]"
          aria-label="Pesquisar colaboradores"
        />
      </div>

      {filteredTeam.length > 0 ? (
        <section className="grid gap-4 lg:grid-cols-2" aria-label="Lista de colaboradores">
          {filteredTeam.map((member) => (
            <article key={member.id} className="rounded-xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#30483e] text-sm font-extrabold text-white">
                    {getInitials(member.name)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-extrabold text-[#20231f]">{member.name}</h2>
                    <p className="mt-1 text-xs text-[#6b706b]">{member.role}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMember(member.id)}
                  aria-label={`Remover ${member.name}`}
                  className="rounded-lg p-2 text-[#9a9e99] transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4">
                <span className="rounded-full bg-[#f0f5f1] px-3 py-1 text-xs font-bold text-[#23734b]">
                  {member.department}
                </span>
                <div className="flex items-center gap-3 text-[#6b706b]">
                  <a href={`mailto:${member.email}`} aria-label={`Email de ${member.name}`} className="transition-colors hover:text-[#23734b]">
                    <Mail size={16} />
                  </a>
                  <a href={`tel:${member.phone}`} aria-label={`Telefone de ${member.name}`} className="transition-colors hover:text-[#23734b]">
                    <Phone size={16} />
                  </a>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-[#6b706b] sm:grid-cols-2">
                <span className="truncate">{member.email}</span>
                <span>{member.phone}</span>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-black/10 bg-white p-10 text-center">
          <Users size={28} className="mx-auto text-[#9a9e99]" />
          <p className="mt-3 font-bold text-[#30483e]">Nenhum colaborador encontrado.</p>
          <p className="mt-1 text-sm text-[#6b706b]">Tente pesquisar por outro nome ou departamento.</p>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm" role="presentation" onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <form
            onSubmit={handleAddMember}
            className="w-full max-w-lg rounded-2xl border border-black/5 bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-modal-title"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="team-modal-title" className="text-xl font-extrabold text-[#20231f]">Novo colaborador</h2>
                <p className="mt-1 text-sm text-[#6b706b]">Adicione os dados principais da pessoa.</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Fechar" className="rounded-lg p-1 text-[#6b706b] hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['Nome completo', name, setName, 'Ex: Ana Paula', true],
                ['Cargo / função', role, setRole, 'Ex: Gestora de Eventos', false],
                ['Email', email, setEmail, 'email@party-manager.ao', false],
                ['Telefone', phone, setPhone, '+244 923 000 000', false],
              ].map(([label, value, setter, placeholder, required]) => (
                <label key={label as string} className="text-sm font-semibold text-[#30483e]">
                  {label as string}
                  <input
                    required={required as boolean}
                    type={label === 'Email' ? 'email' : 'text'}
                    value={value as string}
                    onChange={(event) => (setter as React.Dispatch<React.SetStateAction<string>>)(event.target.value)}
                    placeholder={placeholder as string}
                    className="mt-1.5 w-full px-3 py-2.5 text-sm"
                  />
                </label>
              ))}
              <label className="text-sm font-semibold text-[#30483e]">
                Departamento
                <select value={department} onChange={(event) => setDepartment(event.target.value)} className="mt-1.5 w-full px-3 py-2.5 text-sm">
                  {DEPARTMENTS.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t border-black/5 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
              <Button type="submit">Guardar colaborador</Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeletion !== null}
        message="Tem a certeza de que pretende remover este colaborador?"
        onConfirm={() => pendingDeletion?.()}
        onCancel={() => setPendingDeletion(null)}
      />
    </div>
  )
}

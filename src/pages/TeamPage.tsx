import { useEffect, useState } from 'react'
import { Mail, Phone, Plus, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/LoadingState'
import { createEmployee, deleteEmployee, getApiError, getTeam, type TeamMember } from '@/lib/api'

type SessionUser = { companyId: string }

export function TeamPage() {
  const [team, setTeam] = useState<TeamMember[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyDeletingUserId, setBusyDeletingUserId] = useState('')
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const sessionUser = JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as SessionUser

  useEffect(() => {
    setLoading(true)
    getTeam(sessionUser.companyId)
      .then(setTeam)
      .catch((err: unknown) => setError(getApiError(err)))
      .finally(() => setLoading(false))
  }, [sessionUser.companyId])

  async function handleAddMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const member = await createEmployee(sessionUser.companyId, { name, email, phone, password })
      setTeam((members) => [...members, member])
      setIsModalOpen(false)
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteMember(userId: string) {
    setBusyDeletingUserId(userId)
    setError('')
    try {
      await deleteEmployee(sessionUser.companyId, userId)
      setTeam((members) => members.filter((member) => member.id !== userId))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusyDeletingUserId('')
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 text-slate-800">
      <div className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><Users size={16} /> Recursos Humanos e Equipa</div>
          <h1 className="text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">Colaboradores</h1>
          <p className="mt-1 text-sm text-slate-600">Membros registados na sua empresa.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 bg-emerald-900 text-white hover:bg-emerald-950"><Plus size={18} />Adicionar membro</Button>
      </div>

      {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}

      {loading ? <LoadingState label="A carregar equipa..." /> : team.length ? <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {team.map((member) => <article key={member.id} className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between">
            <div><span className="rounded-md bg-emerald-950/5 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">{member.role === 'COMPANY_OWNER' ? 'Dono da empresa' : 'Colaborador'}</span><h2 className="mt-2 text-lg font-bold text-emerald-950">{member.name}</h2><p className="text-xs text-slate-500">{member.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}</p></div>
            <Button type="button" size="sm" variant="outline" aria-label={`Remover ${member.name}`} onClick={() => void handleDeleteMember(member.id)} isLoading={busyDeletingUserId === member.id}><Trash2 size={15} /></Button>
          </div>
          <div className="space-y-2 border-t border-slate-100 pt-2 text-xs text-slate-600"><div className="flex items-center gap-2"><Mail size={14} />{member.email}</div><div className="flex items-center gap-2"><Phone size={14} />{member.phone}</div></div>
        </article>)}
      </div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">Ainda não há colaboradores registados.</p>}

      {isModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="presentation">
        <section className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="new-member-title">
          <h2 id="new-member-title" className="text-lg font-bold text-emerald-950">Adicionar colaborador</h2>
          <form onSubmit={handleAddMember} className="space-y-3">
            <label className="block text-sm font-medium">Nome<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            <label className="block text-sm font-medium">Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            <label className="block text-sm font-medium">Telefone<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            <label className="block text-sm font-medium">Password inicial (mín. 8 caracteres)<input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3"><Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button><Button type="submit" isLoading={busy} className="bg-emerald-900 text-white">Guardar membro</Button></div>
          </form>
        </section>
      </div>}
    </div>
  )
}

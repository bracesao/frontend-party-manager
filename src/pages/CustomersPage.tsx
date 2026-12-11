import { useEffect, useMemo, useState } from 'react'
import { Mail, MapPin, Phone, Plus, Search, Trash2, UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingState } from '@/components/ui/LoadingState'
import { addCustomer, deleteCustomer, getApiError, listCustomers, type Customer } from '@/lib/api'

export function CustomersPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as { companyId: string }).companyId
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [identityDocument, setIdentityDocument] = useState('')
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null)
  const [deletingCustomerId, setDeletingCustomerId] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    listCustomers(companyId)
      .then(setCustomers)
      .catch((err: unknown) => setError(getApiError(err)))
      .finally(() => setLoading(false))
  }, [companyId])

  const filteredCustomers = useMemo(() => customers.filter((customer) =>
    [customer.name, customer.email, customer.phone, customer.address].join(' ').toLowerCase().includes(searchTerm.toLowerCase()),
  ), [customers, searchTerm])

  async function handleCreateCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const customer = await addCustomer(companyId, { name, phone, email: email || null, address: address || null, identityDocument: identityDocument || null })
      setCustomers((current) => [customer, ...current])
      setIsModalOpen(false)
      setName(''); setPhone(''); setEmail(''); setAddress(''); setIdentityDocument('')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteCustomer() {
    if (!customerToDelete) return
    const customer = customerToDelete
    setCustomerToDelete(null)
    setDeletingCustomerId(customer.id)
    setError('')
    try {
      await deleteCustomer(companyId, customer.id)
      setCustomers((current) => current.filter((item) => item.id !== customer.id))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setDeletingCustomerId('')
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 border-b border-emerald-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#30483e]">Base de clientes</p><h1 className="text-3xl font-extrabold tracking-tight text-[#20231f]">Clientes</h1><p className="mt-2 text-sm leading-6 text-[#6b706b]">Contactos registados na sua empresa.</p></div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 bg-emerald-900 text-white hover:bg-emerald-950"><Plus size={18} />Novo cliente</Button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white px-4 py-3 shadow-sm"><Search size={18} className="text-[#6b706b]" /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Pesquisar por nome, email ou telefone..." className="w-full bg-transparent text-sm outline-none" aria-label="Pesquisar clientes" /></div>
      {loading ? <LoadingState label="A carregar clientes..." /> : filteredCustomers.length ? <section className="grid gap-4 lg:grid-cols-2">{filteredCustomers.map((customer) => <article key={customer.id} className="rounded-xl border border-black/5 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#e5f0e9] text-[#23734b]"><UserRound size={21} /></span><div className="min-w-0 flex-1"><h2 className="font-extrabold text-[#20231f]">{customer.name}</h2><p className="mt-1 text-xs text-[#6b706b]">{customer.identityDocument || 'Cliente'}</p></div><Button type="button" size="sm" variant="danger" aria-label={`Apagar cliente ${customer.name}`} title="Apagar cliente" isLoading={deletingCustomerId === customer.id} onClick={() => setCustomerToDelete(customer)}><Trash2 size={16} /></Button></div>
        <div className="mt-5 grid gap-2 text-sm text-[#6b706b] sm:grid-cols-2"><span className="inline-flex items-center gap-2"><Phone size={15} />{customer.phone}</span><span className="inline-flex items-center gap-2 truncate"><Mail size={15} />{customer.email || 'Sem email'}</span><span className="inline-flex items-center gap-2"><MapPin size={15} />{customer.address || 'Sem morada'}</span></div>
      </article>)}</section> : <p className="rounded-xl border border-dashed border-black/10 bg-white p-8 text-center text-sm text-[#6b706b]">{customers.length ? 'Nenhum cliente corresponde à pesquisa.' : 'Ainda não existem clientes registados.'}</p>}

      {isModalOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><form onSubmit={handleCreateCustomer} className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-start justify-between"><div><h2 className="text-xl font-extrabold text-[#20231f]">Novo cliente</h2><p className="mt-1 text-sm text-[#6b706b]">Os dados serão guardados na empresa.</p></div><button type="button" onClick={() => setIsModalOpen(false)} aria-label="Fechar"><X size={20} /></button></div>
        <div className="grid gap-4 sm:grid-cols-2">{[
          ['Nome', name, setName, true, 'text'], ['Telefone', phone, setPhone, true, 'tel'], ['Email', email, setEmail, false, 'email'], ['Morada', address, setAddress, false, 'text'], ['Documento de identificação', identityDocument, setIdentityDocument, false, 'text'],
        ].map(([label, value, setter, required, type]) => <label key={label as string} className="text-sm font-semibold text-[#30483e]">{label as string}<input type={type as string} required={required as boolean} value={value as string} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800" /></label>)}</div>
        <Button type="submit" isLoading={busy} className="mt-6 w-full bg-emerald-900 text-white hover:bg-emerald-950">Guardar cliente</Button>
      </form></div>}
      <ConfirmDialog
        open={customerToDelete !== null}
        message={customerToDelete ? `Apagar o cliente "${customerToDelete.name}"? Clientes com reservas ou pacotes personalizados associados não podem ser apagados.` : ''}
        onConfirm={() => void handleDeleteCustomer()}
        onCancel={() => setCustomerToDelete(null)}
      />
    </div>
  )
}

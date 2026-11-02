import { useCallback, useMemo, useState } from 'react'
import {
  CalendarDays,
  Mail,
  Phone,
  Plus,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { useDismissibleModal } from '@/hooks/useDismissibleModal'

interface ContactHistory {
  id: string
  date: string
  channel: 'Telefone' | 'Email' | 'Reunião'
  summary: string
}

interface Customer {
  id: string
  name: string
  company: string
  phone: string
  email: string
  location: string
  contacts: ContactHistory[]
}

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: '1',
    name: 'António Silva',
    company: 'Particular',
    phone: '+244 923 000 111',
    email: 'antonio.silva@email.com',
    location: 'Luanda',
    contacts: [
      {
        id: 'c1',
        date: '2026-10-15',
        channel: 'Telefone',
        summary: 'Confirmou os detalhes do casamento na Quinta das Roseiras.',
      },
      {
        id: 'c2',
        date: '2026-10-10',
        channel: 'Email',
        summary: 'Enviada proposta para 100 cadeiras e 10 mesas.',
      },
    ],
  },
  {
    id: '2',
    name: 'Empresa Kwanza Tech',
    company: 'Kwanza Tech, Lda.',
    phone: '+244 912 345 678',
    email: 'eventos@kwanzatech.co.ao',
    location: 'Talatona',
    contacts: [
      {
        id: 'c3',
        date: '2026-10-12',
        channel: 'Reunião',
        summary: 'Reunião de preparação da gala anual de fim de ano.',
      },
    ],
  },
]

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('')
  const closeCreateModal = useCallback(() => setIsModalOpen(false), [])
  const closeCustomerHistory = useCallback(() => setSelectedCustomer(null), [])

  useDismissibleModal(isModalOpen, closeCreateModal)
  useDismissibleModal(selectedCustomer !== null, closeCustomerHistory)

  const filteredCustomers = useMemo(
    () =>
      customers.filter((customer) =>
        [customer.name, customer.company, customer.email, customer.phone]
          .join(' ')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()),
      ),
    [customers, searchTerm],
  )

  function resetForm() {
    setName('')
    setCompany('')
    setPhone('')
    setEmail('')
    setLocation('')
  }

  function handleCreateCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !phone.trim()) return

    setCustomers((current) => [
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        company: company.trim() || 'Particular',
        phone: phone.trim(),
        email: email.trim() || 'Sem email registado',
        location: location.trim() || 'Não definida',
        contacts: [],
      },
      ...current,
    ])
    resetForm()
    setIsModalOpen(false)
  }

  return (
    <div className="modern-page space-y-8">
      <ModernPageHeader
        eyebrow="Base de clientes"
        title="Relações que fazem o negócio crescer."
        description="Registe clientes, acompanhe contactos e mantenha cada relação próxima."
        icon={UserRound}
        action={(
          <Button
          onClick={() => setIsModalOpen(true)}
          > <Plus size={18} /> Novo cliente </Button>
        )}
      />

      <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white px-4 py-3 shadow-sm">
        <Search size={18} className="text-[#6b706b]" />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Pesquisar por nome, empresa, email ou telefone..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-[#9a9e99]"
          aria-label="Pesquisar clientes"
        />
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        {filteredCustomers.map((customer) => (
          <article
            key={customer.id}
            className="rounded-xl border border-black/5 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e5f0e9] text-[#23734b]">
                  <UserRound size={21} />
                </span>
                <div>
                  <h2 className="font-extrabold text-[#20231f]">{customer.name}</h2>
                  <p className="mt-1 text-xs text-[#6b706b]">{customer.company}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(customer)}
                className="text-xs font-bold text-[#30483e] hover:text-emerald-800"
              >
                Ver histórico
              </button>
            </div>
            <div className="mt-5 grid gap-2 text-sm text-[#6b706b] sm:grid-cols-2">
              <span className="inline-flex items-center gap-2">
                <Phone size={15} /> {customer.phone}
              </span>
              <span className="inline-flex items-center gap-2 truncate">
                <Mail size={15} /> {customer.email}
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={15} /> {customer.location}
              </span>
            </div>
            <p className="mt-4 border-t border-black/5 pt-3 text-xs text-[#858a84]">
              {customer.contacts.length} contacto(s) registado(s)
            </p>
          </article>
        ))}
      </section>

      {filteredCustomers.length === 0 && (
        <p className="rounded-xl border border-dashed border-black/10 bg-white p-8 text-center text-sm text-[#6b706b]">
          Nenhum cliente encontrado.
        </p>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeCreateModal()
        }}>
          <form
            onSubmit={handleCreateCustomer}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#20231f]">Novo cliente</h2>
                <p className="mt-1 text-sm text-[#6b706b]">
                  Preencha os dados principais do cliente.
                </p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Fechar">
                <X size={20} className="text-[#6b706b]" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['Nome', name, setName, true],
                ['Empresa', company, setCompany, false],
                ['Telefone', phone, setPhone, true],
                ['Email', email, setEmail, false],
                ['Localidade', location, setLocation, false],
              ].map(([label, value, setter, required]) => (
                <label key={label as string} className="text-sm font-semibold text-[#30483e]">
                  {label as string}
                  <input
                    required={required as boolean}
                    value={value as string}
                    onChange={(event) => (setter as (value: string) => void)(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2.5 font-normal outline-none focus:border-emerald-800"
                  />
                </label>
              ))}
            </div>
            <Button type="submit" className="mt-6 w-full bg-emerald-900 text-white hover:bg-emerald-950">
              Guardar cliente
            </Button>
          </form>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeCustomerHistory()
        }}>
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#20231f]">
                  Histórico de contactos
                </h2>
                <p className="mt-1 text-sm text-[#6b706b]">{selectedCustomer.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Fechar histórico"
              >
                <X size={20} className="text-[#6b706b]" />
              </button>
            </div>
            <div className="mt-6 space-y-4">
              {selectedCustomer.contacts.length > 0 ? (
                selectedCustomer.contacts.map((contact) => (
                  <div key={contact.id} className="border-l-2 border-emerald-800 pl-4">
                    <div className="flex justify-between gap-3 text-xs font-bold text-[#30483e]">
                      <span>{contact.channel}</span>
                      <time>{new Intl.DateTimeFormat('pt-PT').format(new Date(`${contact.date}T00:00:00`))}</time>
                    </div>
                    <p className="mt-1 text-sm text-[#6b706b]">{contact.summary}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#6b706b]">Ainda não existem contactos registados.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

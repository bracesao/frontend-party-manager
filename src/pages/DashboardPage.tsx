import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  MapPin,
  Package,
  WalletCards,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ModernPageHeader } from '@/components/ui/ModernPageHeader'
import { ReportsPage } from '@/pages/ReportsPage'

type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'IN_PREPARATION' | 'DELIVERED'

interface DashboardReservation {
  id: string
  code: string
  clientName: string
  eventName: string
  eventDate: string
  eventLocation: string
  status: ReservationStatus
}

interface MaterialUnit {
  status: 'AVAILABLE' | 'RENTED' | 'DAMAGED' | 'LOST'
}

interface Payment {
  status: 'PENDING' | 'CONFIRMED'
}

const RESERVATIONS: DashboardReservation[] = [
  {
    id: '1',
    code: 'RES-2026-001',
    clientName: 'António Silva',
    eventName: 'Casamento Quinta das Roseiras',
    eventDate: '2026-11-05',
    eventLocation: 'Quinta das Roseiras',
    status: 'CONFIRMED',
  },
  {
    id: '2',
    code: 'RES-2026-002',
    clientName: 'Empresa Kwanza Tech',
    eventName: 'Gala Anual de Fim de Ano',
    eventDate: '2026-11-12',
    eventLocation: 'Hotel Epic Sana, Luanda',
    status: 'PENDING',
  },
  {
    id: '3',
    code: 'RES-2026-004',
    clientName: 'Joana Manuel',
    eventName: 'Aniversário de 40 Anos',
    eventDate: '2026-12-03',
    eventLocation: 'Clube Naval, Luanda',
    status: 'IN_PREPARATION',
  },
]

const MATERIAL_UNITS: MaterialUnit[] = [
  { status: 'AVAILABLE' },
  { status: 'AVAILABLE' },
  { status: 'AVAILABLE' },
  { status: 'AVAILABLE' },
  { status: 'RENTED' },
  { status: 'RENTED' },
  { status: 'DAMAGED' },
]

const PAYMENTS: Payment[] = [
  { status: 'CONFIRMED' },
  { status: 'PENDING' },
  { status: 'CONFIRMED' },
]

const STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmada',
  IN_PREPARATION: 'Em preparação',
  DELIVERED: 'Entregue',
}

const STATUS_STYLES: Record<ReservationStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  IN_PREPARATION: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-violet-100 text-violet-800',
}

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

function getStatusIcon(status: ReservationStatus) {
  if (status === 'PENDING') return Clock3
  if (status === 'CONFIRMED') return CheckCircle2
  return Package
}

export function DashboardPage() {
  const activeReservations = RESERVATIONS.filter(
    ({ status }) => status !== 'DELIVERED',
  ).length
  const rentedMaterials = MATERIAL_UNITS.filter(
    ({ status }) => status === 'RENTED',
  ).length
  const availableMaterials = MATERIAL_UNITS.filter(
    ({ status }) => status === 'AVAILABLE',
  ).length
  const pendingPayments = PAYMENTS.filter(
    ({ status }) => status === 'PENDING',
  ).length

  const upcomingReservations = [...RESERVATIONS].sort(
    (first, second) =>
      new Date(first.eventDate).getTime() - new Date(second.eventDate).getTime(),
  )

  const metrics = [
    {
      label: 'Reservas ativas',
      value: activeReservations,
      detail: 'eventos por acompanhar',
      icon: CalendarDays,
      iconClass: 'bg-[#e5f0e9] text-[#23734b]',
    },
    {
      label: 'Materiais alugados',
      value: rentedMaterials,
      detail: `${availableMaterials} disponíveis`,
      icon: Package,
      iconClass: 'bg-[#f8ead5] text-[#a15c1d]',
    },
    {
      label: 'Pagamentos pendentes',
      value: pendingPayments,
      detail: 'aguardam confirmação',
      icon: WalletCards,
      iconClass: 'bg-[#f8e3e2] text-[#a54642]',
    },
  ]

  return (
    <div className="modern-page mx-auto max-w-7xl space-y-8">
      <ModernPageHeader
        eyebrow="Visão geral da operação"
        title="Tudo sob controlo, num só olhar."
        description="Acompanhe reservas, materiais e pagamentos importantes para os próximos eventos."
        icon={LayoutDashboard}
        action={(
          <Link
            to="/reservas"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b8d7bf] px-4 py-2.5 text-sm font-bold text-[#263a32] shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
          >
            Ver reservas
            <ArrowRight size={16} />
          </Link>
        )}
      />

      <section
        className="grid gap-4 md:grid-cols-3"
        aria-label="Indicadores principais"
      >
        {metrics.map(({ label, value, detail, icon: Icon, iconClass }) => (
          <article
            key={label}
            className="rounded-xl border border-black/5 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-[#6b706b]">{label}</p>
                <p className="mt-3 text-3xl font-extrabold text-[#20231f]">
                  {value}
                </p>
              </div>
              <span className={`grid size-11 place-items-center rounded-xl ${iconClass}`}>
                <Icon size={21} />
              </span>
            </div>
            <p className="mt-2 text-xs text-[#858a84]">{detail}</p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-black/5 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-black/5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#20231f]">
              Próximas reservas
            </h2>
            <p className="mt-1 text-sm text-[#6b706b]">
              Os eventos agendados que precisam da sua atenção.
            </p>
          </div>
          <Link
            to="/reservas"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#30483e] hover:text-emerald-800"
          >
            Ver todas
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="divide-y divide-black/5">
          {upcomingReservations.map((reservation) => {
            const StatusIcon = getStatusIcon(reservation.status)

            return (
              <article
                key={reservation.id}
                className="grid gap-4 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg bg-[#f2f0e9] text-[#30483e]">
                    <CalendarDays size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#20231f]">
                      {reservation.eventName}
                    </p>
                    <p className="mt-1 text-xs text-[#6b706b]">
                      {reservation.clientName} · {reservation.code}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6b706b]">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={13} />
                        {formatEventDate(reservation.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} />
                        {reservation.eventLocation}
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${STATUS_STYLES[reservation.status]}`}
                >
                  <StatusIcon size={13} />
                  {STATUS_LABELS[reservation.status]}
                </span>
              </article>
            )
          })}
        </div>

        {upcomingReservations.length === 0 && (
          <div className="flex items-center gap-2 px-5 py-8 text-sm text-[#6b706b]">
            <AlertCircle size={18} />
            Não existem reservas futuras.
          </div>
        )}
      </section>

      <ReportsPage />
    </div>
  )
}

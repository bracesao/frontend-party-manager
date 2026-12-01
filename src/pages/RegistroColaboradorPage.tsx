import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  UserRound,
} from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { createEmployee, getApiError } from '@/lib/api'

export function RegistroColaboradorPage() {
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const user = JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as { companyId?: string }
    try {
      if (!user.companyId) throw new Error('A sessão não contém a empresa associada.')
      await createEmployee(user.companyId, {
        name: String(form.get('nome')),
        email: String(form.get('email')),
        phone: String(form.get('telefone')),
        password: String(form.get('password')),
      })
      setSubmitted(true)
      formElement.reset()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-dvh bg-[#f2f0e9] font-manrope lg:grid-cols-[minmax(340px,0.9fr)_minmax(520px,1.1fr)]">

      {/* Área visual */}
      <section
        className="
          relative hidden min-h-dvh overflow-hidden
          bg-[#ba5a3a] p-[42px]
          text-[#f9f8f3]
          lg:flex lg:flex-col lg:justify-between
          lg:px-[clamp(32px,6vw,92px)]

          before:pointer-events-none
          before:absolute
          before:right-[-240px]
          before:bottom-[-190px]
          before:h-[640px]
          before:w-[640px]
          before:rounded-full
          before:border
          before:border-white/20
          before:content-['']

          after:pointer-events-none
          after:absolute
          after:right-[-65px]
          after:bottom-[-55px]
          after:h-[370px]
          after:w-[370px]
          after:rounded-full
          after:border
          after:border-white/20
          after:content-['']
        "
        aria-label="Party Manager"
      >
        <div className="relative z-10 flex items-center gap-[11px] text-[13px] font-extrabold uppercase tracking-[0.08em]">
          <span className="grid size-[34px] place-items-center rounded-full border border-white/55">
            <CalendarDays size={18} strokeWidth={2.5} />
          </span>

          <span>party manager</span>
        </div>

        <div className="relative z-10 max-w-xl">
          <p className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-white/60">
            Uma equipa, uma visão
          </p>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Junte as pessoas certas à celebração.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-white/70">
            Crie perfis de colaboradores e dê a cada pessoa o seu lugar na operação.
          </p>
        </div>

        <div className="relative z-10 font-mono text-xs font-medium tracking-[0.15em] text-white/50">
          TEAM / 26
        </div>
      </section>

      {/* Formulário */}
      <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
        <div className="relative z-10 w-full max-w-[560px]">

          <div className="mb-10 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#ba5a3a]">
              <span className="grid size-8 place-items-center rounded-full border border-[#ba5a3a]/40">
                <CalendarDays size={16} strokeWidth={2.5} />
              </span>
              <span>party manager</span>
            </div>

            <span className="rounded-full border border-[#ba5a3a]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#ba5a3a]/70">
              Equipa
            </span>
          </div>

          <div className="mb-8">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#ba5a3a]">
              Gestão de equipa
            </p>

            <h2 className="text-3xl font-extrabold tracking-[-0.04em] text-[#20231f] sm:text-4xl">
              Registar colaborador
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#6b706b]">
              Adicione um novo membro à sua equipa.
            </p>
          </div>

          <form
            className="flex flex-col gap-5"
            onSubmit={handleSubmit}
          >
            <Input
              required
              type="text"
              name="nome"
              label="Nome completo"
              placeholder="Ex.: Ana Martins"
              autoComplete="name"
            />

            <Input
              required
              type="email"
              name="email"
              label="Email profissional"
              placeholder="ana@empresa.pt"
              autoComplete="email"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                required
                type="text"
                name="cargo"
                label="Cargo"
                placeholder="Ex.: Coordenadora"
              />

              <Input
                required
                type="text"
                name="departamento"
                label="Departamento"
                placeholder="Ex.: Produção"
              />
            </div>

            <Input required type="tel" name="telefone" label="Telefone" placeholder="+244 923 000 000" autoComplete="tel" />
            <Input required minLength={8} type="password" name="password" label="Password inicial (mín. 8 caracteres)" autoComplete="new-password" />

            <Button
              type="submit"
              size="lg"
              variant="registration"
              className="mt-2 w-full"
              isLoading={busy}
            >
              Registar
              <ArrowRight size={18} />
            </Button>

            {submitted && (
              <p
                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                role="status"
              >
                Colaborador registado com sucesso.
              </p>
            )}
            {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          </form>

          <p className="mt-8 border-t border-black/10 pt-6 text-sm text-[#6b706b]">
            Já tem uma conta?{' '}
            <a
              href="/login"
              className="font-semibold text-[#ba5a3a] underline-offset-4 hover:underline"
            >
              Voltar ao login
            </a>
          </p>
        </div>

        <div
          className="absolute bottom-6 right-6 flex gap-3 text-[#ba5a3a]/20"
          aria-hidden="true"
        >
          <UserRound size={16} />
          <BriefcaseBusiness size={16} />
          <Building2 size={16} />
        </div>
      </section>
    </main>
  )
}

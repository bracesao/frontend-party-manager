import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  CalendarDays,
  LockKeyhole,
  Mail,
} from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { getApiError, login } from '@/lib/api'

export function LoginPage() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const user = await login(String(form.get('email')), String(form.get('password')))
      sessionStorage.setItem('party-manager-user', JSON.stringify(user))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f2f0e9] font-manrope lg:grid-cols-[minmax(340px,0.9fr)_minmax(520px,1.1fr)]">

      {/* Área visual */}
      <section
        className="
          relative hidden min-h-screen overflow-hidden
          bg-[#263a32] p-[42px]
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
            Operação em harmonia
          </p>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            O seu evento começa aqui.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-white/70">
            Organize equipas, tarefas e todos os detalhes da festa num só lugar.
          </p>
        </div>

        <div className="relative z-10 font-mono text-xs font-medium tracking-[0.15em] text-white/50">
          PM / 26
        </div>
      </section>

      {/* Formulário */}
      <section className="relative flex min-h-screen items-center justify-center bg-[#f2f0e9] px-6 py-12 sm:px-10">
        <div className="w-full max-w-[480px]">

          <p className="mb-10 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#263a32] lg:hidden">
            party manager
          </p>

          <div className="mb-8">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#263a32]">
              Bem-vindo de volta
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#20231f]">
              Entrar na conta
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#6b706b]">
              Aceda ao seu painel de eventos.
            </p>
          </div>

          <form
            className="flex flex-col gap-5"
            onSubmit={handleSubmit}
          >
            <Input
              required
              type="email"
              name="email"
              label="Email"
              placeholder="nome@empresa.pt"
              autoComplete="email"
            />

            <Input
              required
              type="password"
              name="password"
              label="Password"
              placeholder="Introduza a sua password"
              autoComplete="current-password"
            />

            <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-[#6b706b]">
                <input
                  type="checkbox"
                  name="remember"
                  className="size-4 rounded border-gray-300 accent-[#263a32]"
                />

                <span>Manter sessão iniciada</span>
              </label>

              <a
                href="#recuperar-password"
                className="font-medium text-[#263a32] underline-offset-4 hover:underline"
              >
                Esqueceu a password?
              </a>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full"
              isLoading={busy}
            >
              Entrar
              <ArrowRight size={18} />
            </Button>

            {error && <p className="text-sm text-red-700" role="alert">{error}</p>}

          </form>

          <div className="mt-8 space-y-3 border-t border-black/10 pt-6">
            <p className="text-sm text-[#6b706b]">
              Ainda não tem acesso?{' '}
              <Link
                to="/registro-colaborador"
                className="font-semibold text-[#263a32] underline-offset-4 hover:underline"
              >
                Registe um colaborador
              </Link>
            </p>

            <p className="text-sm text-[#6b706b]">
              Ainda não possui uma empresa?{' '}
              <Link
                to="/registro-empresa"
                className="font-semibold text-[#263a32] transition-colors hover:text-[#ba5a3a]"
              >
                Registar empresa
              </Link>
            </p>
          </div>

        </div>

        <div
          className="absolute bottom-6 right-6 flex gap-3 text-[#263a32]/20"
          aria-hidden="true"
        >
          <Mail size={16} />
          <LockKeyhole size={16} />
        </div>
      </section>
    </main>
  )
}

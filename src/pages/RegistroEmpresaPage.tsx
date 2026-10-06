import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function RegistroEmpresaPage() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="min-h-dvh bg-[#f2f0e9] font-manrope lg:grid lg:grid-cols-[minmax(340px,0.9fr)_minmax(0,1.1fr)]">

      {/* Visual */}
      <section className="relative hidden min-h-dvh overflow-hidden bg-[#263a32] p-8 text-[#f9f8f3] lg:flex lg:flex-col lg:justify-between lg:px-[clamp(32px,6vw,92px)] lg:py-[42px]">

        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-sm font-medium tracking-[0.12em]">
            PARTY MANAGER
          </span>

          <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em]">
            Empresa
          </span>
        </div>

        <div className="relative z-10 max-w-[520px]">
          <p className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-white/60">
            Comece agora
          </p>

          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] xl:text-5xl">
            Dê o primeiro passo para uma gestão mais simples.
          </h1>

          <p className="mt-6 max-w-[440px] text-sm leading-7 text-white/70 sm:text-base">
            Registre a sua empresa e tenha uma estrutura centralizada
            para gerir colaboradores, equipas e operações.
          </p>
        </div>

        <div className="relative z-10 flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">
              Gestão de equipas
            </p>

            <p className="mt-2 text-sm text-white/80">
              Simples. Organizada. Eficiente.
            </p>
          </div>

          <span className="font-mono text-xs text-white/40">
            01 / 03
          </span>
        </div>

        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/10" />
      </section>

      {/* Form */}
      <section className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:px-10">
        <div className="w-full max-w-[520px]">

          {/* Mobile brand */}
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <span className="font-mono text-sm font-medium tracking-[0.12em] text-[#263a32]">
              PARTY MANAGER
            </span>

            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#263a32]/60">
              Empresa
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#263a32]">
              Criar empresa
            </p>

            <h2 className="text-3xl font-extrabold tracking-[-0.04em] text-[#202520] sm:text-4xl">
              Registre a sua empresa
            </h2>

            <p className="mt-3 max-w-[460px] text-sm leading-6 text-gray-500 sm:text-base">
              Preencha os dados abaixo para criar a conta da sua empresa.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <Input
              id="company-name"
              name="companyName"
              label="Nome da empresa"
              type="text"
              placeholder="Ex.: Empresa, Lda."
              required
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="nif"
                name="nif"
                label="NIF"
                type="text"
                placeholder="000000000"
                required
              />

              <Input
                id="phone"
                name="phone"
                label="Telefone"
                type="tel"
                placeholder="+244 900 000 000"
                required
              />
            </div>

            <Input
              id="email"
              name="email"
              label="Email institucional"
              type="email"
              placeholder="empresa@exemplo.com"
              required
            />

            <Input
              id="address"
              name="address"
              label="Endereço"
              type="text"
              placeholder="Ex.: Luanda, Angola"
              required
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="password"
                name="password"
                label="Palavra-passe"
                type="password"
                placeholder="••••••••"
                required
              />

              <Input
                id="confirmPassword"
                name="confirmPassword"
                label="Confirmar palavra-passe"
                type="password"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
              >
                Registar empresa
              </Button>
            </div>

            {/* Success */}
            {submitted && (
              <div className="space-y-4 rounded-lg border border-[#263a32]/20 bg-[#263a32]/5 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#263a32]">
                    Empresa registada com sucesso.
                  </p>

                  <p className="mt-1 text-sm leading-5 text-gray-600">
                    Agora pode continuar com o registro dos colaboradores.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    to="/registro-colaborador"
                    className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#263a32] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d2d27]"
                  >
                    Registar colaborador
                  </Link>

                  <Link
                    to="/login"
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    Ir para o Login
                  </Link>
                </div>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <p className="text-center text-sm text-gray-500">
              Já possui uma conta?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#ba5a3a] transition-colors hover:text-[#263a32]"
              >
                Entrar
              </Link>
            </p>
          </div>

        </div>
      </section>
    </main>
  )
}
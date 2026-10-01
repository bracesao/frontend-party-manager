import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, CalendarDays, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function RegistroColaboradorPage() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual auth-visual-registration" aria-label="Party Manager">
        <div className="visual-topline">
          <span className="brand-mark"><CalendarDays size={18} strokeWidth={2.5} /></span>
          <span>party manager</span>
        </div>
        <div className="visual-copy">
          <p className="eyebrow">Uma equipa, uma visão</p>
          <h1>Junte as pessoas certas à celebração.</h1>
          <p>Crie perfis de colaboradores e dê a cada pessoa o seu lugar na operação.</p>
        </div>
        <div className="visual-stamp">TEAM / 26</div>
      </section>

      <section className="auth-panel">
        <div className="form-wrap registration-wrap">
          <p className="mobile-brand">party manager</p>
          <div className="form-heading">
            <p className="eyebrow">Gestão de equipa</p>
            <h2>Registar colaborador</h2>
            <p>Adicione um novo membro à sua equipa.</p>
          </div>

          <form className="auth-form registration-form" onSubmit={handleSubmit}>
            <Input required type="text" name="nome" label="Nome completo" placeholder="Ex.: Ana Martins" autoComplete="name" />
            <Input required type="email" name="email" label="Email profissional" placeholder="ana@empresa.pt" autoComplete="email" />
            <div className="form-grid">
              <Input required type="text" name="cargo" label="Cargo" placeholder="Ex.: Coordenadora" />
              <Input required type="text" name="departamento" label="Departamento" placeholder="Ex.: Produção" />
            </div>
            <Button type="submit" size="lg" className="form-submit">
              Registrar <ArrowRight size={18} />
            </Button>
            {submitted && <p className="form-success" role="status">Colaborador pronto para ser registado.</p>}
          </form>

          <p className="form-footer">
            Já tem uma conta? <a href="/login">Voltar ao login</a>
          </p>
        </div>
        <div className="form-decoration" aria-hidden="true">
          <UserRound size={16} /> <BriefcaseBusiness size={16} /> <Building2 size={16} />
        </div>
      </section>
    </main>
  )
}
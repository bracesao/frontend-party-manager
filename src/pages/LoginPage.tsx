import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, CalendarDays, LockKeyhole, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function LoginPage() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual" aria-label="Party Manager">
        <div className="visual-topline">
          <span className="brand-mark"><CalendarDays size={18} strokeWidth={2.5} /></span>
          <span>party manager</span>
        </div>
        <div className="visual-copy">
          <p className="eyebrow">Operação em harmonia</p>
          <h1>O seu evento começa aqui.</h1>
          <p>Organize equipas, tarefas e todos os detalhes da festa num só lugar.</p>
        </div>
        <div className="visual-stamp">PM / 26</div>
      </section>

      <section className="auth-panel">
        <div className="form-wrap">
          <p className="mobile-brand">party manager</p>
          <div className="form-heading">
            <p className="eyebrow">Bem-vindo de volta</p>
            <h2>Entrar na conta</h2>
            <p>Aceda ao seu painel de eventos.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <Input required type="email" name="email" label="Email" placeholder="nome@empresa.pt" autoComplete="email" />
            <Input required type="password" name="password" label="Password" placeholder="Introduza a sua password" autoComplete="current-password" />
            <div className="form-meta">
              <label className="remember-me">
                <input type="checkbox" name="remember" />
                <span>Manter sessão iniciada</span>
              </label>
              <a href="#recuperar-password">Esqueceu a password?</a>
            </div>
            <Button type="submit" size="lg" className="form-submit">
              Entrar <ArrowRight size={18} />
            </Button>
            {submitted && <p className="form-success" role="status">Dados prontos para autenticação.</p>}
          </form>

          <p className="form-footer">
            Ainda não tem acesso? <a href="/registro-colaborador">Registe um colaborador</a>
          </p>
        </div>
        <div className="form-decoration" aria-hidden="true">
          <Mail size={16} /> <LockKeyhole size={16} />
        </div>
      </section>
    </main>
  )
}
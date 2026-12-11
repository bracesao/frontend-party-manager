import { ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function AccessDeniedPage() {
  const navigate = useNavigate()

  return (
    <section className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center rounded-2xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm">
      <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-[#f8ead5] text-[#a15c1d]">
        <ShieldAlert size={27} aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-extrabold text-emerald-950">Esta área é reservada</h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600">
        O acesso é limitado ao dono da empresa. Se precisa de ajuda, fale com a pessoa responsável pela conta.
      </p>
      <Button className="mt-6" onClick={() => navigate('/dashboard')}>
        Voltar ao início
      </Button>
    </section>
  )
}

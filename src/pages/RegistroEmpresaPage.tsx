import { Link } from 'react-router-dom'
import { Building, CircleAlert } from 'lucide-react'

export function RegistroEmpresaPage() {
  return <main className="grid min-h-dvh place-items-center bg-[#f2f0e9] p-6 font-manrope"><section className="w-full max-w-xl rounded-2xl border border-amber-200 bg-white p-8 shadow-sm"><p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900"><Building size={16} />Party Manager</p><h1 className="text-2xl font-extrabold text-[#20231f]">Registar empresa</h1><div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-950"><CircleAlert className="mt-0.5 shrink-0" size={19} /><p className="text-sm leading-6">O backend ainda não oferece um fluxo público de onboarding para criar uma empresa e a primeira conta gestora. Por isso, este formulário está indisponível e não vai simular um registo concluído.</p></div><Link to="/login" className="mt-6 inline-flex rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white">Voltar ao login</Link></section></main>
}

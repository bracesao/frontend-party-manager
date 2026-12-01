import { useEffect, useState } from 'react'
import { Settings, Building, Bell, Shield, Save, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { getApiError, getCompany, logout, updateCompany } from '@/lib/api'

export function SettingsPage() {
  const companyId = (JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as { companyId: string }).companyId
  const [companyName, setCompanyName] = useState('')
  const [taxId, setTaxId] = useState('')
  const [phone, setPhone] = useState('')
  const [expressPhone, setExpressPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [ibans, setIbans] = useState('')
  const [deliveryFee, setDeliveryFee] = useState('0')
  
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getCompany(companyId).then((company) => {
      setCompanyName(company.name); setTaxId(company.taxId); setPhone(company.phone)
      setExpressPhone(company.expressPhone); setEmail(company.email); setAddress(company.address)
      setIbans(company.ibans.join(', ')); setDeliveryFee(String(company.deliveryFee))
    }).catch((err: unknown) => setError(getApiError(err)))
  }, [companyId])

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError(''); setSavedSuccess(false)
    try {
      await updateCompany(companyId, { name: companyName, taxId, phone, expressPhone, email, address, ibans: ibans.split(',').map((value) => value.trim()).filter(Boolean), deliveryFee: Number(deliveryFee) })
      setSavedSuccess(true)
      window.setTimeout(() => setSavedSuccess(false), 3000)
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }

  return (
    <div className="space-y-8 p-6 lg:p-8 bg-[#FBF9F5] min-h-screen text-slate-800">
      
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-emerald-900/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
            <Settings size={16} /> Configurações do Sistema
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
            Definições da Conta e Empresa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie os dados comerciais, preferências de notificação e definições gerais.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold animate-pulse">
            <CheckCircle2 size={16} /> Alterações guardadas com sucesso!
          </div>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
        {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        
        {/* Secção 1: Dados da Empresa */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-emerald-900/10 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-emerald-900/10 text-emerald-900">
              <Building size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Informações Comerciais</h2>
              <p className="text-xs text-slate-500">Dados utilizados em faturas, orçamentos e relatórios.</p>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                Nome Comercial / Empresa
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                NIF (Número de Identificação Fiscal)
              </label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                Telefone de Atendimento
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                Email de Contacto
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                Endereço / Sede
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Telefone Express</label>
              <input type="text" value={expressPhone} onChange={(e) => setExpressPhone(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">IBANs (separados por vírgula)</label>
              <input type="text" value={ibans} onChange={(e) => setIbans(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">Taxa de entrega (AOA)</label>
              <input type="number" min="0" value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800" />
            </div>
          </div>
        </div>

        {/* Secção 2: Notificações */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-emerald-900/10 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-emerald-900/10 text-emerald-900">
              <Bell size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Notificações e Alertas</h2>
              <p className="text-xs text-slate-500">Escolha como prefere receber avisos sobre reservas e stock.</p>
            </div>
          </div>
          <p className="text-xs text-amber-800">As preferências de notificação ainda não são suportadas pela API e não serão guardadas.</p>

          <div className="space-y-4 text-sm">
            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/55 transition-colors">
              <div>
                <span className="font-semibold text-emerald-950 block">Notificações por Email</span>
                <span className="text-xs text-slate-500">Receba resumos de novas reservas e prazos de devolução.</span>
              </div>
              <input
                type="checkbox"
                disabled
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-5 h-5 accent-emerald-900 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/55 transition-colors">
              <div>
                <span className="font-semibold text-emerald-950 block">Alertas SMS / WhatsApp</span>
                <span className="text-xs text-slate-500">Avisos urgentes sobre alterações de estado de equipamentos.</span>
              </div>
              <input
                type="checkbox"
                disabled
                checked={smsNotifications}
                onChange={(e) => setSmsNotifications(e.target.checked)}
                className="w-5 h-5 accent-emerald-900 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Secção 3: Segurança */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-emerald-900/10 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-emerald-900/10 text-emerald-900">
              <Shield size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Segurança da Sessão</h2>
              <p className="text-xs text-slate-500">Gestão de credenciais e acesso à plataforma.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="font-bold text-slate-800 block text-sm">Sessão Ativa com sessionStorage</span>
              <span className="text-slate-500">A sua sessão está protegida e requer autenticação válida.</span>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void logout().catch(() => undefined).finally(() => {
                  sessionStorage.removeItem('party-manager-user')
                  window.location.href = '/login'
                })
              }}
              className="border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer shrink-0"
            >
              Terminar Sessão
            </Button>
          </div>
        </div>

        {/* Botão de Guardar Global */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            isLoading={busy}
            className="bg-emerald-900 hover:bg-emerald-950 text-white font-medium flex items-center gap-2 px-6 py-2.5 cursor-pointer shadow-xs"
          >
            <Save size={18} />
            <span>Guardar Alterações</span>
          </Button>
        </div>

      </form>
    </div>
  )
}

import { CalendarDays, ChartNoAxesCombined, CreditCard, DoorOpen, Home, Menu, Settings, Users, X } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { usePracticeRepositories } from './repositories-context'

const navItems = [['/', 'Resumo', Home], ['/utentes', 'Utentes', Users], ['/agenda', 'Agenda', CalendarDays], ['/salas', 'Salas', DoorOpen], ['/pagamentos', 'Pagamentos', CreditCard], ['/relatorios', 'Relatórios', ChartNoAxesCombined], ['/definicoes', 'Definições', Settings]] as const
function Brand() { return <div className="mb-10 flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 text-lg font-bold text-white">P</div><div><p className="font-semibold text-slate-900">Psicarol</p><p className="text-xs text-slate-500">Gestão de prática</p></div></div> }
export function AppShell() {
  const repositories = usePracticeRepositories()
  const [open, setOpen] = useState(false)
  const [professionalName, setProfessionalName] = useState('')
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    let active = true
    const loadProfile = () => {
      void repositories.settings.get('application').then(settings => {
        if (active) {
          setProfessionalName(settings?.general.professionalName?.trim() ?? '')
          setProfileError('')
        }
      }).catch(() => {
        if (active) setProfileError('Não foi possível carregar o nome do perfil.')
      })
    }
    loadProfile()
    window.addEventListener('security-settings-updated', loadProfile)
    return () => {
      active = false
      window.removeEventListener('security-settings-updated', loadProfile)
    }
  }, [repositories])

  const initials = professionalName.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toLocaleUpperCase('pt-PT')).join('') || 'P'
  const links = <nav className="space-y-1" aria-label="Navegação principal">{navItems.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}><Icon size={19} aria-hidden="true" />{label}</NavLink>)}</nav>
  return <div className="min-h-screen bg-slate-50"><aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white p-5 lg:block"><Brand />{links}<p className="absolute bottom-5 text-xs text-slate-400">Dados demonstrativos · só neste dispositivo</p></aside>{open && <button aria-label="Fechar menu" className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}{open && <aside className="fixed inset-y-0 left-0 z-40 w-72 bg-white p-5 shadow-xl lg:hidden"><div className="mb-8 flex items-center justify-between"><Brand /><button aria-label="Fechar menu" onClick={() => setOpen(false)}><X /></button></div>{links}</aside>}<div className="lg:pl-64"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8"><button aria-label="Abrir menu" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu /></button><p className="hidden text-sm text-slate-500 sm:block">Terça-feira, 17 de novembro de 2026</p><div className="flex items-center gap-3"><span className="max-w-[45vw] truncate text-right text-xs sm:max-w-none sm:text-sm"><span className="block truncate font-medium text-slate-800">{professionalName || 'Psicóloga'}</span>{profileError ? <span role="alert" className="text-xs text-red-600">{profileError}</span> : <span className="text-xs text-slate-500">Psicóloga</span>}</span><div aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">{initials}</div></div></header><main className="mx-auto max-w-7xl p-4 sm:p-8"><Outlet /></main></div></div>
}

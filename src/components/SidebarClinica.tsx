import { Link, useLocation, useNavigate } from "react-router"
import Logo from "@/components/Logo";
import { useEffect } from "react" // <-- NOVO
import { Home, Users, UserRound, ClipboardList, BarChart3, Megaphone, Settings, LogOut, X } from "lucide-react" // <-- MUDOU (adicionado X)
import { removerToken } from "@/lib/auth"
import { useMenuMobile } from "@/lib/menu-mobile" // <-- NOVO

function SidebarClinica() {
  const location = useLocation()
  const atual = location.pathname
  const navigate = useNavigate()
  const { aberto, fechar } = useMenuMobile() // <-- NOVO

  useEffect(() => { // <-- NOVO
    fechar()
  }, [atual, fechar])

  function sair() {
    removerToken()
    navigate("/login")
  }

  function classeLink(rota: string) {
    const base = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm"
    return atual === rota
      ? `${base} bg-appbg font-medium text-azure`
      : `${base} text-ink hover:bg-appbg`
  }

  const conteudo = ( // <-- NOVO (bloco inteiro)
    <>
      <div className="border-b border-line p-6">
        <Logo className="h-10 w-auto" />
        <p className="mt-1 text-xs text-muted">Evolução que transforma</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-4">
        <Link to="/clinica/painel" className={classeLink("/clinica/painel")}>
          <Home className="h-5 w-5" />
          Painel
        </Link>
        <Link to="/clinica/profissionais" className={classeLink("/clinica/profissionais")}>
          <Users className="h-5 w-5" />
          Profissionais
        </Link>
        <Link to="/clinica/pacientes" className={classeLink("/clinica/pacientes")}>
          <UserRound className="h-5 w-5" />
          Pacientes
        </Link>
        <Link to="/clinica/acompanhamento" className={classeLink("/clinica/acompanhamento")}>
          <ClipboardList className="h-5 w-5" />
          Acompanhamento
        </Link>
        <Link to="/clinica/relatorios" className={classeLink("/clinica/relatorios")}>
          <BarChart3 className="h-5 w-5" />
          Relatórios
        </Link>
        <Link to="/clinica/avisos" className={classeLink("/clinica/avisos")}>
          <Megaphone className="h-5 w-5" />
          Avisos
        </Link>
      </nav>

      <div className="flex flex-col gap-1 border-t border-line p-4">
        <Link to="/clinica/configuracoes" className={classeLink("/clinica/configuracoes")}>
          <Settings className="h-5 w-5" />
          Configurações
        </Link>
        <button
          type="button"
          onClick={sair}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
        {conteudo}
      </aside>

      {aberto && ( // <-- NOVO (bloco inteiro)
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={fechar} />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-line bg-white">
            <button
              type="button"
              onClick={fechar}
              className="absolute right-3 top-3 rounded-lg p-2 text-ink hover:bg-appbg"
            >
              <X className="h-5 w-5" />
            </button>
            {conteudo}
          </aside>
        </div>
      )}
    </>
  )
}

export default SidebarClinica
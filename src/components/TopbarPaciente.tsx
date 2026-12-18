import { Link } from "react-router"
import { Menu, Bell } from "lucide-react"
import { useMenuMobile } from "@/lib/menu-mobile" // <-- NOVO

type Props = {
  nome: string
  cargo: string
}

function TopbarPaciente({ nome, cargo }: Props) {
  const { abrir } = useMenuMobile() // <-- NOVO

  return (
    <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
      {/* Esquerda: hambúrguer (só no celular) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={abrir} // <-- NOVO (agora abre o menu)
          className="rounded-lg p-2 text-ink hover:bg-appbg md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Direita: sino (atalho pra avisos) + usuário */}
      <div className="flex items-center gap-4">
        <Link to="/paciente/avisos" className="rounded-lg p-2 text-ink hover:bg-appbg">
          <Bell className="h-5 w-5" />
        </Link>

        <div className="text-right">
          <p className="text-sm font-medium text-ink">{nome}</p>
          <p className="text-xs text-muted">{cargo}</p>
        </div>
      </div>
    </header>
  )
}

export default TopbarPaciente
import { useState, useEffect } from "react"
import { Link } from "react-router"
import { Plus } from "lucide-react"
import SidebarPaciente from "@/components/SidebarPaciente"
import TopbarPaciente from "@/components/TopbarPaciente"
import { pegarUsuario, cargoExibido } from "@/lib/auth"

function PainelPaciente() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  // busca o usuário logado assim que a tela abre
  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario) {
        setNome(usuario.nome)
        setCargo(cargoExibido(usuario))
      }
    }
    carregar()
  }, [])

  // pega só o primeiro nome pro "Olá, ___!"
  const primeiroNome = (nome ?? "").split(" ")[0]   // <-- MUDOU

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />
        
        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Saudação + botão */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Olá, {primeiroNome}!</h2>
              <p className="mt-1 text-sm text-muted">Acompanhe seus atendimentos e avisos.</p>
            </div>
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Novo agendamento
            </button>
          </div>

          {/* Duas colunas: atendimentos + avisos */}
          <div className="rounded-xl border border-line bg-white p-5">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Próximos atendimentos */}
              <div className="rounded-lg border border-line p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Próximos atendimentos</h3>
                  <Link to="/paciente/agendamentos" className="text-sm text-azure hover:underline">
                    Ver todos
                  </Link>
                </div>
                <p className="mt-4 text-sm text-muted">Nenhum atendimento ainda.</p>
              </div>

              {/* Avisos */}
              <div className="rounded-lg border border-line p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Avisos</h3>
                  <Link to="/paciente/avisos" className="text-sm text-azure hover:underline">
                    Ver todos
                  </Link>
                </div>
                <p className="mt-4 text-sm text-muted">Nenhum aviso no momento.</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default PainelPaciente
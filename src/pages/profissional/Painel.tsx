import { useState, useEffect } from "react"
import { Link } from "react-router"
import { Users, ClipboardList, Megaphone, Plus, UserPlus, CalendarPlus, FileText, Stethoscope, ArrowRight } from "lucide-react"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { pegarUsuario, cargoExibido } from "@/lib/auth"

function Painel() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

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

  const primeiroNome = (nome ?? "").split(" ")[0]   // <-- MUDOU

  // estrutura dos indicadores (sem valores falsos; o número vem do back depois)
  const indicadores = [
    { icone: Stethoscope, titulo: "Consultas hoje", destino: "/profissional/agenda" },
    { icone: Users, titulo: "Pacientes ativos", destino: "/profissional/pacientes" },
    { icone: ClipboardList, titulo: "Evoluções este mês", destino: "/profissional/prontuario" },
  ]

  // atalhos são ações fixas, não dados
  const atalhos = [
    { icone: UserPlus, label: "Novo paciente" },
    { icone: CalendarPlus, label: "Adicionar horário" },
    { icone: FileText, label: "Nova evolução" },
    { icone: Megaphone, label: "Enviar aviso" },
  ]

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Saudação + botão */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Olá, {primeiroNome}!</h2>
              <p className="mt-1 text-sm text-muted">Aqui está um resumo da sua rotina hoje.</p>
            </div>

            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Novo agendamento
            </button>
          </div>

          {/* Três cartões de indicadores (sem valores falsos) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {indicadores.map((item) => (
              <div key={item.titulo} className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-appbg text-azure">
                    <item.icone className="h-5 w-5" />
                  </div>
                  <Link to={item.destino} className="text-muted hover:text-ink">
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>

                <p className="mt-4 text-sm text-muted">{item.titulo}</p>
                <p className="mt-1 text-3xl font-bold text-ink">—</p>

                <p className="mt-4 border-t border-line pt-3 text-xs text-muted">Sem dados ainda</p>
              </div>
            ))}
          </div>

          {/* Duas colunas: Agenda + Avisos/Atalhos */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* ESQUERDA: Agenda de hoje */}
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Agenda de hoje</h3>
                  <Link to="/profissional/agenda" className="text-sm text-azure hover:underline">
                    Ver todos agendamentos
                  </Link>
                </div>

                <p className="mt-4 text-sm text-muted">Nenhum atendimento para hoje.</p>
              </div>
            </div>

            {/* DIREITA: Avisos + Atalhos */}
            <div className="flex flex-col gap-6">
              {/* Avisos recentes */}
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Avisos recentes</h3>
                  <Link to="/profissional/avisos" className="text-sm text-azure hover:underline">Ver todos</Link>
                </div>

                <p className="mt-4 text-sm text-muted">Nenhum aviso recente.</p>
              </div>

              {/* Atalhos rápidos */}
              <div className="rounded-xl border border-line bg-white p-5">
                <h3 className="text-base font-bold text-ink">Atalhos rápidos</h3>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {atalhos.map((atalho) => (
                    <button
                      key={atalho.label}
                      type="button"
                      className="flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-3 text-xs font-medium text-ink hover:bg-appbg"
                    >
                      <atalho.icone className="h-4 w-4 text-azure" />
                      {atalho.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Painel
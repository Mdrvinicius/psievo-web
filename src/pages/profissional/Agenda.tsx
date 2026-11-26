import { useState, useEffect } from "react"
import { format, addDays, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import StatusTag from "@/components/StatusTag"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { Plus, ChevronLeft, ChevronRight } from "lucide-react"


type Agendamento = {
  id: string
  data: string
  hora_inicio: string
  hora_fim: string
  status: string
  nome_paciente: string
  nome_clinica: string | null
  origem: string
}

function Agenda() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [diaFiltro, setDiaFiltro] = useState("")   // <-- NOVO: "" = hoje pra frente; data = só aquele dia

  // usuário (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario()
      if (usuario) {
        setNome(usuario.nome)
        setCargo(cargoExibido(usuario))
      }
    }
    carregarUsuario()
  }, [])

  // agenda (hoje pra frente)
  useEffect(() => {
    async function carregarAgenda() {
      try {
        const resposta = await apiFetch("http://localhost:3000/agendamento/agenda")
        if (!resposta.ok) return
        const dados = await resposta.json()
        setAgendamentos(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarAgenda()
  }, [])

  async function carregarAgenda() {
  try {
    // com filtro → só aquele dia; sem filtro → hoje pra frente
    const url = diaFiltro
      ? `http://localhost:3000/agendamento/agenda?data=${diaFiltro}`
      : "http://localhost:3000/agendamento/agenda"

    const resposta = await apiFetch(url)
    if (!resposta.ok) return
    const dados = await resposta.json()
    setAgendamentos(Array.isArray(dados) ? dados : [])
  } catch {
    // falhou: deixa vazio
  }
}

useEffect(() => {
  carregarAgenda()
}, [diaFiltro])

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Agenda</h2>
            <p className="mt-1 text-sm text-muted">Lista de consultas.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  {/* Navegação de dia */}
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={() => setDiaFiltro((atual) => format(addDays(atual ? parseISO(atual) : new Date(), -1), "yyyy-MM-dd"))}
      className="rounded-lg border border-line p-2 text-ink hover:bg-appbg"
    >
      <ChevronLeft className="h-4 w-4" />
    </button>

    <span className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink">
      {diaFiltro ? format(parseISO(diaFiltro), "dd/MM/yyyy") : "Todos"}
    </span>

    <button
      type="button"
      onClick={() => setDiaFiltro((atual) => format(addDays(atual ? parseISO(atual) : new Date(), 1), "yyyy-MM-dd"))}
      className="rounded-lg border border-line p-2 text-ink hover:bg-appbg"
    >
      <ChevronRight className="h-4 w-4" />
    </button>

    <button
  type="button"
  onClick={() => setDiaFiltro("")}
  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-appbg"
>
  Todos
</button>

    <button
  type="button"
  onClick={() => setDiaFiltro(format(new Date(), "yyyy-MM-dd"))}   // <-- MUDOU: hoje como data específica
  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-appbg"
>
  Hoje
</button>
  </div>

  {/* Novo agendamento */}
  <button
    type="button"
    className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
  >
    <Plus className="h-4 w-4" />
    Novo agendamento
  </button>
</div>

            {/* Tabela */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Hora</th>
                    <th className="px-5 py-3 font-medium">Paciente</th>
                    <th className="px-5 py-3 font-medium">Clínica</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {agendamentos.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-muted">
                        Nenhuma consulta encontrada.
                      </td>
                    </tr>
                  ) : (
                    agendamentos.map((ag) => (
                      <tr key={ag.id} className="border-b border-line last:border-0">
                        <td className="px-5 py-3 text-ink">
                          {format(new Date(ag.data + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR })} · {ag.hora_inicio}
                        </td>
                        <td className="px-5 py-3 font-medium text-ink">{ag.nome_paciente}</td>
                        <td className="px-5 py-3 text-ink">{ag.origem}</td>
                        <td className="px-5 py-3">
                          <StatusTag status={ag.status} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Ver detalhes
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Agenda
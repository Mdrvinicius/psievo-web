import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { User } from "lucide-react"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { toast } from "sonner"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import StatusTag from "@/components/StatusTag"

type SolicitacaoVinculo = {
  id: string
  nome: string
  data: string
  origem: "paciente" | "clinica"
}

type AgendamentoPendente = {
  id: string
  data: string
  hora_inicio: string
  hora_fim: string
  nome_paciente: string
}

type SolicitacaoAgendamento = {
  id: string
  tipo: string
  nova_data: string | null
  nova_hora_inicio: string | null
  nova_hora_fim: string | null
  criado_em: string
  id_agendamento: string
  data_atual: string
  hora_atual: string
  nome_paciente: string
}

function Solicitacoes() {
  const [aba, setAba] = useState<"vinculos" | "agendamentos">("vinculos")
  const [vinculos, setVinculos] = useState<SolicitacaoVinculo[]>([])
  const [agendamentos, setAgendamentos] = useState<AgendamentoPendente[]>([])
  const [solicitacoesAg, setSolicitacoesAg] = useState<SolicitacaoAgendamento[]>([])
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  // carrega o usuário logado pra mostrar no topo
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

  useEffect(() => {
    async function carregarVinculos() {
      try {
        const [respPaciente, respClinica] = await Promise.all([
          apiFetch(`${API_URL}/vinculos/solicitacoes`),
          apiFetch(`${API_URL}/vinculos/solicitacoes-clinica`),
        ])

        const dadosPaciente = respPaciente.ok ? await respPaciente.json() : []
        const dadosClinica = respClinica.ok ? await respClinica.json() : []

        const listaPaciente: SolicitacaoVinculo[] = (Array.isArray(dadosPaciente) ? dadosPaciente : []).map(
          (item) => ({
            id: item.id,
            nome: item.nome_paciente,
            data: item.data_solicitacao,
            origem: "paciente" as const,
          })
        )

        const listaClinica: SolicitacaoVinculo[] = (Array.isArray(dadosClinica) ? dadosClinica : []).map(
          (item) => ({
            id: item.id,
            nome: item.nome_clinica,
            data: item.data_solicitacao,
            origem: "clinica" as const,
          })
        )

        setVinculos([...listaPaciente, ...listaClinica])
      } catch {
        // se falhar, deixa vazio
      }
    }

    carregarVinculos()
  }, [])

  async function responder(sol: SolicitacaoVinculo, acao: "ACEITAR" | "RECUSAR") {
    const url =
      sol.origem === "clinica"
        ? `${API_URL}/vinculos/clinica/${sol.id}/responder`
        : `${API_URL}/vinculos/${sol.id}/responder`

    try {
      const resposta = await apiFetch(url, {
        method: "PATCH",
        body: JSON.stringify({ acao: acao }),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível responder.")
        return
      }

      setVinculos((atual) => atual.filter((item) => item.id !== sol.id))

      toast.success(acao === "ACEITAR" ? "Vínculo aceito!" : "Solicitação recusada.")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  async function carregarAgendamentos() {
    try {
      const resposta = await apiFetch(`${API_URL}/agendamento/pendentes`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setAgendamentos(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou: deixa vazio
    }
  }

  useEffect(() => {
    carregarAgendamentos()
  }, [])

  async function responderAgendamento(id: string, acao: "CONFIRMAR" | "RECUSAR") {
    try {
      const resposta = await apiFetch(`${API_URL}/agendamento/${id}/responder`, {
        method: "PATCH",
        body: JSON.stringify({ acao: acao }),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível responder.")
        return
      }

      toast.success(acao === "CONFIRMAR" ? "Agendamento confirmado!" : "Agendamento recusado.")
      carregarAgendamentos()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  async function carregarSolicitacoesAg() {
    try {
      const resposta = await apiFetch(`${API_URL}/agendamento/solicitacoes`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setSolicitacoesAg(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou: deixa vazio
    }
  }
  useEffect(() => {
    carregarSolicitacoesAg()
  }, [])

  async function responderSolicitacaoAg(id: string, acao: "ACEITAR" | "RECUSAR") {
    try {
      const resposta = await apiFetch(`${API_URL}/agendamento/solicitacoes/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ acao: acao }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível responder.")
        return
      }
      toast.success(acao === "ACEITAR" ? "Solicitação aceita!" : "Solicitação recusada.")
      carregarSolicitacoesAg()
      carregarAgendamentos()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  function formatarData(valor: string | null): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        {/* Conteúdo */}
        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Solicitações</h2>
            <p className="mt-1 text-sm text-muted">Pedidos que aguardam sua resposta!</p>
          </div>

          {/* Abas */}
          <div className="flex gap-2 border-b border-line">
            <button
              type="button"
              onClick={() => setAba("vinculos")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "vinculos"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Vínculos ({vinculos.length})
            </button>
            <button
              type="button"
              onClick={() => setAba("agendamentos")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "agendamentos"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Agendamentos ({agendamentos.length})
            </button>
          </div>

          {/* Aba Vínculos */}
          {aba === "vinculos" && (
            <div className="rounded-xl border border-line bg-white p-5">
              {vinculos.length === 0 ? (
                <p className="text-sm text-muted">Nenhuma solicitação pendente.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {vinculos.map((sol) => (
                    <div
                      key={sol.id}
                      className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-appbg text-muted">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-ink">{sol.nome}</p>
                          <p className="text-xs text-muted">
                            {sol.origem === "clinica" ? "Clínica" : "Paciente"} · Solicitado em {formatarData(sol.data)}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => responder(sol, "ACEITAR")}
                          className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                        >
                          Aceitar
                        </button>
                        <button
                          type="button"
                          onClick={() => responder(sol, "RECUSAR")}
                          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {aba === "agendamentos" && (
            <div className="rounded-xl border border-line bg-white p-5">
              {agendamentos.length === 0 ? (
                <p className="text-sm text-muted">Nenhum agendamento pendente.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {agendamentos.map((ag) => (
                    <div
                      key={ag.id}
                      className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-ink">{ag.nome_paciente}</p>
                        <p className="text-xs text-muted">
                          {format(new Date(ag.data + "T00:00:00"), "EEEE, dd/MM/yyyy", { locale: ptBR })} · {ag.hora_inicio}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => responderAgendamento(ag.id, "CONFIRMAR")}
                          className="rounded-lg bg-success px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => responderAgendamento(ag.id, "RECUSAR")}
                          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Solicitações de reagendamento/cancelamento */}
              {solicitacoesAg.length > 0 && (
                <div className="mt-6 flex flex-col gap-3">
                  <h4 className="text-sm font-bold text-ink">Solicitações de alteração</h4>

                  {solicitacoesAg.map((sol) => (
                    <div key={sol.id} className="rounded-lg border border-line p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <StatusTag status={sol.tipo} />
                            <p className="text-sm font-bold text-ink">{sol.nome_paciente}</p>
                          </div>

                          {sol.tipo === "REAGENDAMENTO" ? (
                            <p className="mt-1 text-xs text-muted">
                              De {formatarData(sol.data_atual)} às {sol.hora_atual} → para {formatarData(sol.nova_data)} às {sol.nova_hora_inicio}
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-muted">
                              Cancelar a consulta de {formatarData(sol.data_atual)} às {sol.hora_atual}
                            </p>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => responderSolicitacaoAg(sol.id, "ACEITAR")}
                            className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                          >
                            Aceitar
                          </button>
                          <button
                            type="button"
                            onClick={() => responderSolicitacaoAg(sol.id, "RECUSAR")}
                            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Recusar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Solicitacoes
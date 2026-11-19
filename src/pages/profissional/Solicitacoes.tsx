import { useState, useEffect } from "react"
import { Link } from "react-router"
import { Menu, Bell, User } from "lucide-react"
import SidebarProfissional from "@/components/SidebarProfissional"
import { apiFetch } from "@/lib/auth"
import { toast } from "sonner"

type SolicitacaoVinculo = {
  id: string
  nome: string
  data: string
  origem: "paciente" | "clinica"
}

function Solicitacoes() {
  const [aba, setAba] = useState<"vinculos" | "agendamentos">("vinculos")
  const [vinculos, setVinculos] = useState<SolicitacaoVinculo[]>([])

  useEffect(() => {
    async function carregarVinculos() {
      try {
        const [respPaciente, respClinica] = await Promise.all([
          apiFetch("http://localhost:3000/vinculos/solicitacoes"),
          apiFetch("http://localhost:3000/vinculos/solicitacoes-clinica"),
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
  // escolhe o endpoint conforme a origem
  const url =
    sol.origem === "clinica"
      ? `http://localhost:3000/vinculos/clinica/${sol.id}/responder`
      : `http://localhost:3000/vinculos/${sol.id}/responder`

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

    // tira a solicitação respondida da lista
    setVinculos((atual) => atual.filter((item) => item.id !== sol.id))

    toast.success(acao === "ACEITAR" ? "Vínculo aceito!" : "Solicitação recusada.")
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex flex-1 flex-col">
        {/* Topo */}
        <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg p-2 text-ink hover:bg-appbg md:hidden">
              <Menu className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/profissional/avisos" className="rounded-lg p-2 text-ink hover:bg-appbg">
              <Bell className="h-5 w-5" />
            </Link>
            <div className="text-right">
              <p className="text-sm font-medium text-ink">César Vinícius</p>
              <p className="text-xs text-muted">Psicólogo</p>
            </div>
          </div>
        </header>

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
              Vínculos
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
              Agendamentos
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
                            {sol.origem === "clinica" ? "Clínica" : "Paciente"} · Solicitado em {sol.data}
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

          {/* Aba Agendamentos (a ligar depois) */}
          {aba === "agendamentos" && (
            <div className="rounded-xl border border-line bg-white p-5">
              <p className="text-sm text-muted">Solicitações de agendamento (a ligar depois).</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Solicitacoes
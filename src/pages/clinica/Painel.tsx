import { useState, useEffect } from "react"
import { Link } from "react-router"
import SidebarClinica from "@/components/SidebarClinica"
import TopbarClinica from "@/components/TopbarClinica"
import StatusTag from "@/components/StatusTag"
import { pegarUsuario, apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"

type AgendaItem = {
  id: string
  hora_inicio: string
  status: string
  nome_paciente: string
  nome_profissional: string
}

type ProfissionalHoje = {
  id: string
  nome: string
  consultas: number
}

type PainelHoje = {
  atendimentosHoje: number
  profissionaisAtendendo: number
  confirmados: number
  pendentes: number
  agenda: AgendaItem[]
  profissionais: ProfissionalHoje[]
}

function PainelClinica() {
  const [nomeClinica, setNomeClinica] = useState("")
  const [dados, setDados] = useState<PainelHoje | null>(null)

  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario && usuario.nomeClinica) {
        setNomeClinica(usuario.nomeClinica)
      }
    }
    carregar()
  }, [])

  useEffect(() => {
    async function carregarDados() {
      try {
        const resposta = await apiFetch(`${API_URL}/clinica/painel-hoje`)
        if (resposta.ok) {
          setDados(await resposta.json())
        }
      } catch {
        // mantém vazio
      }
    }
    carregarDados()
  }, [])

  const indicadores = [
    { titulo: "Atendimentos hoje", valor: dados?.atendimentosHoje },
    { titulo: "Profissionais atendendo", valor: dados?.profissionaisAtendendo },
    { titulo: "Confirmados", valor: dados?.confirmados },
    { titulo: "Pendentes", valor: dados?.pendentes },
  ]

  const agenda = dados?.agenda ?? []
  const profissionais = dados?.profissionais ?? []

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Hoje na clínica</h2>
            <p className="mt-1 text-sm text-muted">Visão geral dos atendimentos do dia.</p>
          </div>

          {/* 4 indicadores */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {indicadores.map((item) => (
              <div key={item.titulo} className="rounded-xl border border-line bg-white p-5">
                <p className="text-sm text-muted">{item.titulo}</p>
                <p className="mt-2 text-3xl font-bold text-ink">{item.valor ?? "—"}</p>
              </div>
            ))}
          </div>

          {/* Agenda + Profissionais hoje */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Agenda de hoje</h3>
                  <Link to="/clinica/acompanhamento" className="text-sm text-azure hover:underline">
                    Ver todos agendamentos
                  </Link>
                </div>

                {agenda.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Nenhum atendimento para hoje.</p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {agenda.map((ag) => (
                      <div
                        key={ag.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{ag.nome_paciente}</p>
                          <p className="truncate text-xs text-muted">{ag.hora_inicio} · {ag.nome_profissional}</p>
                        </div>
                        <StatusTag status={ag.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="text-base font-bold text-ink">Profissionais hoje</h3>

              {profissionais.length === 0 ? (
                <p className="mt-4 text-sm text-muted">Nenhum profissional em atendimento.</p>
              ) : (
                <div className="mt-4 flex flex-col gap-3">
                  {profissionais.map((prof) => (
                    <div
                      key={prof.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                    >
                      <p className="truncate text-sm font-medium text-ink">{prof.nome}</p>
                      <span className="shrink-0 text-xs text-muted">
                        {prof.consultas} {prof.consultas === 1 ? "consulta" : "consultas"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default PainelClinica

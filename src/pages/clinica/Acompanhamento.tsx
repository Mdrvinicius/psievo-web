import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { format, subMonths, startOfWeek, addDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarClinica from "@/components/SidebarClinica"
import TopbarClinica from "@/components/TopbarClinica"
import { apiFetch, pegarUsuario } from "@/lib/auth"
import { User, X, ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"

type ProfissionalAcomp = {
  id: string
  nome: string
  profissao: string
  status: string
  pacientes_ativos: number
  atend_mes: number
  atend_hoje: number
}

type DetalheProfissional = {
  id: string
  nome: string
  codigo: string
  profissao: string
  registro: string
  rqe: string | null
  telefone: string
  email: string
  status: string
  vinculado_em: string | null
  pacientes_ativos: number
  horario_dias: string[]
  horario_inicio: string | null
  horario_fim: string | null
}

type BlocoGrade = {
  hora_inicio: string
  hora_fim: string
  estado: "DISPONIVEL" | "FECHADO" | "AGENDADO"
  paciente?: string | null
  status_agendamento?: string
}

type DiaGrade = {
  data: string
  dia_semana: string
  blocos: BlocoGrade[]
}

function Acompanhamento() {
  const [nomeClinica, setNomeClinica] = useState("")
  const [profissionais, setProfissionais] = useState<ProfissionalAcomp[]>([])
  const [mes, setMes] = useState(format(new Date(), "yyyy-MM"))
  const [detalhe, setDetalhe] = useState<DetalheProfissional | null>(null)
  const [confirmarEncerrar, setConfirmarEncerrar] = useState(false)
  const [verAgenda, setVerAgenda] = useState<{ id: string; nome: string } | null>(null)
  const [inicioSemana, setInicioSemana] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [grade, setGrade] = useState<DiaGrade[]>([])
  const [tituloProf, setTituloProf] = useState<{ nome: string; profissao: string } | null>(null)

  // nome da clínica (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario()
      if (usuario && usuario.nomeClinica) {
        setNomeClinica(usuario.nomeClinica)
      }
    }
    carregarUsuario()
  }, [])

  // lista — recarrega quando o mês muda
  async function carregarAcompanhamento() {
    try {
      const resposta = await apiFetch(`${API_URL}/clinica/acompanhamento?mes=${mes}`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setProfissionais(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou
    }
  }

  useEffect(() => {
    carregarAcompanhamento()
  }, [mes])

  // gera os últimos 12 meses pro dropdown
  const meses = Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), i)
    return {
      valor: format(d, "yyyy-MM"),
      label: format(d, "MMMM 'de' yyyy", { locale: ptBR }),
    }
  })

  async function abrirDetalhes(idProfissional: string) {
    try {
      const resposta = await apiFetch(`${API_URL}/clinica/profissionais/${idProfissional}`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setDetalhe(dados)
    } catch {
      // falhou
    }
  }

  async function encerrarVinculo() {
    if (!detalhe) return
    try {
      const resposta = await apiFetch(`${API_URL}/clinica/profissionais/${detalhe.id}/vinculo`, {
        method: "DELETE",
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível encerrar o vínculo.")
        return
      }
      toast.success("Profissional desvinculado da clínica.")
      setConfirmarEncerrar(false)
      setDetalhe(null)
      carregarAcompanhamento()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  function formatarHorario(dias: string[], inicio: string | null, fim: string | null): string {
    if (!dias || dias.length === 0) return "Sem disponibilidade"
    const nomes: Record<string, string> = { SEG: "Seg", TER: "Ter", QUA: "Qua", QUI: "Qui", SEX: "Sex", SAB: "Sáb", DOM: "Dom" }
    const primeiro = nomes[dias[0]] ?? dias[0]
    const ultimo = nomes[dias[dias.length - 1]] ?? dias[dias.length - 1]
    const intervalo = dias.length === 1 ? primeiro : `${primeiro} a ${ultimo}`
    return `${intervalo}, ${inicio ?? "--"} às ${fim ?? "--"}`
  }

  function formatarData(valor: string | null): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  async function carregarGrade() {
    if (!verAgenda) return
    try {
      const inicioStr = format(inicioSemana, "yyyy-MM-dd")
      const resposta = await apiFetch(`${API_URL}/clinica/profissionais/${verAgenda.id}/agenda?inicio=${inicioStr}`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setGrade(Array.isArray(dados.dias) ? dados.dias : [])
      setTituloProf(dados.profissional ?? null)
    } catch {
      // falhou
    }
  }

  useEffect(() => {
    carregarGrade()
  }, [verAgenda, inicioSemana])

  function acharBloco(dia: DiaGrade, hora: string): BlocoGrade | undefined {
    return dia.blocos.find((b) => b.hora_inicio === hora)
  }

  const horasGrade = Array.from(
    new Set(grade.flatMap((dia) => dia.blocos.map((b) => b.hora_inicio)))
  ).sort()

  const fimSemana = addDays(inicioSemana, 6)

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Acompanhamento dos profissionais</h2>
            <p className="mt-1 text-sm text-muted">Indicadores de cada profissional.</p>
          </div>

          {/* VISÃO LISTA (só aparece quando NÃO está vendo agenda) */}
          {!verAgenda && (
            <div className="rounded-xl border border-line bg-white p-5">
              {/* Filtro de mês */}
              <div className="flex justify-end">
                <select
                  value={mes}
                  onChange={(e) => setMes(e.target.value)}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm capitalize"
                >
                  {meses.map((m) => (
                    <option key={m.valor} value={m.valor} className="capitalize">{m.label}</option>
                  ))}
                </select>
              </div>

              {/* Lista de profissionais */}
              <div className="mt-5 flex flex-col gap-4">
                {profissionais.length === 0 ? (
                  <p className="text-sm text-muted">Nenhum profissional ativo.</p>
                ) : (
                  profissionais.map((prof) => (
                    <div key={prof.id} className="rounded-lg border border-line p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-appbg text-muted">
                            <User className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-base font-bold text-ink">{prof.nome}</p>
                            <p className="text-xs text-muted">{prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div className="rounded-lg border border-line px-4 py-2">
                            <p className="text-xs text-muted">Pacientes ativos</p>
                            <p className="mt-1 text-xl font-bold text-ink">{prof.pacientes_ativos}</p>
                          </div>
                          <div className="rounded-lg border border-line px-4 py-2">
                            <p className="text-xs text-muted">Atend. no mês</p>
                            <p className="mt-1 text-xl font-bold text-ink">{prof.atend_mes}</p>
                          </div>
                          <div className="rounded-lg border border-line px-4 py-2">
                            <p className="text-xs text-muted">Atend. hoje</p>
                            <p className="mt-1 text-xl font-bold text-ink">{prof.atend_hoje}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => abrirDetalhes(prof.id)}
                          className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                        >
                          Ver detalhes
                        </button>
                        <button
                          type="button"
                          onClick={() => { setVerAgenda({ id: prof.id, nome: prof.nome }); setInicioSemana(startOfWeek(new Date(), { weekStartsOn: 1 })) }}
                          className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                        >
                          Ver agenda
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* VISÃO AGENDA (só aparece quando está vendo agenda) */}
          {verAgenda && (
            <div className="rounded-xl border border-line bg-white p-5">
              <button
                type="button"
                onClick={() => setVerAgenda(null)}
                className="flex items-center gap-1 text-sm text-azure hover:underline"
              >
                <ChevronLeft className="h-4 w-4" />
                Voltar
              </button>

              <div className="mt-3">
                <h3 className="text-xl font-bold text-ink">Agenda - {tituloProf?.nome ?? verAgenda.nome}</h3>
                <p className="text-sm text-muted">
                  {tituloProf?.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | Apenas Visualização
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button type="button" onClick={() => setInicioSemana(addDays(inicioSemana, -7))} className="rounded-lg border border-line p-2 text-ink hover:bg-appbg">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink">
                  {format(inicioSemana, "dd/MM/yyyy")} - {format(fimSemana, "dd/MM/yyyy")}
                </span>
                <button type="button" onClick={() => setInicioSemana(addDays(inicioSemana, 7))} className="rounded-lg border border-line p-2 text-ink hover:bg-appbg">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      <th className="border border-line p-2"></th>
                      {grade.map((dia) => (
                        <th key={dia.data} className="border border-line p-2 text-center font-medium text-ink">
                          {format(new Date(dia.data + "T00:00:00"), "EEEE", { locale: ptBR })}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {horasGrade.map((hora) => (
                      <tr key={hora}>
                        <td className="border border-line p-2 text-center text-xs text-muted">{hora}</td>
                        {grade.map((dia) => {
                          const bloco = acharBloco(dia, hora)
                          if (!bloco) {
                            return <td key={dia.data + hora} className="border border-line p-1"></td>
                          }
                          let classe = ""
                          let texto = ""
                          if (bloco.estado === "DISPONIVEL") {
                            classe = "bg-white text-ink border-azure"
                            texto = "Disponível"
                          } else if (bloco.estado === "FECHADO") {
                            classe = "bg-muted/20 text-muted"
                            texto = "Fechado"
                          } else {
                            const confirmado = bloco.status_agendamento === "CONFIRMADO"
                            classe = confirmado ? "bg-success-soft text-ink" : "bg-warning-soft text-ink"
                            const nomePac = bloco.paciente ? (bloco.paciente ?? "").split(" ")[0] : "Agendado"
                            const statusCurto = confirmado ? "Confirmado" : "Pendente"
                            texto = bloco.paciente ? `${nomePac}, ${statusCurto}` : "Agendado"
                          }
                          return (
                            <td key={dia.data + hora} className="border border-line p-1">
                              <div className={`w-full rounded px-2 py-1.5 text-xs ${classe}`}>
                                {texto}
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-line bg-white" /> Disponível</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-muted/20" /> Fechado</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-success-soft" /> Agendado (paciente)</span>
              </div>
            </div>
          )}
        </main>

        {/* Modal Detalhes do profissional */}
        {detalhe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">Detalhes do profissional</h3>
                <button type="button" onClick={() => setDetalhe(null)} className="rounded-lg p-1 text-muted hover:bg-appbg">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-appbg text-muted">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-ink">{detalhe.nome}</p>
                    <p className="text-xs text-muted">{detalhe.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"}</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted">Registro profissional</p>
                    <p className="mt-1 text-sm font-medium text-ink">{detalhe.registro}{detalhe.rqe ? ` - RQE ${detalhe.rqe}` : ""}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Horário</p>
                    <p className="mt-1 text-sm font-medium text-ink">{formatarHorario(detalhe.horario_dias, detalhe.horario_inicio, detalhe.horario_fim)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">E-mail</p>
                    <p className="mt-1 text-sm font-medium text-ink">{detalhe.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Telefone</p>
                    <p className="mt-1 text-sm font-medium text-ink">{detalhe.telefone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Vínculo com a clínica</p>
                    <p className="mt-1 text-sm font-medium text-ink">Ativo desde {formatarData(detalhe.vinculado_em)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Pacientes ativos</p>
                    <p className="mt-1 text-sm font-medium text-ink">{detalhe.pacientes_ativos}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5">
                <button
                  type="button"
                  onClick={() => setConfirmarEncerrar(true)}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Encerrar vínculo com a clínica
                </button>
                <button type="button" onClick={() => setDetalhe(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmar encerrar vínculo */}
        {confirmarEncerrar && detalhe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-ink">Encerrar vínculo</h3>
              <p className="mt-2 text-sm text-muted">
                Tem certeza que deseja encerrar o vínculo de {detalhe.nome} com a clínica? Os pacientes atribuídos a ele por esta clínica ficarão sem o profissional.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setConfirmarEncerrar(false)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg">
                  Cancelar
                </button>
                <button type="button" onClick={encerrarVinculo} className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft">
                  Encerrar vínculo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Acompanhamento
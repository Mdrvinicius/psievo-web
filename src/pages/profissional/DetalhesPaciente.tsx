import { useState, useEffect } from "react"
import { Link, useParams, useNavigate } from "react-router"
import { format, differenceInYears } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { ChevronLeft, User, X } from "lucide-react"
import StatusTag from "@/components/StatusTag"
import { toast } from "sonner"

type PacienteDetalhe = {
  id: string
  nome: string
  codigo: string
  telefone: string
  data_nascimento: string
  status: string
  vinculado_desde: string
}

type Resumo = {
  proxima_consulta: { data: string; hora_inicio: string } | null
  consultas_realizadas: number
  pagamento_pendente: string | null
}

type Consulta = {
  id: string
  data: string
  hora_inicio: string
  hora_fim: string
  status: string
}

type Pagamento = {
  id: string
  data: string
  valor: string
  status: string
}

type ResumoPagamentos = {
  valor_consulta: string | null
  total_pago: string
  pendente: string
}

function DetalhesPaciente() {
  const { id } = useParams()

  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [paciente, setPaciente] = useState<PacienteDetalhe | null>(null)
  const [aba, setAba] = useState<"visao" | "consultas" | "pagamentos">("visao")
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const [consultas, setConsultas] = useState<Consulta[]>([])
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([])
  const [resumoPag, setResumoPag] = useState<ResumoPagamentos | null>(null)
  const [modalValor, setModalValor] = useState(false)
  const [valorInput, setValorInput] = useState("")
  const [filtroStatus, setFiltroStatus] = useState("TODOS")
  const [confirmarDesvincular, setConfirmarDesvincular] = useState(false)
  const navigate = useNavigate()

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

  // dados do paciente (cabeçalho)
  async function recarregarPaciente() {
    try {
      const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setPaciente(dados)
    } catch {
      // falhou
    }
  }
  useEffect(() => {
    recarregarPaciente()
  }, [id])

  // resumo (visão geral)
  useEffect(() => {
    async function carregarResumo() {
      try {
        const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}/resumo`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setResumo(dados)
      } catch {
        // falhou
      }
    }
    carregarResumo()
  }, [id])

  // consultas
  useEffect(() => {
    async function carregarConsultas() {
      try {
        const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}/consultas`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setConsultas(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou
      }
    }
    carregarConsultas()
  }, [id])

  // pagamentos
  async function recarregarPagamentos() {
    try {
      const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}/pagamentos`)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setPagamentos(Array.isArray(dados.pagamentos) ? dados.pagamentos : [])
      setResumoPag({
        valor_consulta: dados.valor_consulta,
        total_pago: dados.total_pago,
        pendente: dados.pendente,
      })
    } catch {
      // falhou
    }
  }
  useEffect(() => {
    recarregarPagamentos()
  }, [id])

  // idade
  const idade =
    paciente && paciente.data_nascimento
      ? differenceInYears(new Date(), new Date(paciente.data_nascimento + "T00:00:00"))
      : null

  function formatarData(valor: string | null | undefined): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  function formatarDinheiro(valor: string | null | undefined): string {
    if (!valor) return "R$ 0,00"
    const n = Number(valor)
    if (isNaN(n)) return "R$ 0,00"
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }

  function formatarDataCurta(valor: string | null | undefined): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM", { locale: ptBR })
  }

  async function responderPagamento(idPagamento: string, acao: "PAGAR" | "CANCELAR" | "REEMBOLSAR") {
    try {
      const resposta = await apiFetch(`http://localhost:3000/profissionais/pagamentos/${idPagamento}`, {
        method: "PATCH",
        body: JSON.stringify({ acao: acao }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível atualizar o pagamento.")
        return
      }
      const mensagens = { PAGAR: "Pagamento confirmado!", CANCELAR: "Pagamento cancelado.", REEMBOLSAR: "Pagamento reembolsado." }
      toast.success(mensagens[acao])
      recarregarPagamentos()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  async function salvarValor() {
    const numero = Number(valorInput.replace(",", "."))
    if (isNaN(numero) || numero <= 0) {
      toast.error("Informe um valor válido.")
      return
    }
    try {
      const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}/valor-consulta`, {
        method: "PATCH",
        body: JSON.stringify({ valor: numero }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível salvar o valor.")
        return
      }
      toast.success("Valor da consulta definido!")
      setModalValor(false)
      recarregarPagamentos()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  async function desvincularPaciente() {
    try {
      const resposta = await apiFetch(`http://localhost:3000/profissionais/pacientes/${id}/vinculo`, {
        method: "DELETE",
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível desvincular.")
        return
      }
      toast.success("Paciente desvinculado.")
      navigate("/profissional/pacientes")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  // filtro de consultas (só por status aqui — o profissional é sempre o mesmo)
  const consultasFiltradas = consultas.filter((c) => filtroStatus === "TODOS" || c.status === filtroStatus)

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título + voltar */}
          <div>
            <h2 className="text-2xl font-bold text-ink">Detalhes do paciente</h2>
            <Link to="/profissional/pacientes" className="mt-1 flex items-center gap-1 text-sm text-azure hover:underline">
              <ChevronLeft className="h-4 w-4" />
              Voltar para pacientes
            </Link>
          </div>

          {/* Cabeçalho */}
          {paciente && (
            <div className="rounded-xl border border-line bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-appbg text-muted">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-ink">{paciente.nome}</p>
                    <p className="text-xs text-muted">Código {paciente.codigo}</p>
                  </div>
                  <div className="ml-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink">
                    <span>{idade} anos</span>
                    <span>Vinculado desde {formatarData(paciente.vinculado_desde)}</span>
                    <span>{paciente.telefone}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmarDesvincular(true)}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Desvincular paciente
                </button>
              </div>
            </div>
          )}

          {/* Abas (só 3) */}
          <div className="flex flex-wrap gap-2 border-b border-line">
            <button type="button" onClick={() => setAba("visao")} className={`px-4 py-2 text-sm font-medium ${aba === "visao" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}>Visão geral</button>
            <button type="button" onClick={() => setAba("consultas")} className={`px-4 py-2 text-sm font-medium ${aba === "consultas" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}>Consultas</button>
            <button type="button" onClick={() => setAba("pagamentos")} className={`px-4 py-2 text-sm font-medium ${aba === "pagamentos" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}>Pagamentos</button>
          </div>

          {/* Visão geral */}
          {aba === "visao" && (
            <div className="flex flex-col gap-6">
              {/* 3 cards (sem "profissionais atribuídos") */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Próxima consulta</p>
                  <p className="mt-2 text-2xl font-bold text-ink">
                    {resumo?.proxima_consulta
                      ? `${formatarDataCurta(resumo.proxima_consulta.data)} - ${resumo.proxima_consulta.hora_inicio}`
                      : "—"}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Consultas realizadas</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{resumo?.consultas_realizadas ?? "—"}</p>
                </div>
                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Pagamentos pendentes</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{formatarDinheiro(resumo?.pagamento_pendente)}</p>
                </div>
              </div>

              {/* Últimas + Pagamentos */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">Últimas</h3>
                    <button type="button" onClick={() => setAba("consultas")} className="text-sm text-azure hover:underline">Ver todos</button>
                  </div>
                  {consultas.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">Nenhuma consulta ainda.</p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      {consultas.slice(0, 3).map((c) => (
                        <div key={c.id} className="flex items-center justify-between">
                          <p className="text-sm text-ink">{formatarData(c.data)}</p>
                          <StatusTag status={c.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">Pagamentos</h3>
                    <button type="button" onClick={() => setAba("pagamentos")} className="text-sm text-azure hover:underline">Ver todos</button>
                  </div>
                  {pagamentos.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">Nenhum pagamento ainda.</p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      {pagamentos.slice(0, 3).map((p) => (
                        <div key={p.id} className="flex items-center justify-between">
                          <p className="text-xs text-muted">{formatarData(p.data)}</p>
                          <p className="text-sm font-medium text-ink">{formatarDinheiro(p.valor)}</p>
                          <StatusTag status={p.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Consultas */}
          {aba === "consultas" && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-3">
                <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
                  <option value="TODOS">Status: Todos</option>
                  <option value="REALIZADO">Realizado</option>
                  <option value="CONFIRMADO">Confirmado</option>
                  <option value="AGENDADO">Agendado</option>
                  <option value="FALTA">Falta</option>
                  <option value="CANCELADO">Cancelado</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Data</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultasFiltradas.length === 0 ? (
                      <tr><td colSpan={2} className="px-5 py-6 text-center text-muted">Nenhuma consulta encontrada.</td></tr>
                    ) : (
                      consultasFiltradas.map((c) => (
                        <tr key={c.id} className="border-b border-line last:border-0">
                          <td className="px-5 py-3 text-ink">{formatarData(c.data)}</td>
                          <td className="px-5 py-3"><StatusTag status={c.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagamentos */}
          {aba === "pagamentos" && (
            <div className="flex flex-col gap-6">
              <div className="rounded-xl border border-line bg-appbg p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-x-10 gap-y-3">
                    <div>
                      <p className="text-sm text-muted">Valor da consulta</p>
                      <p className="mt-1 text-xl font-bold text-ink">{resumoPag?.valor_consulta ? formatarDinheiro(resumoPag.valor_consulta) : "Não definido"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted">Total pago</p>
                      <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(resumoPag?.total_pago)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted">Pendente</p>
                      <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(resumoPag?.pendente)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setValorInput(resumoPag?.valor_consulta ?? ""); setModalValor(true) }}
                    className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                  >
                    Adicionar Valor
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Data</th>
                      <th className="px-5 py-3 font-medium">Valor</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagamentos.length === 0 ? (
                      <tr><td colSpan={4} className="px-5 py-6 text-center text-muted">Nenhum pagamento ainda.</td></tr>
                    ) : (
                      pagamentos.map((p) => (
                        <tr key={p.id} className="border-b border-line last:border-0">
                          <td className="px-5 py-3 text-ink">{formatarData(p.data)}</td>
                          <td className="px-5 py-3 text-ink">{formatarDinheiro(p.valor)}</td>
                          <td className="px-5 py-3"><StatusTag status={p.status} /></td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              {p.status === "PENDENTE" && (
                                <>
                                  <button type="button" onClick={() => responderPagamento(p.id, "PAGAR")} className="rounded-lg bg-azure px-3 py-1.5 text-sm font-medium text-white hover:bg-royal">Marcar como pago</button>
                                  <button type="button" onClick={() => responderPagamento(p.id, "CANCELAR")} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg">Cancelar</button>
                                </>
                              )}
                              {p.status === "PAGO" && (
                                <button type="button" onClick={() => responderPagamento(p.id, "REEMBOLSAR")} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg">Reembolsar</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>

        {/* Modal Adicionar Valor */}
        {modalValor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">Valor da consulta</h3>
                <button type="button" onClick={() => setModalValor(false)} className="rounded-lg p-1 text-muted hover:bg-appbg"><X className="h-5 w-5" /></button>
              </div>
              <div className="p-5">
                <label className="block text-sm text-muted">Valor cobrado por consulta deste paciente</label>
                <input type="text" value={valorInput} onChange={(e) => setValorInput(e.target.value)} placeholder="R$ 0,00" className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-sm" />
                <div className="mt-4 rounded-lg bg-appbg p-3 text-sm text-muted">Novos lançamentos usarão este valor. Lançamentos já feitos não mudam.</div>
              </div>
              <div className="flex justify-end gap-3 border-t border-line p-5">
                <button type="button" onClick={() => setModalValor(false)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">Cancelar</button>
                <button type="button" onClick={salvarValor} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">Salvar</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmar desvincular */}
        {confirmarDesvincular && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-ink">Desvincular paciente</h3>
              <p className="mt-2 text-sm text-muted">
                Tem certeza que deseja desvincular {paciente?.nome}? O prontuário, o histórico de consultas e os pagamentos são mantidos.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setConfirmarDesvincular(false)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg">Cancelar</button>
                <button type="button" onClick={desvincularPaciente} className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft">Desvincular</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DetalhesPaciente
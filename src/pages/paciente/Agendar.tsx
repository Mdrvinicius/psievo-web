import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import SidebarPaciente from "@/components/SidebarPaciente"
import TopbarPaciente from "@/components/TopbarPaciente"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { addDays, format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { toast } from "sonner"


type ProfissionalVinculado = {
  id_vinculo: string | null
  status: string
  id_profissional: string
  nome: string
  registro: string
  rqe: string | null
  profissao: string
  id_clinica: string | null
  nome_clinica: string | null
  origem: string
}

function Agendar() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  const [profissionais, setProfissionais] = useState<ProfissionalVinculado[]>([])
  
  
  const [escolhaIndex, setEscolhaIndex] = useState("")   // <-- índice da entrada escolhida no dropdown

  const [data, setData] = useState("")
  const [horarios, setHorarios] = useState<{ hora_inicio: string; hora_fim: string; disponivel: boolean }[]>([])
  const [horarioSel, setHorarioSel] = useState<{ hora_inicio: string; hora_fim: string } | null>(null)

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

  // profissionais vinculados ATIVOS (pro dropdown)
  useEffect(() => {
    async function carregarProfissionais() {
      try {
        const resposta = await apiFetch(`${API_URL}/vinculos/meus-profissionais`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        const ativos = (Array.isArray(dados) ? dados : []).filter((p) => p.status === "ATIVO")
        setProfissionais(ativos)
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarProfissionais()
  }, [])

  // a entrada escolhida no dropdown (ou null)
  const escolha = escolhaIndex !== "" ? profissionais[Number(escolhaIndex)] : null

  // próximas 14 datas
  const proximasDatas = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i)
    return {
      valor: format(d, "yyyy-MM-dd"),
      label: format(d, "EEEE - dd/MM/yyyy", { locale: ptBR }),
    }
  })

  // busca dos horários (função reutilizável)
  async function recarregarHorarios() {
    if (!escolha || !data) {
      setHorarios([])
      return
    }
    try {
      // monta a URL: sempre idProfissional + data; idClinica só quando for via clínica
      let url = `${API_URL}/agendamento/horarios?idProfissional=${escolha.id_profissional}&data=${data}`
      if (escolha.id_clinica) {
        url += `&idClinica=${escolha.id_clinica}`
      }

      const resposta = await apiFetch(url)
      if (!resposta.ok) {
        setHorarios([])
        return
      }
      const dados = await resposta.json()
      setHorarios(Array.isArray(dados) ? dados : [])
    } catch {
      setHorarios([])
    }
  }

  // recarrega os horários quando a escolha ou a data mudam
  useEffect(() => {
    recarregarHorarios()
    setHorarioSel(null)
  }, [escolhaIndex, data])

  async function solicitarAgendamento() {
    if (!escolha) {
      toast.error("Escolha um profissional.")
      return
    }
    if (!horarioSel) {
      toast.error("Escolha um horário.")
      return
    }

    try {
      // monta o corpo: idClinica só quando for via clínica
      const corpo: {
        idProfissional: string
        data: string
        horaInicio: string
        horaFim: string
        idClinica?: string
      } = {
        idProfissional: escolha.id_profissional,
        data: data,
        horaInicio: horarioSel.hora_inicio,
        horaFim: horarioSel.hora_fim,
      }
      if (escolha.id_clinica) {
        corpo.idClinica = escolha.id_clinica
      }

      const resposta = await apiFetch(`${API_URL}/agendamento`, {
        method: "POST",
        body: JSON.stringify(corpo),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        if (resposta.status === 409) {
          toast.error("Horário indisponível, escolha outro.")
          recarregarHorarios()
        } else {
          toast.error(dados.message || "Não foi possível agendar.")
        }
        return
      }

      toast.success("Agendamento solicitado! Aguarde a confirmação do profissional.")
      setHorarioSel(null)
      recarregarHorarios()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Agendar</h2>
            <p className="mt-1 text-sm text-muted">Escolha o profissional, a data e um horário disponível.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Passo 1: Profissional */}
            <div>
              <label className="block text-sm font-bold text-ink">1. Profissional</label>
              <select
                value={escolhaIndex}
                onChange={(e) => setEscolhaIndex(e.target.value)}
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
              >
                <option value="">Selecione um profissional...</option>
                {profissionais.map((prof, index) => (
                  <option key={index} value={index}>
                    {prof.nome} - {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"}
                    {prof.origem === "CLINICA" ? ` (${prof.nome_clinica})` : " (Autônomo)"}
                  </option>
                ))}
              </select>
            </div>

            {/* Passo 2: Data */}
            <div className="mt-5">
              <label className="block text-sm font-bold text-ink">2. Data</label>
              <select
                value={data}
                onChange={(e) => setData(e.target.value)}
                disabled={!escolha}
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm disabled:opacity-50"
              >
                <option value="">Selecione uma data...</option>
                {proximasDatas.map((d) => (
                  <option key={d.valor} value={d.valor}>{d.label}</option>
                ))}
              </select>
            </div>

            {/* Passo 3: Horários */}
            {escolha && data && (
              <div className="mt-5">
                <label className="block text-sm font-bold text-ink">3. Horários disponíveis</label>

                {horarios.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-appbg p-4 text-sm text-muted">
                    O profissional não tem horários nesse dia.
                  </p>
                ) : (
                  <div className="mt-3 rounded-lg bg-appbg p-4">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                      {horarios.map((h) => {
                        const selecionado = horarioSel?.hora_inicio === h.hora_inicio
                        return (
                          <button
                            key={h.hora_inicio}
                            type="button"
                            disabled={!h.disponivel}
                            onClick={() => setHorarioSel({ hora_inicio: h.hora_inicio, hora_fim: h.hora_fim })}
                            className={`rounded-lg border px-3 py-2 text-sm ${
                              !h.disponivel
                                ? "cursor-not-allowed border-line bg-appbg text-muted"
                                : selecionado
                                  ? "border-azure bg-azure text-white"
                                  : "border-line bg-white text-ink hover:border-azure"
                            }`}
                          >
                            {h.hora_inicio}
                            {!h.disponivel && " (Ocupado)"}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {horarios.length > 0 && (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted">Agendamento ficará pendente até confirmação do profissional.</p>
                    <button
                      type="button"
                      onClick={solicitarAgendamento}
                      disabled={!horarioSel}
                      className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-50"
                    >
                      Solicitar agendamento
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Agendar
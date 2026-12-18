import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { Link, useParams, useNavigate } from "react-router"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { ChevronLeft, User, Lock } from "lucide-react"
import { toast } from "sonner"

type Atendimento = {
  id: string
  data: string
  hora_inicio: string
  hora_fim: string
}

type PacienteProntuario = {
  id: string
  nome: string
  telefone: string
  data_nascimento: string
  vinculado_desde: string
}

function NovaEvolucao() {
  const { idPaciente } = useParams()
  const navigate = useNavigate()

  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [paciente, setPaciente] = useState<PacienteProntuario | null>(null)
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([])
  const [idAgendamento, setIdAgendamento] = useState("")
  const [conteudo, setConteudo] = useState("")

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

  // dados do paciente (pro cabeçalho)
  useEffect(() => {
    async function carregarPaciente() {
      try {
        const resposta = await apiFetch(`${API_URL}/prontuarios/${idPaciente}`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setPaciente(dados.paciente)
      } catch {
        // falhou
      }
    }
    carregarPaciente()
  }, [idPaciente])

  // atendimentos realizados sem evolução (pro dropdown)
  useEffect(() => {
    async function carregarAtendimentos() {
      try {
        const resposta = await apiFetch(`${API_URL}/prontuarios/${idPaciente}/atendimentos`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setAtendimentos(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou
      }
    }
    carregarAtendimentos()
  }, [idPaciente])

  function formatarData(valor: string | null): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  async function salvar() {
    if (conteudo.trim() === "") {
      toast.error("Descreva a evolução.")
      return
    }

    try {
      // monta o corpo: idAgendamento só se escolheu um (senão é evolução avulsa)
      const corpo: { conteudo: string; idAgendamento?: string } = { conteudo: conteudo }
      if (idAgendamento) {
        corpo.idAgendamento = idAgendamento
      }

      const resposta = await apiFetch(`${API_URL}/prontuarios/${idPaciente}/evolucoes`, {
        method: "POST",
        body: JSON.stringify(corpo),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível salvar a evolução.")
        return
      }

      toast.success("Evolução salva!")
      navigate(`/profissional/prontuario/${idPaciente}`)   // volta pro detalhe do prontuário
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título + voltar */}
          <div>
            <h2 className="text-2xl font-bold text-ink">Nova Evolução</h2>
            <Link to={`/profissional/prontuario/${idPaciente}`} className="mt-1 flex items-center gap-1 text-sm text-azure hover:underline">
              <ChevronLeft className="h-4 w-4" />
              Voltar para o prontuário
            </Link>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Cabeçalho do paciente */}
            {paciente && (
              <div className="flex flex-col gap-4 rounded-lg bg-appbg p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-muted">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">{paciente.nome}</p>
                    <p className="text-xs text-muted">
                      {paciente.telefone} · Vinculado desde {formatarData(paciente.vinculado_desde)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Lock className="h-4 w-4" />
                  Prontuário sigiloso - acesso restrito
                </div>
              </div>
            )}

            {/* Atendimento vinculado */}
            <div className="mt-5">
              <label className="block text-sm font-medium text-ink">Atendimento vinculado</label>
              <select
                value={idAgendamento}
                onChange={(e) => setIdAgendamento(e.target.value)}
                className="mt-2 w-full max-w-sm rounded-lg border border-line bg-white px-3 py-2 text-sm"
              >
                <option value="">Evolução avulsa (sem atendimento)</option>
                {atendimentos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {formatarData(a.data)} - {a.hora_inicio}
                  </option>
                ))}
              </select>
            </div>

            {/* Texto da evolução */}
            <div className="mt-5">
              <label className="block text-sm font-medium text-ink">Evolução</label>
              <textarea
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                rows={10}
                placeholder="Descreva a evolução do paciente nesta sessão..."
                className="mt-2 w-full rounded-lg border border-line bg-appbg p-4 text-sm text-ink"
              />
              <p className="mt-1 text-xs text-muted">O registro fica no prontuário. Alterações posteriores ficam na trilha de auditoria.</p>
            </div>

            {/* Botões */}
            <div className="mt-5 flex justify-end gap-3">
              <Link to={`/profissional/prontuario/${idPaciente}`} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
                Cancelar
              </Link>
              <button type="button" onClick={salvar} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
                Salvar evolução
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default NovaEvolucao
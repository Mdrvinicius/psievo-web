import { useState, useEffect } from "react"
import { Link } from "react-router"
import { Users, Megaphone, UserPlus, CalendarPlus, FileText, Stethoscope, Inbox, ArrowRight } from "lucide-react"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import StatusTag from "@/components/StatusTag"
import { pegarUsuario, cargoExibido, apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"
import { formatarData } from "@/lib/format"

type Agendamento = {
  id: string
  data: string
  hora_inicio: string
  status: string
  nome_paciente: string
}

type Aviso = {
  id: string
  titulo: string
  conteudo: string
  criado_em: string
}

function Painel() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  const [consultasHoje, setConsultasHoje] = useState<number | null>(null)
  const [pacientesAtivos, setPacientesAtivos] = useState<number | null>(null)
  const [solicitacoesPendentes, setSolicitacoesPendentes] = useState<number | null>(null)
  const [agendaHoje, setAgendaHoje] = useState<Agendamento[]>([])
  const [avisos, setAvisos] = useState<Aviso[]>([])

  // nome/cargo do usuário logado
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

  // dados reais da home
  useEffect(() => {
    async function carregarDados() {
      try {
        const [rAgenda, rPacientes, rVinc, rVincCli, rPend, rSolic, rAvisos] = await Promise.all([
          apiFetch(`${API_URL}/agendamento/agenda`),
          apiFetch(`${API_URL}/profissionais/pacientes`),
          apiFetch(`${API_URL}/vinculos/solicitacoes`),
          apiFetch(`${API_URL}/vinculos/solicitacoes-clinica`),
          apiFetch(`${API_URL}/agendamento/pendentes`),
          apiFetch(`${API_URL}/agendamento/solicitacoes`),
          apiFetch(`${API_URL}/avisos`),
        ])

        const agenda = rAgenda.ok ? await rAgenda.json() : []
        const pacientes = rPacientes.ok ? await rPacientes.json() : []
        const vinc = rVinc.ok ? await rVinc.json() : []
        const vincCli = rVincCli.ok ? await rVincCli.json() : []
        const pend = rPend.ok ? await rPend.json() : []
        const solic = rSolic.ok ? await rSolic.json() : []
        const listaAvisos = rAvisos.ok ? await rAvisos.json() : []

        const listaAgenda: Agendamento[] = Array.isArray(agenda) ? agenda : []
        setAgendaHoje(listaAgenda)
        setConsultasHoje(listaAgenda.length)
        setPacientesAtivos(Array.isArray(pacientes) ? pacientes.length : 0)
        setSolicitacoesPendentes(
          (Array.isArray(vinc) ? vinc.length : 0) +
            (Array.isArray(vincCli) ? vincCli.length : 0) +
            (Array.isArray(pend) ? pend.length : 0) +
            (Array.isArray(solic) ? solic.length : 0),
        )
        setAvisos(Array.isArray(listaAvisos) ? listaAvisos : [])
      } catch {
        // falhou: mantém os placeholders
      }
    }
    carregarDados()
  }, [])

  const primeiroNome = (nome ?? "").split(" ")[0]

  const indicadores = [
    { icone: Stethoscope, titulo: "Consultas hoje", valor: consultasHoje, destino: "/profissional/agenda" },
    { icone: Users, titulo: "Pacientes ativos", valor: pacientesAtivos, destino: "/profissional/pacientes" },
    { icone: Inbox, titulo: "Solicitações pendentes", valor: solicitacoesPendentes, destino: "/profissional/solicitacoes" },
  ]

  const atalhos = [
    { icone: UserPlus, label: "Novo paciente", destino: "/profissional/pacientes" },
    { icone: CalendarPlus, label: "Adicionar horário", destino: "/profissional/disponibilidade" },
    { icone: FileText, label: "Nova evolução", destino: "/profissional/prontuario" },
    { icone: Megaphone, label: "Enviar aviso", destino: "/profissional/avisos" },
  ]

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Olá, {primeiroNome}!</h2>
            <p className="mt-1 text-sm text-muted">Aqui está um resumo da sua rotina hoje.</p>
          </div>

          {/* Indicadores */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {indicadores.map((item) => (
              <Link
                key={item.titulo}
                to={item.destino}
                className="rounded-xl border border-line bg-white p-5 transition hover:border-azure"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-appbg text-azure">
                    <item.icone className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted" />
                </div>

                <p className="mt-4 text-sm text-muted">{item.titulo}</p>
                <p className="mt-1 text-3xl font-bold text-ink">{item.valor ?? "—"}</p>
              </Link>
            ))}
          </div>

          {/* Agenda + Avisos/Atalhos */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Agenda de hoje</h3>
                  <Link to="/profissional/agenda" className="text-sm text-azure hover:underline">
                    Ver todos agendamentos
                  </Link>
                </div>

                {agendaHoje.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Nenhum atendimento para hoje.</p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {agendaHoje.map((ag) => (
                      <div
                        key={ag.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{ag.nome_paciente}</p>
                          <p className="text-xs text-muted">{ag.hora_inicio}</p>
                        </div>
                        <StatusTag status={ag.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Avisos recentes</h3>
                  <Link to="/profissional/avisos" className="text-sm text-azure hover:underline">Ver todos</Link>
                </div>

                {avisos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Nenhum aviso recente.</p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {avisos.slice(0, 3).map((aviso) => (
                      <div key={aviso.id} className="rounded-lg border border-line px-4 py-3">
                        <p className="truncate text-sm font-bold text-ink">{aviso.titulo}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">{aviso.conteudo}</p>
                        <p className="mt-1 text-xs text-muted">{formatarData(aviso.criado_em)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-line bg-white p-5">
                <h3 className="text-base font-bold text-ink">Atalhos rápidos</h3>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {atalhos.map((atalho) => (
                    <Link
                      key={atalho.label}
                      to={atalho.destino}
                      className="flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-3 text-xs font-medium text-ink hover:bg-appbg"
                    >
                      <atalho.icone className="h-4 w-4 text-azure" />
                      {atalho.label}
                    </Link>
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

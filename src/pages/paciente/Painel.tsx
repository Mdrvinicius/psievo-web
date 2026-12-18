import { useState, useEffect } from "react"
import { Link } from "react-router"
import { Plus } from "lucide-react"
import SidebarPaciente from "@/components/SidebarPaciente"
import TopbarPaciente from "@/components/TopbarPaciente"
import StatusTag from "@/components/StatusTag"
import { pegarUsuario, cargoExibido, apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"
import { formatarData } from "@/lib/format"

type Agendamento = {
  id: string
  data: string
  hora_inicio: string
  status: string
  nome_profissional: string
  nome_clinica: string | null
}

type Aviso = {
  id: string
  titulo: string
  conteudo: string
  criado_em: string
  nome_profissional: string
}

function PainelPaciente() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [proximos, setProximos] = useState<Agendamento[]>([])
  const [avisos, setAvisos] = useState<Aviso[]>([])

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

  useEffect(() => {
    async function carregarDados() {
      try {
        const [rProximos, rAvisos] = await Promise.all([
          apiFetch(`${API_URL}/agendamento/meus`),
          apiFetch(`${API_URL}/avisos/meus`),
        ])
        const listaProximos = rProximos.ok ? await rProximos.json() : []
        const listaAvisos = rAvisos.ok ? await rAvisos.json() : []
        setProximos(Array.isArray(listaProximos) ? listaProximos : [])
        setAvisos(Array.isArray(listaAvisos) ? listaAvisos : [])
      } catch {
        // mantém vazio
      }
    }
    carregarDados()
  }, [])

  const primeiroNome = (nome ?? "").split(" ")[0]

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Olá, {primeiroNome}!</h2>
              <p className="mt-1 text-sm text-muted">Acompanhe seus atendimentos e avisos.</p>
            </div>
            <Link
              to="/paciente/agendar"
              className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Novo agendamento
            </Link>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Próximos atendimentos */}
              <div className="rounded-lg border border-line p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Próximos atendimentos</h3>
                  <Link to="/paciente/agendamentos" className="text-sm text-azure hover:underline">
                    Ver todos
                  </Link>
                </div>

                {proximos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Nenhum atendimento ainda.</p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {proximos.slice(0, 4).map((ag) => (
                      <div
                        key={ag.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{ag.nome_profissional}</p>
                          <p className="text-xs text-muted">{formatarData(ag.data)} · {ag.hora_inicio}</p>
                        </div>
                        <StatusTag status={ag.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Avisos */}
              <div className="rounded-lg border border-line p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Avisos</h3>
                  <Link to="/paciente/avisos" className="text-sm text-azure hover:underline">
                    Ver todos
                  </Link>
                </div>

                {avisos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Nenhum aviso no momento.</p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {avisos.slice(0, 4).map((aviso) => (
                      <div key={aviso.id} className="rounded-lg border border-line px-4 py-3">
                        <p className="truncate text-sm font-bold text-ink">{aviso.titulo}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">{aviso.conteudo}</p>
                        <p className="mt-1 text-xs text-muted">{aviso.nome_profissional} · {formatarData(aviso.criado_em)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default PainelPaciente

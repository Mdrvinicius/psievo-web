import { useState, useEffect } from "react"
import { useNavigate } from "react-router"
import { ArrowLeft } from "lucide-react"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { pegarUsuario, cargoExibido, apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"
import { toast } from "sonner"

type Paciente = { id: string; nome: string; tipo: string }
type Slot = { hora_inicio: string; hora_fim: string; disponivel: boolean }

function NovoAgendamento() {
  const navigate = useNavigate()
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [idPaciente, setIdPaciente] = useState("")
  const [data, setData] = useState("")
  const [slots, setSlots] = useState<Slot[]>([])
  const [slotSel, setSlotSel] = useState<Slot | null>(null)
  const [carregandoSlots, setCarregandoSlots] = useState(false)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario) {
        setNome(usuario.nome)
        setCargo(cargoExibido(usuario))
      }
      try {
        const r = await apiFetch(`${API_URL}/profissionais/pacientes`)
        if (r.ok) {
          const lista = await r.json()
          setPacientes(Array.isArray(lista) ? lista : [])
        }
      } catch {
        // vazio
      }
    }
    carregar()
  }, [])

  // ao escolher a data, busca os horarios livres do profissional nesse dia
  useEffect(() => {
    if (!data) {
      setSlots([])
      setSlotSel(null)
      return
    }
    async function carregarSlots() {
      setCarregandoSlots(true)
      setSlotSel(null)
      try {
        const r = await apiFetch(`${API_URL}/agendamento/meus-horarios?data=${data}`)
        if (r.ok) {
          const lista = await r.json()
          setSlots(Array.isArray(lista) ? lista : [])
        } else {
          setSlots([])
        }
      } catch {
        setSlots([])
      } finally {
        setCarregandoSlots(false)
      }
    }
    carregarSlots()
  }, [data])

  async function confirmar() {
    if (!idPaciente) {
      toast.error("Escolha um paciente.")
      return
    }
    if (!data || !slotSel) {
      toast.error("Escolha a data e o horário.")
      return
    }
    setSalvando(true)
    try {
      const r = await apiFetch(`${API_URL}/agendamento/profissional`, {
        method: "POST",
        body: JSON.stringify({
          idPaciente,
          data,
          horaInicio: slotSel.hora_inicio,
          horaFim: slotSel.hora_fim,
        }),
      })
      if (!r.ok) {
        const d = await r.json()
        toast.error(d.message || "Não foi possível marcar o agendamento.")
        return
      }
      toast.success("Agendamento criado!")
      navigate("/profissional/agenda")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    } finally {
      setSalvando(false)
    }
  }

  const disponiveis = slots.filter((s) => s.disponivel)

  const labelCls = "text-sm text-muted"
  const inputCls =
    "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-azure"

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />
        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div>
            <button
              type="button"
              onClick={() => navigate("/profissional/agenda")}
              className="mb-2 flex items-center gap-1 text-sm text-azure hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para a agenda
            </button>
            <h2 className="text-2xl font-bold text-ink">Novo agendamento</h2>
            <p className="mt-1 text-sm text-muted">Marque uma consulta para um paciente seu.</p>
          </div>

          <div className="max-w-2xl rounded-xl border border-line bg-white p-6">
            <div className="flex flex-col gap-5">
              {/* Paciente */}
              <div>
                <label className={labelCls}>Paciente</label>
                <select
                  className={inputCls}
                  value={idPaciente}
                  onChange={(e) => setIdPaciente(e.target.value)}
                >
                  <option value="">Selecione um paciente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                      {p.tipo === "SEM_ACESSO" ? " (sem acesso)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Data */}
              <div>
                <label className={labelCls}>Data</label>
                <input
                  type="date"
                  className={inputCls}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                />
              </div>

              {/* Horários */}
              <div>
                <label className={labelCls}>Horário</label>
                {!data ? (
                  <p className="mt-2 text-sm text-muted">Escolha uma data para ver os horários.</p>
                ) : carregandoSlots ? (
                  <p className="mt-2 text-sm text-muted">Carregando horários...</p>
                ) : disponiveis.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">Nenhum horário livre nesse dia.</p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {disponiveis.map((s) => {
                      const sel = slotSel?.hora_inicio === s.hora_inicio
                      return (
                        <button
                          key={s.hora_inicio}
                          type="button"
                          onClick={() => setSlotSel({ hora_inicio: s.hora_inicio, hora_fim: s.hora_fim })}
                          className={`rounded-lg border px-3 py-2 text-sm ${
                            sel
                              ? "border-azure bg-azure text-white"
                              : "border-line text-ink hover:bg-appbg"
                          }`}
                        >
                          {s.hora_inicio}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={confirmar}
                  disabled={salvando}
                  className="rounded-lg bg-azure px-5 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-60"
                >
                  {salvando ? "Marcando..." : "Marcar agendamento"}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default NovoAgendamento

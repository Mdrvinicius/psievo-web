import { useState, useEffect } from "react"
import { format, startOfWeek, addDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { toast } from "sonner"

// um bloco de horário dentro de um dia
type Bloco = {
    hora_inicio: string
    hora_fim: string
    estado: "DISPONIVEL" | "FECHADO" | "AGENDADO"
    paciente?: string
    status_agendamento?: string
}

// um dia da grade
type DiaGrade = {
    data: string
    dia_semana: string
    blocos: Bloco[]
}

function Disponibilidade() {
    const [nome, setNome] = useState("")
    const [cargo, setCargo] = useState("")

    const [modalAberto, setModalAberto] = useState(false)
    const [diasSel, setDiasSel] = useState<string[]>([])
    const [horaInicio, setHoraInicio] = useState("08:00")
    const [horaFim, setHoraFim] = useState("18:00")
    const [duracao, setDuracao] = useState(50)
    const [intervalo, setIntervalo] = useState(10)
    const [repete, setRepete] = useState(true)
    const [temAlmoco, setTemAlmoco] = useState(false)
    const [almocoInicio, setAlmocoInicio] = useState("12:00")
    const [almocoFim, setAlmocoFim] = useState("14:00")

    const [slotEdit, setSlotEdit] = useState<{ data: string; bloco: Bloco } | null>(null)   // <-- NOVO

    // a segunda-feira da semana que está sendo exibida
    const [inicioSemana, setInicioSemana] = useState(() =>
        startOfWeek(new Date(), { weekStartsOn: 1 })
    )

    const [dias, setDias] = useState<DiaGrade[]>([])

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

    // grade da semana — recarrega sempre que a semana muda
    useEffect(() => {
        async function carregarGrade() {
            try {
                const inicioStr = format(inicioSemana, "yyyy-MM-dd")
                const resposta = await apiFetch(`http://localhost:3000/disponibilidade/grade?inicio=${inicioStr}`)
                if (!resposta.ok) return
                const dados = await resposta.json()
                setDias(Array.isArray(dados.dias) ? dados.dias : [])
            } catch {
                // falhou: deixa vazio
            }
        }
        carregarGrade()
    }, [inicioSemana])

    const fimSemana = addDays(inicioSemana, 6)

    // acha o bloco de um dia que começa numa certa hora
    function acharBloco(dia: DiaGrade, hora: string): Bloco | undefined {
        return dia.blocos.find((b) => b.hora_inicio === hora)
    }

    // as horas que aparecem como linhas (08:00 até 21:00)
    // coleta todos os horários de início que existem em qualquer dia, sem repetir, ordenados
const horas = Array.from(
  new Set(dias.flatMap((dia) => dia.blocos.map((b) => b.hora_inicio)))
).sort()

    function toggleDia(dia: string) {
        if (diasSel.includes(dia)) {
            setDiasSel(diasSel.filter((d) => d !== dia))   // tira se já estava
        } else {
            setDiasSel([...diasSel, dia])                  // adiciona se não estava
        }
    }

    const diasDaSemana = [
        { valor: "SEG", label: "Seg" },
        { valor: "TER", label: "Ter" },
        { valor: "QUA", label: "Qua" },
        { valor: "QUI", label: "Qui" },
        { valor: "SEX", label: "Sex" },
        { valor: "SAB", label: "Sab" },
        { valor: "DOM", label: "Dom" },
    ]

    async function salvarDisponibilidade() {
        // validação simples: precisa escolher ao menos um dia
        if (diasSel.length === 0) {
            toast.error("Selecione ao menos um dia.")
            return
        }

        // monta o corpo conforme o contrato
        const corpo: {
            dias: string[]
            horaInicio: string
            horaFim: string
            duracaoSessao: number
            intervalo: number
            repeteSemanalmente: boolean
            almocoInicio?: string
            almocoFim?: string
        } = {
            dias: diasSel,
            horaInicio: horaInicio,
            horaFim: horaFim,
            duracaoSessao: duracao,
            intervalo: intervalo,
            repeteSemanalmente: repete,
        }

        // só inclui o almoço se a opção estiver marcada
        if (temAlmoco) {
            corpo.almocoInicio = almocoInicio
            corpo.almocoFim = almocoFim
        }

        try {
            const resposta = await apiFetch("http://localhost:3000/disponibilidade", {
                method: "POST",
                body: JSON.stringify(corpo),
            })

            if (!resposta.ok) {
                const dados = await resposta.json()
                toast.error(dados.mensagem || dados.message || "Não foi possível salvar.")
                return
            }

            toast.success("Disponibilidade salva!")
            setModalAberto(false)
            setInicioSemana(startOfWeek(inicioSemana, { weekStartsOn: 1 }))  // força recarregar a grade
        } catch {
            toast.error("Não foi possível conectar ao servidor.")
        }
    }

    async function editarSlot(acao: "FECHAR" | "LIBERAR") {
        if (!slotEdit) return

        try {
            const resposta = await apiFetch("http://localhost:3000/disponibilidade/slot", {
                method: "PATCH",
                body: JSON.stringify({
                    data: slotEdit.data,
                    horaInicio: slotEdit.bloco.hora_inicio,
                    horaFim: slotEdit.bloco.hora_fim,
                    acao: acao,
                }),
            })

            if (!resposta.ok) {
                const dados = await resposta.json()
                toast.error(dados.message || "Não foi possível alterar o horário.")
                return
            }

            toast.success(acao === "FECHAR" ? "Horário fechado." : "Horário liberado.")
            setSlotEdit(null)
            setInicioSemana((atual) => addDays(atual, 0))   // força recarregar a grade
        } catch {
            toast.error("Não foi possível conectar ao servidor.")
        }
    }

    return (
        <div className="flex min-h-svh bg-appbg">
            <SidebarProfissional />

            <div className="flex flex-1 flex-col">
                <TopbarProfissional nome={nome} cargo={cargo} />

                <main className="flex flex-1 flex-col gap-6 p-6">
                    <div>
                        <h2 className="text-2xl font-bold text-ink">Disponibilidade</h2>
                        <p className="mt-1 text-sm text-muted">Adicione, edite e confirme disponibilidades na agenda!</p>
                    </div>

                    <div className="rounded-xl border border-line bg-white p-5">
                        {/* Cabeçalho: navegação de semana + botão */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setInicioSemana(addDays(inicioSemana, -7))}
                                    className="rounded-lg border border-line p-2 text-ink hover:bg-appbg">
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <span className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink">
                                    {format(inicioSemana, "dd/MM/yyyy")} – {format(fimSemana, "dd/MM/yyyy")}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setInicioSemana(addDays(inicioSemana, 7))} className="rounded-lg border border-line p-2 text-ink hover:bg-appbg">
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModalAberto(true)}   // <-- NOVO
                                className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                            >
                                <Plus className="h-4 w-4" />
                                Adicionar horário
                            </button>
                        </div>

                        <div className="mt-5 overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr>
                                        <th className="border border-line p-2"></th>
                                        {dias.map((dia) => (
                                            <th key={dia.data} className="border border-line p-2 text-center font-medium text-ink">
                                                {format(new Date(dia.data + "T00:00:00"), "EEEE", { locale: ptBR })}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {horas.map((hora) => (
                                        <tr key={hora}>
                                            <td className="border border-line p-2 text-center text-xs text-muted">{hora}</td>

                                            {dias.map((dia) => {
                                                const bloco = acharBloco(dia, hora)

                                                // célula vazia (sem bloco nessa hora/dia)
                                                if (!bloco) {
                                                    return <td key={dia.data + hora} className="border border-line p-1"></td>
                                                }

                                                // escolhe a cor e o texto conforme o estado
                                                let classe = ""
                                                let texto = ""

                                                if (bloco.estado === "DISPONIVEL") {
                                                    classe = "bg-white text-ink border-azure"
                                                    texto = "Disponível"
                                                } else if (bloco.estado === "FECHADO") {
                                                    classe = "bg-muted/20 text-muted"
                                                    texto = "Fechado"
                                                } else if (bloco.estado === "AGENDADO") {
                                                    classe = "bg-sky/20 text-ink"
                                                    const primeiroNome = (bloco.paciente ?? "").split(" ")[0]
                                                    const statusCurto = bloco.status_agendamento === "CONFIRMADO" ? "Confirmado" : "Pendente"
                                                    texto = `${primeiroNome}, ${statusCurto}`
                                                }

                                                return (
                                                    <td key={dia.data + hora} className="border border-line p-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSlotEdit({ data: dia.data, bloco: bloco })}
                                                            className={`w-full rounded px-2 py-1.5 text-xs ${classe}`}
                                                        >
                                                            {texto}
                                                        </button>
                                                    </td>
                                                )
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
            {/* Modal Adicionar horários */}
            {modalAberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-lg">
                        <h3 className="text-lg font-bold text-ink">Adicionar horários</h3>

                        {/* Botões de dias */}
                        <div className="mt-5 flex flex-wrap gap-2">
                            {diasDaSemana.map((dia) => (
                                <button
                                    key={dia.valor}
                                    type="button"
                                    onClick={() => toggleDia(dia.valor)}
                                    className={`rounded-lg border px-5 py-2 text-sm font-medium ${diasSel.includes(dia.valor)
                                            ? "border-azure bg-azure text-white"
                                            : "border-line text-ink hover:bg-appbg"
                                        }`}
                                >
                                    {dia.label}
                                </button>
                            ))}
                        </div>

                        {/* Início e fim do expediente */}
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-ink">Início do expediente</label>
                                <input
                                    type="time"
                                    value={horaInicio}
                                    onChange={(e) => setHoraInicio(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-ink">Fim do expediente</label>
                                <input
                                    type="time"
                                    value={horaFim}
                                    onChange={(e) => setHoraFim(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        {/* Duração e intervalo */}
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-ink">Duração de cada atendimento</label>
                                <select
                                    value={duracao}
                                    onChange={(e) => setDuracao(Number(e.target.value))}
                                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                                >
                                    <option value={30}>30 minutos</option>
                                    <option value={50}>50 minutos</option>
                                    <option value={60}>60 minutos</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-ink">Intervalo entre eles</label>
                                <select
                                    value={intervalo}
                                    onChange={(e) => setIntervalo(Number(e.target.value))}
                                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                                >
                                    <option value={0}>Sem intervalo</option>
                                    <option value={10}>10 minutos</option>
                                    <option value={15}>15 minutos</option>
                                </select>
                            </div>
                        </div>

                        {/* Repetir + Almoço */}
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="flex items-center gap-2 text-sm text-ink">
                                <input type="checkbox" checked={repete} onChange={(e) => setRepete(e.target.checked)} className="accent-azure" />
                                Repetir semanalmente
                            </label>

                            <div>
                                <label className="flex items-center gap-2 text-sm text-ink">
                                    <input type="checkbox" checked={temAlmoco} onChange={(e) => setTemAlmoco(e.target.checked)} className="accent-azure" />
                                    Pausa para almoço
                                </label>

                                {temAlmoco && (
                                    <div className="mt-2 grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs text-muted">De:</label>
                                            <input type="time" value={almocoInicio} onChange={(e) => setAlmocoInicio(e.target.value)} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-muted">Até:</label>
                                            <input type="time" value={almocoFim} onChange={(e) => setAlmocoFim(e.target.value)} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Botões */}
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setModalAberto(false)}
                                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={salvarDisponibilidade}
                                className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                            >
                                Adicionar horários
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Editar horário */}
            {slotEdit && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                        <h3 className="text-lg font-bold text-ink">Editar horário</h3>
                        <p className="mt-1 text-sm text-muted">
                            {format(new Date(slotEdit.data + "T00:00:00"), "EEEE, dd/MM/yyyy", { locale: ptBR })} – {slotEdit.bloco.hora_inicio}
                        </p>

                        {/* Situação atual */}
                        <div className="mt-5">
                            <p className="text-xs text-muted">Situação atual</p>
                            <div className="mt-2 rounded-lg border border-line bg-appbg p-4">
                                {slotEdit.bloco.estado === "AGENDADO" ? (
                                    <div>
                                        <p className="text-sm font-bold text-ink">Agendado</p>
                                        <p className="text-xs text-muted">{slotEdit.bloco.paciente}</p>
                                    </div>
                                ) : slotEdit.bloco.estado === "FECHADO" ? (
                                    <p className="text-sm font-bold text-ink">Fechado</p>
                                ) : (
                                    <p className="text-sm font-bold text-ink">Disponível</p>
                                )}
                            </div>
                        </div>

                        {/* Aviso se tiver agendamento */}
                        {slotEdit.bloco.estado === "AGENDADO" && (
                            <div className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-ink">
                                Ao alterar este horário, o agendamento com {slotEdit.bloco.paciente} será cancelado e o paciente será notificado.
                            </div>
                        )}

                        {/* Botões conforme o estado */}
                        <div className="mt-6 flex items-center justify-between">
                            <div className="flex gap-3">
                                {slotEdit.bloco.estado !== "DISPONIVEL" && (
                                    <button
                                        type="button"
                                        onClick={() => editarSlot("LIBERAR")}
                                        className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                                    >
                                        Tornar disponível
                                    </button>
                                )}
                                {slotEdit.bloco.estado !== "FECHADO" && (
                                    <button
                                        type="button"
                                        onClick={() => editarSlot("FECHAR")}
                                        className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                                    >
                                        Fechar horário
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setSlotEdit(null)}
                                className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Disponibilidade
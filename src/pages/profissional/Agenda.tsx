import { API_URL } from "../../lib/api"
import { Link } from "react-router"
import { useState, useEffect } from "react";
import { format, addDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarProfissional from "@/components/SidebarProfissional";
import TopbarProfissional from "@/components/TopbarProfissional";
import StatusTag from "@/components/StatusTag";
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth";
import { Plus, ChevronLeft, ChevronRight, User, X } from "lucide-react";
import { toast } from "sonner"; // <-- NOVO (se faltar)

type Agendamento = {
  id: string;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  status: string;
  nome_paciente: string;
  nome_clinica: string | null;
  origem: string;
};

function Agenda() {
  const [nome, setNome] = useState("");
  const [cargo, setCargo] = useState("");
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [diaFiltro, setDiaFiltro] = useState(""); // <-- NOVO: "" = hoje pra frente; data = só aquele dia
  const [detalhe, setDetalhe] = useState<Agendamento | null>(null); // <-- NOVO: a consulta aberta no modal
  const [modalReagendar, setModalReagendar] = useState(false)   // <-- NOVO
  const [dataReag, setDataReag] = useState("")                  // <-- NOVO: nova data
  const [horariosReag, setHorariosReag] = useState<{ hora_inicio: string; hora_fim: string; disponivel: boolean }[]>([])   // <-- NOVO
  const [horarioReagSel, setHorarioReagSel] = useState<{ hora_inicio: string; hora_fim: string } | null>(null)   // <-- NOVO

  // usuário (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario();
      if (usuario) {
        setNome(usuario.nome);
        setCargo(cargoExibido(usuario));
      }
    }
    carregarUsuario();
  }, []);

  // agenda (hoje pra frente)
  useEffect(() => {
    async function carregarAgenda() {
      try {
        const resposta = await apiFetch(
          `${API_URL}/agendamento/agenda`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setAgendamentos(Array.isArray(dados) ? dados : []);
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarAgenda();
  }, []);

  async function carregarAgenda() {
    try {
      // com filtro → só aquele dia; sem filtro → hoje pra frente
      const url = diaFiltro
        ? `${API_URL}/agendamento/agenda?data=${diaFiltro}`
        : `${API_URL}/agendamento/agenda`;

      const resposta = await apiFetch(url);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setAgendamentos(Array.isArray(dados) ? dados : []);
    } catch {
      // falhou: deixa vazio
    }
  }

  useEffect(() => {
    carregarAgenda();
  }, [diaFiltro]);

  async function marcarRealizada() {
    if (!detalhe) return;

    try {
      const resposta = await apiFetch(
        `${API_URL}/agendamento/${detalhe.id}/realizar`,
        {
          method: "PATCH",
        },
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível marcar como realizada.");
        return;
      }

      toast.success("Consulta marcada como realizada!");
      setDetalhe(null); // fecha o modal
      carregarAgenda(); // recarrega a lista (o status vira REALIZADO)
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  async function marcarFalta() {
  if (!detalhe) return
  try {
    const resposta = await apiFetch(`${API_URL}/agendamento/${detalhe.id}/faltar`, {
      method: "PATCH",
    })
    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível registrar a falta.")
      return
    }
    toast.success("Falta registrada.")
    setDetalhe(null)
    carregarAgenda()
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function cancelarAtendimento() {
  if (!detalhe) return
  try {
    const resposta = await apiFetch(`${API_URL}/agendamento/${detalhe.id}/cancelar`, {
      method: "PATCH",
    })
    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível cancelar.")
      return
    }
    toast.success("Atendimento cancelado.")
    setDetalhe(null)
    carregarAgenda()
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function carregarHorariosReag() {
  if (!detalhe || !dataReag) {
    setHorariosReag([])
    return
  }
  try {
    const url = `${API_URL}/agendamento/meus-horarios?data=${dataReag}&ignorar=${detalhe.id}`
    const resposta = await apiFetch(url)
    if (!resposta.ok) {
      setHorariosReag([])
      return
    }
    const dados = await resposta.json()
    setHorariosReag(Array.isArray(dados) ? dados : [])
  } catch {
    setHorariosReag([])
  }
}

useEffect(() => {
  carregarHorariosReag()
  setHorarioReagSel(null)
}, [dataReag])

const proximasDatas = Array.from({ length: 14 }, (_, i) => {
  const d = addDays(new Date(), i)
  return { valor: format(d, "yyyy-MM-dd"), label: format(d, "EEEE - dd/MM/yyyy", { locale: ptBR }) }
})

async function confirmarReagendamento() {
  if (!detalhe || !horarioReagSel) return

  try {
    const resposta = await apiFetch(`${API_URL}/agendamento/${detalhe.id}/reagendar`, {
      method: "PATCH",
      body: JSON.stringify({
        data: dataReag,
        horaInicio: horarioReagSel.hora_inicio,
        horaFim: horarioReagSel.hora_fim,
      }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível reagendar.")
      return
    }

    toast.success("Consulta reagendada!")
    setModalReagendar(false)
    setDetalhe(null)        // fecha também o modal de detalhes
    carregarAgenda()        // recarrega a agenda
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Agenda</h2>
              <p className="mt-1 text-sm text-muted">Lista de consultas.</p>
            </div>
            <Link
              to="/profissional/novo-agendamento"
              className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Novo agendamento
            </Link>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Navegação de dia */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDiaFiltro((atual) =>
                      format(
                        addDays(atual ? parseISO(atual) : new Date(), -1),
                        "yyyy-MM-dd",
                      ),
                    )
                  }
                  className="rounded-lg border border-line p-2 text-ink hover:bg-appbg"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <span className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink">
                  {diaFiltro
                    ? format(parseISO(diaFiltro), "dd/MM/yyyy")
                    : "Todos"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setDiaFiltro((atual) =>
                      format(
                        addDays(atual ? parseISO(atual) : new Date(), 1),
                        "yyyy-MM-dd",
                      ),
                    )
                  }
                  className="rounded-lg border border-line p-2 text-ink hover:bg-appbg"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDiaFiltro("")}
                  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-appbg"
                >
                  Todos
                </button>

                <button
                  type="button"
                  onClick={() => setDiaFiltro(format(new Date(), "yyyy-MM-dd"))} // <-- MUDOU: hoje como data específica
                  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-appbg"
                >
                  Hoje
                </button>
              </div>

              {/* Novo agendamento */}
              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
              >
                <Plus className="h-4 w-4" />
                Novo agendamento
              </button>
            </div>

            {/* Tabela */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Hora</th>
                    <th className="px-5 py-3 font-medium">Paciente</th>
                    <th className="px-5 py-3 font-medium">Clínica</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {agendamentos.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-6 text-center text-muted"
                      >
                        Nenhuma consulta encontrada.
                      </td>
                    </tr>
                  ) : (
                    agendamentos.map((ag) => (
                      <tr
                        key={ag.id}
                        className="border-b border-line last:border-0"
                      >
                        <td className="px-5 py-3 text-ink">
                          {format(
                            new Date(ag.data + "T00:00:00"),
                            "dd/MM/yyyy",
                            { locale: ptBR },
                          )}{" "}
                          · {ag.hora_inicio}
                        </td>
                        <td className="px-5 py-3 font-medium text-ink">
                          {ag.nome_paciente}
                        </td>
                        <td className="px-5 py-3 text-ink">{ag.origem}</td>
                        <td className="px-5 py-3">
                          <StatusTag status={ag.status} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setDetalhe(ag)}
                            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Ver detalhes
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
      {/* Modal Detalhes do atendimento */}
      {detalhe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl rounded-xl bg-white shadow-lg">
            {/* Cabeçalho */}
            <div className="flex items-center justify-between border-b border-line p-5">
              <h3 className="text-lg font-bold text-ink">
                Detalhes do atendimento
              </h3>
              <button
                type="button"
                onClick={() => setDetalhe(null)}
                className="rounded-lg p-1 text-muted hover:bg-appbg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Corpo */}
            <div className="p-5">
              {/* Paciente */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-appbg text-muted">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-bold text-ink">
                    {detalhe.nome_paciente}
                  </p>
                  <p className="text-xs text-muted">Consulta</p>
                </div>
              </div>

              {/* Dados em grade */}
              <div className="mt-5 grid grid-cols-2 gap-5">
                <div>
                  <p className="text-xs text-muted">Data</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {format(
                      new Date(detalhe.data + "T00:00:00"),
                      "dd/MM/yyyy",
                      { locale: ptBR },
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Horário</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {detalhe.hora_inicio}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Status</p>
                  <div className="mt-1">
                    <StatusTag status={detalhe.status} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted">Vínculo</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {detalhe.origem}
                  </p>
                </div>
              </div>
            </div>

            {/* Rodapé: botões */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5">
              <button
                type="button"
                className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
              >
                Abrir Prontuário
              </button>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={marcarRealizada}
                  className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                >
                  Consulta Realizada
                </button>
                <button
                  type="button"
                  onClick={marcarFalta}
                  className="rounded-lg border border-warning px-4 py-2 text-sm font-medium text-warning hover:bg-warning-soft"
                >
                  Faltou
                </button>
                <button
                  type="button"
                  onClick={() => {
                  setDataReag("")
                  setHorarioReagSel(null)
                  setHorariosReag([])
                  setModalReagendar(true)
                }}
                  className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                >
                  Reagendar
                </button>
                <button
                  type="button"
                  onClick={cancelarAtendimento}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Cancelar Atendimento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Reagendar */}
{modalReagendar && detalhe && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
      <div className="flex items-center justify-between border-b border-line p-5">
        <h3 className="text-lg font-bold text-ink">Reagendar consulta</h3>
        <button type="button" onClick={() => setModalReagendar(false)} className="rounded-lg p-1 text-muted hover:bg-appbg">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-5">
        <p className="text-sm text-muted">
          Reagendando a consulta de {detalhe.nome_paciente}.
        </p>

        {/* Nova data */}
        <div className="mt-4">
          <label className="block text-sm font-bold text-ink">Nova data</label>
          <select
            value={dataReag}
            onChange={(e) => setDataReag(e.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="">Selecione uma data...</option>
            {proximasDatas.map((d) => (
              <option key={d.valor} value={d.valor}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Horários */}
        {dataReag && (
          <div className="mt-4">
            <label className="block text-sm font-bold text-ink">Novo horário</label>
            {horariosReag.length === 0 ? (
              <p className="mt-2 rounded-lg bg-appbg p-4 text-sm text-muted">Nenhum horário nesse dia.</p>
            ) : (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {horariosReag.map((h) => {
                  const sel = horarioReagSel?.hora_inicio === h.hora_inicio
                  return (
                    <button
                      key={h.hora_inicio}
                      type="button"
                      disabled={!h.disponivel}
                      onClick={() => setHorarioReagSel({ hora_inicio: h.hora_inicio, hora_fim: h.hora_fim })}
                      className={`rounded-lg border px-2 py-1.5 text-sm ${
                        !h.disponivel
                          ? "cursor-not-allowed border-line bg-appbg text-muted"
                          : sel
                            ? "border-azure bg-azure text-white"
                            : "border-line bg-white text-ink hover:border-azure"
                      }`}
                    >
                      {h.hora_inicio}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-line p-5">
        <button type="button" onClick={() => setModalReagendar(false)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
          Cancelar
        </button>
        <button
          type="button"
          onClick={confirmarReagendamento}   // <-- NOVO
          disabled={!horarioReagSel}
          className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-50"
        >
          Confirmar reagendamento
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default Agenda;

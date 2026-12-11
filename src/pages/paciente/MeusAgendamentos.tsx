import { useState, useEffect } from "react";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarPaciente from "@/components/SidebarPaciente";
import TopbarPaciente from "@/components/TopbarPaciente";
import StatusTag from "@/components/StatusTag";
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth";
import { X, User } from "lucide-react";
import { toast } from "sonner";

type Agendamento = {
  id: string;
  id_profissional: string;
  id_clinica: string | null;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  status: string;
  nome_profissional: string;
  profissao: string;
  nome_clinica: string | null;
  origem: string;
};

function MeusAgendamentos() {
  const [nome, setNome] = useState("");
  const [cargo, setCargo] = useState("");
  const [aba, setAba] = useState<"proximos" | "historico">("proximos");
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [detalhe, setDetalhe] = useState<Agendamento | null>(null);
  const [confirmarCancel, setConfirmarCancel] = useState(false);
  const [modalReag, setModalReag] = useState(false);
  const [dataReag, setDataReag] = useState("");
  const [horariosReag, setHorariosReag] = useState<
    { hora_inicio: string; hora_fim: string; disponivel: boolean }[]
  >([]);
  const [horarioReagSel, setHorarioReagSel] = useState<{
    hora_inicio: string;
    hora_fim: string;
  } | null>(null);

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

  // lista — recarrega quando a aba muda
  async function carregarAgendamentos() {
    try {
      const url =
        aba === "historico"
          ? "http://localhost:3000/agendamento/meus?aba=HISTORICO"
          : "http://localhost:3000/agendamento/meus";

      const resposta = await apiFetch(url);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setAgendamentos(Array.isArray(dados) ? dados : []);
    } catch {
      // falhou: deixa vazio
    }
  }
  useEffect(() => {
    carregarAgendamentos();
  }, [aba]);

  function formatarData(valor: string | null): string {
    if (!valor) return "—";
    const somenteData = valor.split(" ")[0].split("T")[0];
    const d = new Date(somenteData + "T00:00:00");
    if (isNaN(d.getTime())) return "—";
    return format(d, "dd/MM/yyyy", { locale: ptBR });
  }

  async function solicitarCancelamento() {
    if (!detalhe) return;
    try {
      const resposta = await apiFetch(
        `http://localhost:3000/agendamento/${detalhe.id}/solicitar-cancelamento`,
        {
          method: "POST",
        },
      );
      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(
          dados.message || "Não foi possível solicitar o cancelamento.",
        );
        return;
      }
      toast.success(
        "Solicitação de cancelamento enviada. Aguarde o profissional.",
      );
      setConfirmarCancel(false);
      setDetalhe(null);
      carregarAgendamentos();
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  const proximasDatas = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i);
    return {
      valor: format(d, "yyyy-MM-dd"),
      label: format(d, "EEEE - dd/MM/yyyy", { locale: ptBR }),
    };
  });

  async function carregarHorariosReag() {
    if (!detalhe || !dataReag) {
      setHorariosReag([]);
      return;
    }
    try {
      // mesmo esquema do agendar: idClinica só se a consulta for de clínica
      let url = `http://localhost:3000/agendamento/horarios?idProfissional=${detalhe.id_profissional}&data=${dataReag}`;
      if (detalhe.id_clinica) {
        url += `&idClinica=${detalhe.id_clinica}`;
      }

      const resposta = await apiFetch(url);
      if (!resposta.ok) {
        setHorariosReag([]);
        return;
      }
      const dados = await resposta.json();
      setHorariosReag(Array.isArray(dados) ? dados : []);
    } catch {
      setHorariosReag([]);
    }
  }

  useEffect(() => {
    carregarHorariosReag();
    setHorarioReagSel(null);
  }, [dataReag]);

  async function solicitarReagendamento() {
    if (!detalhe || !horarioReagSel) return;
    try {
      const resposta = await apiFetch(
        `http://localhost:3000/agendamento/${detalhe.id}/solicitar-reagendamento`,
        {
          method: "POST",
          body: JSON.stringify({
            data: dataReag,
            horaInicio: horarioReagSel.hora_inicio,
            horaFim: horarioReagSel.hora_fim,
          }),
        },
      );
      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(
          dados.message || "Não foi possível solicitar o reagendamento.",
        );
        return;
      }
      toast.success(
        "Solicitação de reagendamento enviada. Aguarde o profissional.",
      );
      setModalReag(false);
      setDetalhe(null);
      carregarAgendamentos();
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Meus agendamentos</h2>
            <p className="mt-1 text-sm text-muted">
              Histórico e próximos atendimentos.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Abas */}
            <div className="flex gap-2 border-b border-line">
              <button
                type="button"
                onClick={() => setAba("proximos")}
                className={`px-4 py-2 text-sm font-medium ${aba === "proximos" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
              >
                Próximos ({aba === "proximos" ? agendamentos.length : "..."})
              </button>
              <button
                type="button"
                onClick={() => setAba("historico")}
                className={`px-4 py-2 text-sm font-medium ${aba === "historico" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
              >
                Histórico
              </button>
            </div>

            {/* Lista */}
            <div className="mt-5 flex flex-col gap-3">
              {agendamentos.length === 0 ? (
                <p className="text-sm text-muted">Nenhum agendamento.</p>
              ) : (
                agendamentos.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-ink">
                        {formatarData(ag.data)} – {ag.hora_inicio}
                      </p>
                      <p className="text-xs text-muted">
                        {ag.nome_profissional}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusTag status={ag.status} />
                      <button
                        type="button"
                        onClick={() => setDetalhe(ag)}
                        className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                      >
                        Detalhes
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
        {/* Modal Detalhes do atendimento */}
        {detalhe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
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
                {/* Profissional */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-appbg text-muted">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-ink">
                      {detalhe.nome_profissional}
                    </p>
                    <p className="text-xs text-muted">
                      {detalhe.profissao === "PSICOLOGO"
                        ? "Psicólogo"
                        : "Psiquiatra"}{" "}
                      | Consulta
                    </p>
                  </div>
                </div>

                {/* Dados em grade */}
                <div className="mt-5 grid grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs text-muted">Data</p>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {formatarData(detalhe.data)}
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
                    <p className="text-xs text-muted">Clínica</p>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {detalhe.origem}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rodapé: ações (ligamos no próximo passo) */}
              <div className="flex justify-end gap-3 border-t border-line p-5">
                <button
                  type="button"
                  onClick={() => {
                    setDataReag("");
                    setHorarioReagSel(null);
                    setHorariosReag([]);
                    setModalReag(true);
                  }}
                  className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                >
                  Solicitar reagendamento
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmarCancel(true)}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Solicitar cancelamento
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Modal confirmar cancelamento */}
        {confirmarCancel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-ink">
                Solicitar cancelamento
              </h3>
              <p className="mt-2 text-sm text-muted">
                Deseja solicitar o cancelamento desta consulta? O profissional
                precisa aceitar a solicitação.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmarCancel(false)}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={solicitarCancelamento}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Solicitar cancelamento
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Modal Solicitar reagendamento */}
        {modalReag && detalhe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">
                  Solicitar reagendamento de consulta
                </h3>
                <button
                  type="button"
                  onClick={() => setModalReag(false)}
                  className="rounded-lg p-1 text-muted hover:bg-appbg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5">
                <p className="text-sm text-muted">
                  Reagendamento de consulta com {detalhe.nome_profissional}.
                </p>

                {/* Nova data */}
                <div className="mt-4">
                  <label className="block text-sm font-bold text-ink">
                    Nova Data
                  </label>
                  <select
                    value={dataReag}
                    onChange={(e) => setDataReag(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Selecione uma data...</option>
                    {proximasDatas.map((d) => (
                      <option key={d.valor} value={d.valor}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Horários */}
                {dataReag && (
                  <div className="mt-4">
                    <label className="block text-sm font-bold text-ink">
                      Novo horário
                    </label>
                    {horariosReag.length === 0 ? (
                      <p className="mt-2 rounded-lg bg-appbg p-4 text-sm text-muted">
                        Nenhum horário nesse dia.
                      </p>
                    ) : (
                      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {horariosReag.map((h) => {
                          const sel =
                            horarioReagSel?.hora_inicio === h.hora_inicio;
                          return (
                            <button
                              key={h.hora_inicio}
                              type="button"
                              disabled={!h.disponivel}
                              onClick={() =>
                                setHorarioReagSel({
                                  hora_inicio: h.hora_inicio,
                                  hora_fim: h.hora_fim,
                                })
                              }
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
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-line p-5">
                <button
                  type="button"
                  onClick={() => setModalReag(false)}
                  className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={solicitarReagendamento}
                  disabled={!horarioReagSel}
                  className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-50"
                >
                  Solicitar Reagendamento
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MeusAgendamentos;

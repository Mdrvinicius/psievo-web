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
          "http://localhost:3000/agendamento/agenda",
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
        ? `http://localhost:3000/agendamento/agenda?data=${diaFiltro}`
        : "http://localhost:3000/agendamento/agenda";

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
        `http://localhost:3000/agendamento/${detalhe.id}/realizar`,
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

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Agenda</h2>
            <p className="mt-1 text-sm text-muted">Lista de consultas.</p>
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
                  className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                >
                  Reagendar
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Cancelar Atendimento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Agenda;

import { useState, useEffect } from "react";
import { Link } from "react-router"
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarClinica from "@/components/SidebarClinica";
import TopbarClinica from "@/components/TopbarClinica";
import { apiFetch, pegarUsuario } from "@/lib/auth";
import { Search, X } from "lucide-react";
import { toast } from "sonner";

type Paciente = {
  id: string;
  nome: string;
  codigo: string;
  status: string;
  ultima_consulta: string | null;
  pagamento_pendente: string | null
};

type SolicitacaoPaciente = {
  // <-- NOVO
  id: string;
  data_solicitacao: string;
  nome_paciente: string;
  codigo_paciente: string;
};

function Pacientes() {
  const [nomeClinica, setNomeClinica] = useState("");
  const [aba, setAba] = useState<"ativos" | "desvinculados">("ativos");
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [termo, setTermo] = useState("");
  
  const [modalAberto, setModalAberto] = useState(false);
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoPaciente[]>([]);

  // nome da clínica (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario();
      if (usuario && usuario.nomeClinica) {
        setNomeClinica(usuario.nomeClinica);
      }
    }
    carregarUsuario();
  }, []);

  // lista de pacientes — recarrega quando a aba muda
  useEffect(() => {
    async function carregarPacientes() {
      try {
        // aba "desvinculados" manda ?status=ENCERRADO; "ativos" não manda nada
        const url =
          aba === "desvinculados"
            ? "http://localhost:3000/clinica/pacientes?status=ENCERRADO"
            : "http://localhost:3000/clinica/pacientes";

        const resposta = await apiFetch(url);
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setPacientes(Array.isArray(dados) ? dados : []);
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarPacientes();
  }, [aba]);

  async function carregarPacientes() {
    try {
      let url = "http://localhost:3000/clinica/pacientes";

      if (termo.trim() !== "") {
        // busca por texto: ignora o filtro de aba, procura em todos os status
        url += `?busca=${termo.trim()}`;
      } else if (aba === "desvinculados") {
        url += "?status=ENCERRADO";
      }

      const resposta = await apiFetch(url);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setPacientes(Array.isArray(dados) ? dados : []);
    } catch {
      // falhou: deixa vazio
    }
  }

  useEffect(() => {
    carregarPacientes();
  }, [aba]);

  function buscar() {
    carregarPacientes();
  }

  async function carregarSolicitacoes() {
    try {
      const resposta = await apiFetch(
        "http://localhost:3000/clinica/solicitacoes",
      );
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setSolicitacoes(Array.isArray(dados) ? dados : []);
    } catch {
      // falhou: deixa vazio
    }
  }

  useEffect(() => {
    carregarSolicitacoes();
  }, []);

  async function responderSolicitacao(id: string, acao: "ACEITAR" | "RECUSAR") {
    try {
      const resposta = await apiFetch(
        `http://localhost:3000/clinica/solicitacoes/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ acao: acao }),
        },
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível responder.");
        return;
      }

      toast.success(
        acao === "ACEITAR" ? "Paciente aceito!" : "Solicitação recusada.",
      );
      carregarSolicitacoes(); // atualiza a lista do modal + o contador
      carregarPacientes(); // atualiza a tabela (o aceito vira paciente ativo)
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  function formatarDinheiro(valor: string | null): string {
  if (!valor) return "—"
  const n = Number(valor)
  if (isNaN(n)) return "—"
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Pacientes</h2>
            <p className="mt-1 text-sm text-muted">
              Pacientes vinculados à clínica.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Topo: busca + botão solicitações (ligamos depois) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Busca + botão Buscar */}
              <div className="flex flex-1 gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    placeholder="Nome ou código do paciente..."
                    value={termo}
                    onChange={(e) => setTermo(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") buscar();
                    }}
                    className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={buscar}
                  className="rounded-lg bg-azure px-6 py-2 text-sm font-semibold text-white hover:bg-royal"
                >
                  Buscar
                </button>
              </div>

              <button
                type="button"
                onClick={() => setModalAberto(true)}
                className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
              >
                Solicitações de vínculo ({solicitacoes.length})
              </button>
            </div>

            {/* Abas */}
            <div className="mt-5 flex gap-2 border-b border-line">
              <button
                type="button"
                onClick={() => setAba("ativos")}
                className={`px-4 py-2 text-sm font-medium ${
                  aba === "ativos"
                    ? "border-b-2 border-azure text-azure"
                    : "text-muted hover:text-ink"
                }`}
              >
                Ativos
              </button>
              <button
                type="button"
                onClick={() => setAba("desvinculados")}
                className={`px-4 py-2 text-sm font-medium ${
                  aba === "desvinculados"
                    ? "border-b-2 border-azure text-azure"
                    : "text-muted hover:text-ink"
                }`}
              >
                Desvinculados
              </button>
            </div>

            {/* Tabela */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Paciente</th>
                    <th className="px-5 py-3 font-medium">Última consulta</th>
                    <th className="px-5 py-3 font-medium">Pagamento</th>
                    <th className="px-5 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientes.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-6 text-center text-muted"
                      >
                        Nenhum paciente encontrado.
                      </td>
                    </tr>
                  ) : (
                    pacientes.map((pac) => (
                      <tr
                        key={pac.id}
                        className="border-b border-line last:border-0"
                      >
                        <td className="px-5 py-3 font-medium text-ink">
                          {pac.nome}
                        </td>
                        <td className="px-5 py-3 text-ink">
                          {pac.ultima_consulta
                            ? format(
                                new Date(pac.ultima_consulta + "T00:00:00"),
                                "dd/MM/yyyy",
                                { locale: ptBR },
                              )
                            : "—"}
                        </td>
                        <td className="px-5 py-3 text-ink">{formatarDinheiro(pac.pagamento_pendente)}</td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            to={`/clinica/pacientes/${pac.id}`}
                            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Ver detalhes
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        {/* Modal Solicitações de vínculo */}
        {modalAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
              {/* Cabeçalho */}
              <div className="flex items-start justify-between border-b border-line p-5">
                <div>
                  <h3 className="text-lg font-bold text-ink">
                    Solicitações de vínculo
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Pacientes que pediram para se vincular à clínica.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="rounded-lg p-1 text-muted hover:bg-appbg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Lista */}
              <div className="max-h-[60vh] overflow-y-auto p-5">
                {solicitacoes.length === 0 ? (
                  <p className="text-sm text-muted">
                    Nenhuma solicitação pendente.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {solicitacoes.map((sol) => (
                      <div
                        key={sol.id}
                        className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-ink">
                            {sol.nome_paciente}
                          </p>
                          <p className="text-xs text-muted">
                            Código {sol.codigo_paciente} · Solicitado em{" "}
                            {format(
                              new Date(sol.data_solicitacao),
                              "dd/MM/yyyy",
                              { locale: ptBR },
                            )}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              responderSolicitacao(sol.id, "RECUSAR")
                            }
                            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Recusar
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              responderSolicitacao(sol.id, "ACEITAR")
                            }
                            className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                          >
                            Aceitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Rodapé */}
              <div className="flex justify-end border-t border-line p-5">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Pacientes;

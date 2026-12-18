import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react";
import { format, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarClinica from "@/components/SidebarClinica";
import TopbarClinica from "@/components/TopbarClinica";
import { apiFetch, pegarUsuario } from "@/lib/auth";
import { FileText } from "lucide-react";
import { toast } from "sonner";

type LinhaFin = {
  profissional: string;
  faturado: number;
  comissao_percentual: number;
  comissao: number;
  liquido: number;
  recebido: number;
  pendente: number;
};

type RelatorioFinanceiro = {
  totais: {
    faturamento: number;
    recebido: number;
    pendente: number;
    parte_clinica: number;
    liquido: number;
  };
  profissionais: LinhaFin[];
};

type LinhaAtend = {
  profissional: string;
  agendados: number;
  realizados: number;
  cancelados: number;
  faltas: number;
};

type RelatorioAtendimento = {
  totais: {
    agendados: number;
    realizados: number;
    cancelados: number;
    faltas: number;
    taxa_comparecimento: number;
  };
  profissionais: LinhaAtend[];
};

type Profissional = {
  id: string;
  nome: string;
};

function Relatorios() {
  const [nomeClinica, setNomeClinica] = useState("");
  const [aba, setAba] = useState<"financeiro" | "atendimento">("financeiro");
  const [mes, setMes] = useState(format(new Date(), "yyyy-MM"));
  const [profissional, setProfissional] = useState(""); // "" = Todos
  const [financeiro, setFinanceiro] = useState<RelatorioFinanceiro | null>(null);
  const [atendimento, setAtendimento] = useState<RelatorioAtendimento | null>(null);
  const [listaProfissionais, setListaProfissionais] = useState<Profissional[]>([]);

  // nome da clinica (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario();
      if (usuario) setNomeClinica(usuario.nomeClinica ?? "");
    }
    carregarUsuario();
  }, []);

  // monta a query: mes sempre, profissional so quando filtrado
  function filtroQuery() {
    const p = new URLSearchParams();
    p.set("mes", mes);
    if (profissional) p.set("profissional", profissional);
    return p.toString();
  }

  // relatorio financeiro
  useEffect(() => {
    async function carregarFinanceiro() {
      try {
        const resposta = await apiFetch(
          `${API_URL}/clinica/relatorios/financeiro?${filtroQuery()}`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setFinanceiro(dados);
      } catch {
        // falhou
      }
    }
    carregarFinanceiro();
  }, [mes, profissional]);

  // relatorio atendimento
  useEffect(() => {
    async function carregarAtendimento() {
      try {
        const resposta = await apiFetch(
          `${API_URL}/clinica/relatorios/atendimento?${filtroQuery()}`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setAtendimento(dados);
      } catch {
        // falhou
      }
    }
    carregarAtendimento();
  }, [mes, profissional]);

  // ultimos 12 meses pro dropdown
  const meses = Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), i);
    return { valor: format(d, "yyyy-MM"), label: format(d, "MMMM/yyyy", { locale: ptBR }) };
  });

  function formatarDinheiro(valor: number | null | undefined): string {
    if (valor == null) return "R$ 0,00";
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  async function exportarPDF() {
    const tipo = aba === "financeiro" ? "financeiro" : "atendimento";
    try {
      const resposta = await apiFetch(
        `${API_URL}/clinica/relatorios/${tipo}/pdf?${filtroQuery()}`,
      );
      if (!resposta.ok) {
        toast.error("Não foi possível gerar o PDF.");
        return;
      }
      const blob = await resposta.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-clinica-${tipo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

    // lista de profissionais da clinica (pro dropdown)
  useEffect(() => {
    async function carregarProfissionais() {
      try {
        const resposta = await apiFetch(`${API_URL}/clinica/profissionais`);
        if (!resposta.ok) return;
        const dados = await resposta.json();
        if (Array.isArray(dados)) setListaProfissionais(dados);
      } catch {
        // falhou
      }
    }
    carregarProfissionais();
  }, []);

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Relatórios</h2>
            <p className="mt-1 text-sm text-muted">Financeiro e de atendimentos.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Filtros + Exportar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  value={profissional}
                  onChange={(e) => setProfissional(e.target.value)}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
                >
                  <option value="">Profissionais: Todos</option>
                  <option value="">Profissionais: Todos</option>
                  {listaProfissionais.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>

                <select
                  value={mes}
                  onChange={(e) => setMes(e.target.value)}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm capitalize"
                >
                  {meses.map((m) => (
                    <option key={m.valor} value={m.valor} className="capitalize">
                      Período: {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={exportarPDF}
                className="flex items-center gap-2 rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
              >
                <FileText className="h-4 w-4" />
                Exportar PDF
              </button>
            </div>

            {/* Abas */}
            <div className="mt-5 flex gap-2 border-b border-line">
              <button
                type="button"
                onClick={() => setAba("financeiro")}
                className={`px-4 py-2 text-sm font-medium ${aba === "financeiro" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
              >
                Financeiro
              </button>
              <button
                type="button"
                onClick={() => setAba("atendimento")}
                className={`px-4 py-2 text-sm font-medium ${aba === "atendimento" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
              >
                Atendimento
              </button>
            </div>

            {/* Aba Financeiro */}
            {aba === "financeiro" && financeiro && (
              <div className="mt-5 flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Faturamento</p>
                    <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(financeiro.totais.faturamento)}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Recebido</p>
                    <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(financeiro.totais.recebido)}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Pendente</p>
                    <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(financeiro.totais.pendente)}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Parte Clínica</p>
                    <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(financeiro.totais.parte_clinica)}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Líquido</p>
                    <p className="mt-1 text-xl font-bold text-ink">{formatarDinheiro(financeiro.totais.liquido)}</p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-muted">
                      <tr>
                        <th className="px-5 py-3 font-medium">Profissional</th>
                        <th className="px-5 py-3 font-medium">Faturado</th>
                        <th className="px-5 py-3 font-medium">Comissão Clínica</th>
                        <th className="px-5 py-3 text-right font-medium">Líquido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeiro.profissionais.map((o) => (
                        <tr key={o.profissional} className="border-b border-line last:border-0">
                          <td className="px-5 py-3 font-medium text-ink">{o.profissional}</td>
                          <td className="px-5 py-3 text-ink">{formatarDinheiro(o.faturado)}</td>
                          <td className="px-5 py-3 text-muted">
                            {formatarDinheiro(o.comissao)} ({o.comissao_percentual}%)
                          </td>
                          <td className="px-5 py-3 text-right font-medium text-ink">{formatarDinheiro(o.liquido)}</td>
                        </tr>
                      ))}
                      <tr className="bg-appbg font-bold">
                        <td className="px-5 py-3 text-ink">Total</td>
                        <td className="px-5 py-3 text-ink">{formatarDinheiro(financeiro.totais.faturamento)}</td>
                        <td className="px-5 py-3 text-ink">{formatarDinheiro(financeiro.totais.parte_clinica)}</td>
                        <td className="px-5 py-3 text-right text-ink">{formatarDinheiro(financeiro.totais.liquido)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

                        {/* Aba Atendimento */}
            {aba === "atendimento" && atendimento && (
              <div className="mt-5 flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Realizados</p>
                    <p className="mt-1 text-xl font-bold text-ink">{atendimento.totais.realizados}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Cancelados</p>
                    <p className="mt-1 text-xl font-bold text-ink">{atendimento.totais.cancelados}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Faltas</p>
                    <p className="mt-1 text-xl font-bold text-ink">{atendimento.totais.faltas}</p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Taxa de comparecimento</p>
                    <p className="mt-1 text-xl font-bold text-ink">{atendimento.totais.taxa_comparecimento}%</p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-muted">
                      <tr>
                        <th className="px-5 py-3 font-medium">Profissional</th>
                        <th className="px-5 py-3 font-medium">Agendados</th>
                        <th className="px-5 py-3 font-medium">Realizados</th>
                        <th className="px-5 py-3 font-medium">Cancelados</th>
                        <th className="px-5 py-3 text-right font-medium">Faltas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {atendimento.profissionais.map((o) => (
                        <tr key={o.profissional} className="border-b border-line last:border-0">
                          <td className="px-5 py-3 font-medium text-ink">{o.profissional}</td>
                          <td className="px-5 py-3 text-ink">{o.agendados}</td>
                          <td className="px-5 py-3 text-ink">{o.realizados}</td>
                          <td className="px-5 py-3 text-ink">{o.cancelados}</td>
                          <td className="px-5 py-3 text-right text-ink">{o.faltas}</td>
                        </tr>
                      ))}
                      <tr className="bg-appbg font-bold">
                        <td className="px-5 py-3 text-ink">Total</td>
                        <td className="px-5 py-3 text-ink">{atendimento.totais.agendados}</td>
                        <td className="px-5 py-3 text-ink">{atendimento.totais.realizados}</td>
                        <td className="px-5 py-3 text-ink">{atendimento.totais.cancelados}</td>
                        <td className="px-5 py-3 text-right text-ink">{atendimento.totais.faltas}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Relatorios;
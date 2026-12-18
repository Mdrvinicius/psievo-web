import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react";
import { format, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarProfissional from "@/components/SidebarProfissional";
import TopbarProfissional from "@/components/TopbarProfissional";
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth";
import { FileText } from "lucide-react";
import { toast } from "sonner"   

type OrigemFin = {
  origem: string;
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
    liquido: number;
  };
  origens: OrigemFin[];
};

type OrigemAtend = {
  origem: string;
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
  origens: OrigemAtend[];
};

function Relatorios() {
  const [nome, setNome] = useState("");
  const [cargo, setCargo] = useState("");
  const [aba, setAba] = useState<"financeiro" | "atendimento">("financeiro");
  const [mes, setMes] = useState(format(new Date(), "yyyy-MM"));
  const [financeiro, setFinanceiro] = useState<RelatorioFinanceiro | null>(
    null,
  );
  const [atendimento, setAtendimento] = useState<RelatorioAtendimento | null>(
    null,
  ); // <-- NOVO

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

  // relatório financeiro
  useEffect(() => {
    async function carregarFinanceiro() {
      try {
        const resposta = await apiFetch(
          `${API_URL}/relatorios/financeiro?mes=${mes}`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setFinanceiro(dados);
      } catch {
        // falhou
      }
    }
    carregarFinanceiro();
  }, [mes]);

  // últimos 12 meses pro dropdown
  const meses = Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), i);
    return {
      valor: format(d, "yyyy-MM"),
      label: format(d, "MMMM/yyyy", { locale: ptBR }),
    };
  });

  // formata número como "R$ 1.080,00"
  function formatarDinheiro(valor: number | null | undefined): string {
    if (valor == null) return "R$ 0,00";
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  useEffect(() => {
    async function carregarAtendimento() {
      try {
        const resposta = await apiFetch(
          `${API_URL}/relatorios/atendimento?mes=${mes}`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setAtendimento(dados);
      } catch {
        // falhou
      }
    }
    carregarAtendimento();
  }, [mes]);

  async function exportarPDF() {
  // escolhe o endpoint conforme a aba ativa
  const tipo = aba === "financeiro" ? "financeiro" : "atendimento"

  try {
    const resposta = await apiFetch(`${API_URL}/relatorios/${tipo}/pdf?mes=${mes}`)
    if (!resposta.ok) {
      toast.error("Não foi possível gerar o PDF.")
      return
    }

    // o retorno é um arquivo binário (blob), não JSON
    const blob = await resposta.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `relatorio-${tipo}.pdf`
    a.click()
    URL.revokeObjectURL(url)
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
          <div>
            <h2 className="text-2xl font-bold text-ink">Relatórios</h2>
            <p className="mt-1 text-sm text-muted">
              Financeiro e de atendimentos.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Filtro de mês + Exportar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                {/* 4 cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Faturamento</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {formatarDinheiro(financeiro.totais.faturamento)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Recebido</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {formatarDinheiro(financeiro.totais.recebido)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Pendente</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {formatarDinheiro(financeiro.totais.pendente)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Líquido</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {formatarDinheiro(financeiro.totais.liquido)}
                    </p>
                  </div>
                </div>

                {/* Tabela por origem */}
                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-muted">
                      <tr>
                        <th className="px-5 py-3 font-medium">Origem</th>
                        <th className="px-5 py-3 font-medium">Faturado</th>
                        <th className="px-5 py-3 font-medium">
                          Comissão Clínica
                        </th>
                        <th className="px-5 py-3 text-right font-medium">
                          Líquido
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeiro.origens.map((o) => (
                        <tr
                          key={o.origem}
                          className="border-b border-line last:border-0"
                        >
                          <td className="px-5 py-3 font-medium text-ink">
                            {o.origem}
                          </td>
                          <td className="px-5 py-3 text-ink">
                            {formatarDinheiro(o.faturado)}
                          </td>
                          <td className="px-5 py-3 text-muted">
                            {formatarDinheiro(o.comissao)} (
                            {o.comissao_percentual}%)
                          </td>
                          <td className="px-5 py-3 text-right font-medium text-ink">
                            {formatarDinheiro(o.liquido)}
                          </td>
                        </tr>
                      ))}

                      {/* Total */}
                      <tr className="bg-appbg font-bold">
                        <td className="px-5 py-3 text-ink">Total</td>
                        <td className="px-5 py-3 text-ink">
                          {formatarDinheiro(financeiro.totais.faturamento)}
                        </td>
                        <td className="px-5 py-3 text-ink">
                          {formatarDinheiro(
                            financeiro.origens.reduce(
                              (soma, o) => soma + o.comissao,
                              0,
                            ),
                          )}
                        </td>
                        <td className="px-5 py-3 text-right text-ink">
                          {formatarDinheiro(financeiro.totais.liquido)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {aba === "atendimento" && atendimento && (
              <div className="mt-5 flex flex-col gap-5">
                {/* 4 cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Realizados</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {atendimento.totais.realizados}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Cancelados</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {atendimento.totais.cancelados}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Faltas</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {atendimento.totais.faltas}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">Taxa de comparecimento</p>
                    <p className="mt-1 text-xl font-bold text-ink">
                      {atendimento.totais.taxa_comparecimento}%
                    </p>
                  </div>
                </div>

                {/* Tabela por origem */}
                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-muted">
                      <tr>
                        <th className="px-5 py-3 font-medium">Origem</th>
                        <th className="px-5 py-3 font-medium">Agendados</th>
                        <th className="px-5 py-3 font-medium">Realizados</th>
                        <th className="px-5 py-3 font-medium">Cancelados</th>
                        <th className="px-5 py-3 text-right font-medium">
                          Faltas
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {atendimento.origens.map((o) => (
                        <tr
                          key={o.origem}
                          className="border-b border-line last:border-0"
                        >
                          <td className="px-5 py-3 font-medium text-ink">
                            {o.origem}
                          </td>
                          <td className="px-5 py-3 text-ink">{o.agendados}</td>
                          <td className="px-5 py-3 text-ink">{o.realizados}</td>
                          <td className="px-5 py-3 text-ink">{o.cancelados}</td>
                          <td className="px-5 py-3 text-right text-ink">
                            {o.faltas}
                          </td>
                        </tr>
                      ))}

                      {/* Total */}
                      <tr className="bg-appbg font-bold">
                        <td className="px-5 py-3 text-ink">Total</td>
                        <td className="px-5 py-3 text-ink">
                          {atendimento.totais.agendados}
                        </td>
                        <td className="px-5 py-3 text-ink">
                          {atendimento.totais.realizados}
                        </td>
                        <td className="px-5 py-3 text-ink">
                          {atendimento.totais.cancelados}
                        </td>
                        <td className="px-5 py-3 text-right text-ink">
                          {atendimento.totais.faltas}
                        </td>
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

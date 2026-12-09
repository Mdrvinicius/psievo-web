import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { format, differenceInYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarClinica from "@/components/SidebarClinica";
import TopbarClinica from "@/components/TopbarClinica";
import { apiFetch, pegarUsuario } from "@/lib/auth";
import { ChevronLeft, User, X, Search } from "lucide-react";
import StatusTag from "@/components/StatusTag";
import { toast } from "sonner"; // <-- NOVO (se faltar)

type ProfissionalAtribuido = {
  id_atribuicao: string;
  id_profissional: string;
  nome: string;
  profissao: string;
  registro: string;
  rqe: string | null;
  atribuido_em: string;
};

type PacienteDetalhe = {
  id: string;
  nome: string;
  codigo: string;
  telefone: string;
  data_nascimento: string;
  status: string;
  vinculado_desde: string;
  profissionais_atribuidos: ProfissionalAtribuido[];
};

type Resumo = {
  // <-- NOVO
  profissionais_atribuidos: number;
  proxima_consulta: {
    data: string;
    hora_inicio: string;
    nome_profissional: string;
  } | null;
  consultas_realizadas: number;
  pagamento_pendente: string | null;
};

type Consulta = {
  // <-- NOVO
  id: string;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  status: string;
  nome_profissional: string;
};

type Pagamento = {
  // <-- NOVO
  id: string;
  data: string;
  valor: string;
  status: string;
};

type ResumoPagamentos = {
  // <-- NOVO
  valor_consulta: string | null;
  total_pago: string;
  pendente: string;
};

type ProfissionalClinica = {   // <-- NOVO
  id: string
  nome: string
  profissao: string
  registro: string
  codigo: string
}

function DetalhesPaciente() {
  const { id } = useParams(); // lê o :id da URL

  const [nomeClinica, setNomeClinica] = useState("");
  const [paciente, setPaciente] = useState<PacienteDetalhe | null>(null);
  const [aba, setAba] = useState<
    "visao" | "consultas" | "pagamentos" | "profissionais"
  >("visao"); // <-- NOVO
  const [resumo, setResumo] = useState<Resumo | null>(null); // <-- NOVO
  const [consultas, setConsultas] = useState<Consulta[]>([]); // <-- NOVO
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]); // <-- NOVO
  const [resumoPag, setResumoPag] = useState<ResumoPagamentos | null>(null);
  const [modalValor, setModalValor] = useState(false)   // <-- NOVO: abre/fecha
  const [valorInput, setValorInput] = useState("")      // <-- NOVO: o valor digitado

  const [modalAtribuir, setModalAtribuir] = useState(false)                       // <-- NOVO
  const [profissionaisClinica, setProfissionaisClinica] = useState<ProfissionalClinica[]>([])   // <-- NOVO
  const [buscaProf, setBuscaProf] = useState("")                                  // <-- NOVO
  const [selecionado, setSelecionado] = useState("")     
  const [confirmarRemocao, setConfirmarRemocao] = useState<{ id_atribuicao: string; nome: string } | null>(null)
  const [filtroStatus, setFiltroStatus] = useState("TODOS")           // <-- NOVO
  const [filtroProfissional, setFiltroProfissional] = useState("TODOS")   // <-- NOVO
  const [confirmarDesvincular, setConfirmarDesvincular] = useState(false)   // <-- NOVO
  const navigate = useNavigate()   // <-- NOVO
  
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

  // dados do paciente (cabeçalho)
  useEffect(() => {
    async function carregarPaciente() {
      try {
        const resposta = await apiFetch(
          `http://localhost:3000/clinica/pacientes/${id}`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setPaciente(dados);
      } catch {
        // falhou: deixa null
      }
    }
    carregarPaciente();
  }, [id]);

  useEffect(() => {
    async function carregarResumo() {
      try {
        const resposta = await apiFetch(
          `http://localhost:3000/clinica/pacientes/${id}/resumo`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setResumo(dados);
      } catch {
        // falhou: deixa null
      }
    }
    carregarResumo();
  }, [id]);

  useEffect(() => {
    async function carregarConsultas() {
      try {
        const resposta = await apiFetch(
          `http://localhost:3000/clinica/pacientes/${id}/consultas`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setConsultas(Array.isArray(dados) ? dados : []);
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarConsultas();
  }, [id]);

  useEffect(() => {
    async function carregarPagamentos() {
      try {
        const resposta = await apiFetch(
          `http://localhost:3000/clinica/pacientes/${id}/pagamentos`,
        );
        if (!resposta.ok) return;
        const dados = await resposta.json();
        setPagamentos(Array.isArray(dados.pagamentos) ? dados.pagamentos : []);
        setResumoPag({
          // <-- NOVO
          valor_consulta: dados.valor_consulta,
          total_pago: dados.total_pago,
          pendente: dados.pendente,
        });
        // o endpoint de pagamentos devolve um objeto com a lista dentro de "pagamentos"
        setPagamentos(Array.isArray(dados.pagamentos) ? dados.pagamentos : []);
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarPagamentos();
  }, [id]);

  // calcula a idade a partir da data de nascimento
  const idade =
    paciente && paciente.data_nascimento
      ? differenceInYears(
          new Date(),
          new Date(paciente.data_nascimento + "T00:00:00"),
        )
      : null;

  function formatarData(valor: string | null | undefined): string {
    if (!valor) return "—";
    const somenteData = valor.split(" ")[0].split("T")[0];
    const d = new Date(somenteData + "T00:00:00");
    if (isNaN(d.getTime())) return "—";
    return format(d, "dd/MM/yyyy", { locale: ptBR });
  }

  // formata "180.00" (string) como "R$ 180,00"
  function formatarDinheiro(valor: string | null | undefined): string {
    if (!valor) return "R$ 0,00";
    const n = Number(valor);
    if (isNaN(n)) return "R$ 0,00";
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  // formata "2026-12-10" como "10/12" (dia e mês, sem ano)
  function formatarDataCurta(valor: string | null | undefined): string {
    if (!valor) return "—";
    const somenteData = valor.split(" ")[0].split("T")[0];
    const d = new Date(somenteData + "T00:00:00");
    if (isNaN(d.getTime())) return "—";
    return format(d, "dd/MM", { locale: ptBR });
  }

  async function responderPagamento(
    idPagamento: string,
    acao: "PAGAR" | "CANCELAR" | "REEMBOLSAR",
  ) {
    try {
      const resposta = await apiFetch(
        `http://localhost:3000/clinica/pagamentos/${idPagamento}`,
        {
          method: "PATCH",
          body: JSON.stringify({ acao: acao }),
        },
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível atualizar o pagamento.");
        return;
      }

      const mensagens = {
        PAGAR: "Pagamento confirmado!",
        CANCELAR: "Pagamento cancelado.",
        REEMBOLSAR: "Pagamento reembolsado.",
      };
      toast.success(mensagens[acao]);
      recarregarPagamentos(); // atualiza a tabela e os totais
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  async function recarregarPagamentos() {
    try {
      const resposta = await apiFetch(
        `http://localhost:3000/clinica/pacientes/${id}/pagamentos`,
      );
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setPagamentos(Array.isArray(dados.pagamentos) ? dados.pagamentos : []);
      setResumoPag({
        valor_consulta: dados.valor_consulta,
        total_pago: dados.total_pago,
        pendente: dados.pendente,
      });
    } catch {
      // falhou: deixa como está
    }
  }

  useEffect(() => {
    recarregarPagamentos();
  }, [id]);



  async function salvarValor() {
  // converte o texto digitado em número (aceita vírgula ou ponto)
  const numero = Number(valorInput.replace(",", "."))

  if (isNaN(numero) || numero <= 0) {
    toast.error("Informe um valor válido.")
    return
  }

  try {
    const resposta = await apiFetch(`http://localhost:3000/clinica/pacientes/${id}/valor-consulta`, {
      method: "PATCH",
      body: JSON.stringify({ valor: numero }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível salvar o valor.")
      return
    }

    toast.success("Valor da consulta definido!")
    setModalValor(false)
    recarregarPagamentos()   // atualiza o "Valor da consulta" no resumo
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function carregarProfissionaisClinica() {
  try {
    const query = buscaProf.trim() ? `?busca=${buscaProf.trim()}` : ""
    const resposta = await apiFetch(`http://localhost:3000/clinica/profissionais${query}`)
    if (!resposta.ok) return
    const dados = await resposta.json()
    setProfissionaisClinica(Array.isArray(dados) ? dados : [])
  } catch {
    // falhou: deixa vazio
  }
}

async function atribuirProfissional() {
  if (!selecionado) {
    toast.error("Selecione um profissional.")
    return
  }

  try {
    const resposta = await apiFetch(`http://localhost:3000/clinica/pacientes/${id}/atribuir`, {
      method: "POST",
      body: JSON.stringify({ idProfissional: selecionado }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível atribuir.")
      return
    }

    toast.success("Profissional atribuído!")
    setModalAtribuir(false)
    setSelecionado("")
    recarregarPaciente()   // atualiza a lista de atribuídos
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function recarregarPaciente() {
  try {
    const resposta = await apiFetch(`http://localhost:3000/clinica/pacientes/${id}`)
    if (!resposta.ok) return
    const dados = await resposta.json()
    setPaciente(dados)
  } catch {
    // falhou
  }
}

useEffect(() => {
  recarregarPaciente()
}, [id])

async function removerAtribuicao(idAtribuicao: string) {
  try {
    const resposta = await apiFetch(`http://localhost:3000/clinica/atribuicoes/${idAtribuicao}`, {
      method: "DELETE",
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível remover.")
      return
    }

    toast.success("Profissional removido.")
    recarregarPaciente()  
    setConfirmarRemocao(null)
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}


// aplica os dois filtros sobre as consultas
const consultasFiltradas = consultas.filter((c) => {
  const passaStatus = filtroStatus === "TODOS" || c.status === filtroStatus
  const passaProfissional = filtroProfissional === "TODOS" || c.nome_profissional === filtroProfissional
  return passaStatus && passaProfissional
})

// lista única de profissionais que aparecem nas consultas (pro dropdown)
const profissionaisDasConsultas = Array.from(new Set(consultas.map((c) => c.nome_profissional)))


async function desvincularPaciente() {
  try {
    const resposta = await apiFetch(`http://localhost:3000/clinica/pacientes/${id}/vinculo`, {
      method: "DELETE",
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível desvincular.")
      return
    }

    toast.success("Paciente desvinculado da clínica.")
    navigate("/clinica/pacientes")   // volta pra lista de pacientes
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título + voltar */}
          <div>
            <h2 className="text-2xl font-bold text-ink">
              Detalhes do paciente
            </h2>
            <Link
              to="/clinica/pacientes"
              className="mt-1 flex items-center gap-1 text-sm text-azure hover:underline"
            >
              <ChevronLeft className="h-4 w-4" />
              Voltar para pacientes
            </Link>
          </div>

          {/* Cabeçalho do paciente */}
          {paciente && (
            <div className="rounded-xl border border-line bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-appbg text-muted">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-ink">
                      {paciente.nome}
                    </p>
                    <p className="text-xs text-muted">
                      Código {paciente.codigo}
                    </p>
                  </div>

                  <div className="ml-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink">
                    <span>{idade} anos</span>
                    <span>
                      Vinculado desde {formatarData(paciente.vinculado_desde)}
                    </span>
                    <span>{paciente.telefone}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmarDesvincular(true)}
                  className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
                >
                  Desvincular a clínica
                </button>
              </div>
            </div>
          )}

          {/* Abas */}
          <div className="flex flex-wrap gap-2 border-b border-line">
            <button
              type="button"
              onClick={() => setAba("visao")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "visao"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Visão geral
            </button>
            <button
              type="button"
              onClick={() => setAba("consultas")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "consultas"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Consultas
            </button>
            <button
              type="button"
              onClick={() => setAba("pagamentos")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "pagamentos"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Pagamentos
            </button>
            <button
              type="button"
              onClick={() => setAba("profissionais")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "profissionais"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Profissionais atribuídos
            </button>
          </div>

          {aba === "visao" && (
            <div className="flex flex-col gap-6">
              {/* 4 cards de indicadores */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Próxima consulta</p>
                  <p className="mt-2 text-2xl font-bold text-ink">
                    {resumo?.proxima_consulta
                      ? `${formatarDataCurta(resumo.proxima_consulta.data)} - ${resumo.proxima_consulta.hora_inicio}`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Profissionais atribuídos</p>
                  <p className="mt-2 text-2xl font-bold text-ink">
                    {resumo?.profissionais_atribuidos ?? "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Consultas realizadas</p>
                  <p className="mt-2 text-2xl font-bold text-ink">
                    {resumo?.consultas_realizadas ?? "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-white p-5">
                  <p className="text-sm text-muted">Pagamentos pendentes</p>
                  <p className="mt-2 text-2xl font-bold text-ink">
                    {formatarDinheiro(resumo?.pagamento_pendente)}
                  </p>
                </div>
              </div>

              {/* Duas colunas: Últimas (consultas) + Pagamentos */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Últimas consultas */}
                <div className="rounded-xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">Últimas</h3>
                    <button
                      type="button"
                      onClick={() => setAba("consultas")}
                      className="text-sm text-azure hover:underline"
                    >
                      Ver todos
                    </button>
                  </div>

                  {consultas.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">
                      Nenhuma consulta ainda.
                    </p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      {consultas.slice(0, 3).map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium text-ink">
                              {c.nome_profissional}
                            </p>
                            <p className="text-xs text-muted">
                              {formatarData(c.data)}
                            </p>
                          </div>
                          <StatusTag status={c.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pagamentos */}
                <div className="rounded-xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">Pagamentos</h3>
                    <button
                      type="button"
                      onClick={() => setAba("pagamentos")}
                      className="text-sm text-azure hover:underline"
                    >
                      Ver todos
                    </button>
                  </div>

                  {pagamentos.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">
                      Nenhum pagamento ainda.
                    </p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      {pagamentos.slice(0, 3).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between"
                        >
                          <p className="text-xs text-muted">
                            {formatarData(p.data)}
                          </p>
                          <p className="text-sm font-medium text-ink">
                            {formatarDinheiro(p.valor)}
                          </p>
                          <StatusTag status={p.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Profissionais atribuídos */}
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">
                    Profissionais atribuídos
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAba("profissionais")}
                    className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                  >
                    Gerenciar / Encaminhar
                  </button>
                </div>

                {paciente && paciente.profissionais_atribuidos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">
                    Nenhum profissional atribuído.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {paciente?.profissionais_atribuidos.map((prof) => (
                      <div
                        key={prof.id_atribuicao}
                        className="rounded-lg border border-line p-4"
                      >
                        <p className="text-sm font-bold text-ink">
                          {prof.nome}
                        </p>
                        <p className="text-xs text-muted">
                          {prof.profissao === "PSICOLOGO"
                            ? "Psicólogo"
                            : "Psiquiatra"}{" "}
                          - {prof.registro}
                          {prof.rqe ? " - RQE" : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {aba === "consultas" && (
  <div className="flex flex-col gap-5">
    {/* Filtros */}
    <div className="flex flex-wrap gap-3">
      <select
        value={filtroStatus}
        onChange={(e) => setFiltroStatus(e.target.value)}
        className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
      >
        <option value="TODOS">Status: Todos</option>
        <option value="REALIZADO">Realizado</option>
        <option value="CONFIRMADO">Confirmado</option>
        <option value="AGENDADO">Agendado</option>
        <option value="FALTA">Falta</option>
        <option value="CANCELADO">Cancelado</option>
      </select>

      <select
        value={filtroProfissional}
        onChange={(e) => setFiltroProfissional(e.target.value)}
        className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
      >
        <option value="TODOS">Profissionais: Todos</option>
        {profissionaisDasConsultas.map((nome) => (
          <option key={nome} value={nome}>{nome}</option>
        ))}
      </select>
    </div>

    {/* Tabela */}
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Data</th>
            <th className="px-5 py-3 font-medium">Profissional</th>
            <th className="px-5 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {consultasFiltradas.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-5 py-6 text-center text-muted">Nenhuma consulta encontrada.</td>
            </tr>
          ) : (
            consultasFiltradas.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 text-ink">{formatarData(c.data)}</td>
                <td className="px-5 py-3 text-ink">{c.nome_profissional}</td>
                <td className="px-5 py-3">
                  <StatusTag status={c.status} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
)}

          {aba === "pagamentos" && (
            <div className="flex flex-col gap-6">
              {/* Resumo + Adicionar Valor */}
              <div className="rounded-xl border border-line bg-appbg p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-x-10 gap-y-3">
                    <div>
                      <p className="text-sm text-muted">Valor da consulta</p>
                      <p className="mt-1 text-xl font-bold text-ink">
                        {resumoPag?.valor_consulta
                          ? formatarDinheiro(resumoPag.valor_consulta)
                          : "Não definido"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted">Total pago</p>
                      <p className="mt-1 text-xl font-bold text-ink">
                        {formatarDinheiro(resumoPag?.total_pago)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted">Pendente</p>
                      <p className="mt-1 text-xl font-bold text-ink">
                        {formatarDinheiro(resumoPag?.pendente)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                    setValorInput(resumoPag?.valor_consulta ?? "")   // pré-preenche com o valor atual, se houver
                    setModalValor(true)
                }}

                    className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                  >
                    Adicionar Valor
                  </button>
                </div>
              </div>

              {/* Tabela de pagamentos */}
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Data</th>
                      <th className="px-5 py-3 font-medium">Valor</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagamentos.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-6 text-center text-muted"
                        >
                          Nenhum pagamento ainda.
                        </td>
                      </tr>
                    ) : (
                      pagamentos.map((p) => (
                        <tr
                          key={p.id}
                          className="border-b border-line last:border-0"
                        >
                          <td className="px-5 py-3 text-ink">
                            {formatarData(p.data)}
                          </td>
                          <td className="px-5 py-3 text-ink">
                            {formatarDinheiro(p.valor)}
                          </td>
                          <td className="px-5 py-3">
                            <StatusTag status={p.status} />
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              {p.status === "PENDENTE" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => responderPagamento(p.id, "PAGAR")}
                                    className="rounded-lg bg-azure px-3 py-1.5 text-sm font-medium text-white hover:bg-royal"
                                  >
                                    Marcar como pago
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => responderPagamento(p.id, "CANCELAR")}
                                    className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                                  >
                                    Cancelar
                                  </button>
                                </>
                              )}
                              {p.status === "PAGO" && (
                                <button
                                  type="button"
                                  onClick={() => responderPagamento(p.id, "REEMBOLSAR")}
                                  className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                                >
                                  Reembolsar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {aba === "profissionais" && (
  <div className="rounded-xl border border-line bg-white p-5">
    {/* Cabeçalho + botão */}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">Profissionais que atendem este paciente.</p>
      <button
        type="button"
        onClick={() => {
        setBuscaProf("")
        setSelecionado("")
        carregarProfissionaisClinica()   // carrega a lista ao abrir
        setModalAtribuir(true)
  }}
        className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
      >
        + Atribuir profissional
      </button>
    </div>

    {/* Lista */}
    {paciente && paciente.profissionais_atribuidos.length === 0 ? (
      <p className="mt-5 text-sm text-muted">Nenhum profissional atribuído.</p>
    ) : (
      <div className="mt-5 flex flex-col gap-3">
        {paciente?.profissionais_atribuidos.map((prof) => (
          <div
            key={prof.id_atribuicao}
            className="flex items-center justify-between rounded-lg border border-line bg-appbg p-4"
          >
            <div>
              <p className="text-sm font-bold text-ink">{prof.nome}</p>
              <p className="text-xs text-muted">
                {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | {prof.registro}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-muted">Atribuído em {formatarData(prof.atribuido_em)}</span>
              <button
                type="button"
                onClick={() => setConfirmarRemocao({ id_atribuicao: prof.id_atribuicao, nome: prof.nome })}
                className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
              >
                Remover
              </button>
            </div>
          </div>
        ))}
      </div>
    )}

    <p className="mt-4 text-xs text-muted">Ao encaminhar, o paciente passa a ter acesso à agenda do profissional.</p>
  </div>
)}


        </main>
        {/* Modal Adicionar Valor */}
{modalValor && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white shadow-lg">
      <div className="flex items-center justify-between border-b border-line p-5">
        <h3 className="text-lg font-bold text-ink">Valor da consulta</h3>
        <button type="button" onClick={() => setModalValor(false)} className="rounded-lg p-1 text-muted hover:bg-appbg">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-5">
        <label className="block text-sm text-muted">Valor cobrado por consulta deste paciente</label>
        <input
          type="text"
          value={valorInput}
          onChange={(e) => setValorInput(e.target.value)}
          placeholder="R$ 0,00"
          className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-sm"
        />

        <div className="mt-4 rounded-lg bg-appbg p-3 text-sm text-muted">
          Novos lançamentos usarão este valor. Lançamentos já feitos não mudam.
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-line p-5">
        <button type="button" onClick={() => setModalValor(false)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
          Cancelar
        </button>
        <button type="button" onClick={salvarValor} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
          Salvar
        </button>
      </div>
    </div>
  </div>
)}

{/* Modal Encaminhar Profissional */}
{modalAtribuir && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
      <div className="flex items-center justify-between border-b border-line p-5">
        <h3 className="text-lg font-bold text-ink">Encaminhar Profissional</h3>
        <button type="button" onClick={() => setModalAtribuir(false)} className="rounded-lg p-1 text-muted hover:bg-appbg">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-5">
        <p className="text-sm text-muted">Selecione um profissional vinculado à clínica para este paciente.</p>

        {/* Busca */}
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Nome ou código do profissional..."
            value={buscaProf}
            onChange={(e) => setBuscaProf(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") carregarProfissionaisClinica() }}
            className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm"
          />
        </div>

        {/* Lista com seleção */}
        <div className="mt-4 flex max-h-[40vh] flex-col gap-3 overflow-y-auto">
          {profissionaisClinica.length === 0 ? (
            <p className="text-sm text-muted">Nenhum profissional encontrado.</p>
          ) : (
            profissionaisClinica.map((prof) => (
              <button
                key={prof.id}
                type="button"
                onClick={() => setSelecionado(prof.id)}
                className={`flex items-center gap-3 rounded-lg border p-4 text-left ${
                  selecionado === prof.id ? "border-azure bg-appbg" : "border-line hover:bg-appbg"
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                  selecionado === prof.id ? "border-azure" : "border-muted"
                }`}>
                  {selecionado === prof.id && <span className="h-2 w-2 rounded-full bg-azure" />}
                </span>
                <span>
                  <span className="block text-sm font-bold text-ink">{prof.nome}</span>
                  <span className="block text-xs text-muted">
                    {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | {prof.registro}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>

        <p className="mt-3 text-xs text-muted">Paciente passará a ter acesso à agenda deste profissional.</p>
      </div>

      <div className="flex justify-end gap-3 border-t border-line p-5">
        <button type="button" onClick={() => setModalAtribuir(false)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
          Cancelar
        </button>
        <button type="button" onClick={atribuirProfissional} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
          Encaminhar profissional
        </button>
      </div>
    </div>
  </div>
)}

{/* Modal confirmar remoção */}
{confirmarRemocao && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
      <h3 className="text-lg font-bold text-ink">Remover profissional</h3>
      <p className="mt-2 text-sm text-muted">
        Tem certeza que deseja remover {confirmarRemocao.nome} da atribuição deste paciente? O histórico e o prontuário do paciente serão mantidos.
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setConfirmarRemocao(null)}
          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => removerAtribuicao(confirmarRemocao.id_atribuicao)}
          className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
        >
          Remover
        </button>
      </div>
    </div>
  </div>
)}

{/* Modal confirmar desvincular */}
{confirmarDesvincular && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
      <h3 className="text-lg font-bold text-ink">Desvincular paciente</h3>
      <p className="mt-2 text-sm text-muted">
        Tem certeza que deseja desvincular {paciente?.nome} da clínica? O paciente deixará de aparecer na lista,
        mas o prontuário, o histórico de consultas e os pagamentos são mantidos.
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setConfirmarDesvincular(false)}
          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={desvincularPaciente}
          className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft"
        >
          Desvincular
        </button>
      </div>
    </div>
  </div>
)}
      </div>
    </div>
  );
}

export default DetalhesPaciente;

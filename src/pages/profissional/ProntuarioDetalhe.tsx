import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { format, differenceInYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import SidebarProfissional from "@/components/SidebarProfissional";
import TopbarProfissional from "@/components/TopbarProfissional";
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth";
import { ChevronLeft, User, Lock, Plus, X } from "lucide-react";
import { toast } from "sonner";

type Evolucao = {
  id: string;
  conteudo: string;
  criado_em: string;
  atualizado_em: string | null;
  id_agendamento: string | null;
};

type PacienteProntuario = {
  id: string;
  nome: string;
  telefone: string;
  data_nascimento: string;
  vinculado_desde: string;
};

function ProntuarioDetalhe() {
  const { idPaciente } = useParams();

  const [nome, setNome] = useState("");
  const [cargo, setCargo] = useState("");
  const [paciente, setPaciente] = useState<PacienteProntuario | null>(null);
  const [evolucoes, setEvolucoes] = useState<Evolucao[]>([]);
  const [evolucaoAberta, setEvolucaoAberta] = useState<Evolucao | null>(null); // <-- NOVO: evolução no modal
  const [editando, setEditando] = useState(false); // <-- NOVO: modo edição
  const [textoEdicao, setTextoEdicao] = useState("");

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

  // prontuário (paciente + evoluções)
  async function carregarProntuario() {
    try {
      const resposta = await apiFetch(
        `${API_URL}/prontuarios/${idPaciente}`,
      );
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setPaciente(dados.paciente);
      setEvolucoes(Array.isArray(dados.evolucoes) ? dados.evolucoes : []);
    } catch {
      // falhou
    }
  }
  useEffect(() => {
    carregarProntuario();
  }, [idPaciente]);

  const idade =
    paciente && paciente.data_nascimento
      ? differenceInYears(
          new Date(),
          new Date(
            paciente.data_nascimento.split(" ")[0].split("T")[0] + "T00:00:00",
          ),
        )
      : null;

  // formata timestamp como "01/11/2026"
  function formatarData(valor: string | null): string {
    if (!valor) return "—";
    const somenteData = valor.split(" ")[0].split("T")[0];
    const d = new Date(somenteData + "T00:00:00");
    if (isNaN(d.getTime())) return "—";
    return format(d, "dd/MM/yyyy", { locale: ptBR });
  }

  // formata timestamp como "01/11/2026   11:55"
  function formatarDataHora(valor: string | null): string {
    if (!valor) return "—";
    // separa data e hora do timestamp "2026-11-01 11:55:00+00"
    const parte = valor.replace("T", " ");
    const [dataParte, horaParte] = parte.split(" ");
    const d = new Date(dataParte + "T00:00:00");
    if (isNaN(d.getTime())) return "—";
    const horaCurta = horaParte ? horaParte.slice(0, 5) : ""; // "11:55:00+00" -> "11:55"
    return `${format(d, "dd/MM/yyyy", { locale: ptBR })}   ${horaCurta}`;
  }

  async function salvarEdicao() {
    if (!evolucaoAberta) return;
    if (textoEdicao.trim() === "") {
      toast.error("A evolução não pode ficar vazia.");
      return;
    }

    try {
      const resposta = await apiFetch(
        `${API_URL}/prontuarios/evolucoes/${evolucaoAberta.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ conteudo: textoEdicao }),
        },
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível salvar.");
        return;
      }

      toast.success("Evolução atualizada.");
      setEvolucaoAberta(null);
      setEditando(false);
      carregarProntuario(); // recarrega pra mostrar a mudança
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título + voltar */}
          <div>
            <h2 className="text-2xl font-bold text-ink">Prontuário</h2>
            <Link
              to="/profissional/prontuario"
              className="mt-1 flex items-center gap-1 text-sm text-azure hover:underline"
            >
              <ChevronLeft className="h-4 w-4" />
              Voltar para o prontuário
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
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span>{idade} anos</span>
                      <span>{paciente.telefone}</span>
                      <span>
                        Vinculado desde {formatarData(paciente.vinculado_desde)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted">
                  <Lock className="h-4 w-4" />
                  Prontuário sigiloso - acesso restrito
                </div>
              </div>
            </div>
          )}

          {/* Barra "Evolução" + Nova Evolução */}
          <div className="flex items-center justify-between rounded-xl border border-line bg-white p-5">
            <h3 className="text-base font-bold text-ink">Evolução</h3>
            <Link
              to={`/profissional/prontuario/${idPaciente}/nova-evolucao`}
              className="flex items-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Nova Evolução
            </Link>
          </div>

          {/* Evoluções anteriores */}
          <div className="rounded-xl border border-line bg-white p-5">
            <h3 className="text-base font-bold text-ink">
              Evoluções anteriores
            </h3>

            {evolucoes.length === 0 ? (
              <p className="mt-4 text-sm text-muted">
                Nenhuma evolução registrada ainda.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {evolucoes.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-lg border border-line p-4"
                  >
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-medium text-ink">
                        {formatarDataHora(ev.criado_em)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEvolucaoAberta(ev);
                          setEditando(false);
                          setTextoEdicao(ev.conteudo);
                        }}
                        className="text-sm text-azure hover:underline"
                      >
                        ver completa
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-muted line-clamp-1">
                      {ev.conteudo}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
        {/* Modal ver/editar evolução */}
        {evolucaoAberta && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
              {/* Cabeçalho */}
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">
                  Evolução do atendimento
                </h3>
                <button
                  type="button"
                  onClick={() => setEvolucaoAberta(null)}
                  className="rounded-lg p-1 text-muted hover:bg-appbg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Metadados */}
              <div className="flex flex-wrap gap-x-10 gap-y-2 p-5">
                <div>
                  <p className="text-xs text-muted">Paciente</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {paciente?.nome}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Data do registro</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {formatarDataHora(evolucaoAberta.criado_em)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Editado em:</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {evolucaoAberta.atualizado_em
                      ? formatarDataHora(evolucaoAberta.atualizado_em)
                      : "--/--/-- | --:--"}
                  </p>
                </div>
              </div>

              {/* Conteúdo: leitura ou edição */}
              <div className="px-5 pb-5">
  {editando ? (
    <textarea
      value={textoEdicao}
      onChange={(e) => setTextoEdicao(e.target.value)}
      className="h-80 w-full resize-none overflow-y-auto rounded-lg border border-line bg-appbg p-4 text-sm text-ink"
    />
  ) : (
    <div className="h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-appbg p-4 text-sm text-ink">
      {evolucaoAberta.conteudo}
    </div>
  )}
</div>

              {/* Rodapé */}
              <div className="flex items-center justify-between border-t border-line p-5">
                <p className="text-xs text-muted">
                  Registro protegido - visível apenas ao profissional
                  responsável
                </p>

                <div className="flex gap-3">
                  {editando ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditando(false)}
                        className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={salvarEdicao}
                        className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                      >
                        Salvar
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditando(true)}
                        className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEvolucaoAberta(null)}
                        className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                      >
                        Fechar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProntuarioDetalhe;

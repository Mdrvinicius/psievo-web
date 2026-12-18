import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react";
import SidebarClinica from "@/components/SidebarClinica";
import TopbarClinica from "@/components/TopbarClinica";
import { apiFetch, pegarUsuario } from "@/lib/auth";
import { toast } from "sonner";
import { X } from "lucide-react";

type Aviso = {
  id: string;
  titulo: string;
  conteudo: string;
  criado_em: string;
};

function Avisos() {
  const [nomeClinica, setNomeClinica] = useState("");
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [editando, setEditando] = useState<Aviso | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editConteudo, setEditConteudo] = useState("");
  const [confirmarRemocao, setConfirmarRemocao] = useState<Aviso | null>(null);

  // formulário
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");

  // nome da clinica (pro topo)
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario();
      if (usuario) setNomeClinica(usuario.nomeClinica ?? "");
    }
    carregarUsuario();
  }, []);

  // lista de avisos (função reutilizável)
  async function carregarAvisos() {
    try {
      const resposta = await apiFetch(`${API_URL}/clinica/avisos`);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setAvisos(Array.isArray(dados) ? dados : []);
    } catch {
      // falhou: deixa vazio
    }
  }
  useEffect(() => {
    carregarAvisos();
  }, []);

  async function publicarAviso() {
    if (titulo.trim() === "" || conteudo.trim() === "") {
      toast.error("Preencha título e conteúdo.");
      return;
    }

    try {
      const resposta = await apiFetch(`${API_URL}/clinica/avisos`, {
        method: "POST",
        body: JSON.stringify({ titulo: titulo, conteudo: conteudo }),
      });

      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível publicar.");
        return;
      }

      toast.success("Aviso publicado!");
      setTitulo("");
      setConteudo("");
      carregarAvisos();
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  async function salvarEdicao() {
    if (!editando) return;
    if (editTitulo.trim() === "" || editConteudo.trim() === "") {
      toast.error("Preencha título e conteúdo.");
      return;
    }

    try {
      const resposta = await apiFetch(`${API_URL}/clinica/avisos/${editando.id}`, {
        method: "PATCH",
        body: JSON.stringify({ titulo: editTitulo, conteudo: editConteudo }),
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível editar.");
        return;
      }
      toast.success("Aviso atualizado.");
      setEditando(null);
      carregarAvisos();
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  async function removerAviso() {
    if (!confirmarRemocao) return;
    try {
      const resposta = await apiFetch(`${API_URL}/clinica/avisos/${confirmarRemocao.id}`, {
        method: "DELETE",
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        toast.error(dados.message || "Não foi possível remover.");
        return;
      }
      toast.success("Aviso removido.");
      setConfirmarRemocao(null);
      carregarAvisos();
    } catch {
      toast.error("Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Avisos</h2>
            <p className="mt-1 text-sm text-muted">Publique avisos para seus pacientes.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Esquerda: Novo Aviso */}
              <div className="rounded-lg border border-line p-5">
                <h3 className="text-base font-bold text-ink">Novo Aviso</h3>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-ink">Título</label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                  />
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-ink">Conteúdo</label>
                  <textarea
                    value={conteudo}
                    onChange={(e) => setConteudo(e.target.value)}
                    rows={5}
                    placeholder="Escreva um aviso..."
                    className="mt-1 w-full resize-none rounded-lg border border-line p-3 text-sm"
                  />
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={publicarAviso}
                    className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                  >
                    Publicar aviso
                  </button>
                </div>
              </div>

              {/* Direita: lista de avisos */}
              <div className="flex flex-col gap-4">
                {avisos.length === 0 ? (
                  <p className="text-sm text-muted">Nenhum aviso publicado ainda.</p>
                ) : (
                  avisos.map((aviso) => (
                    <div key={aviso.id} className="rounded-lg border border-line p-5">
                      <p className="text-base font-bold text-ink">{aviso.titulo}</p>
                      <p className="mt-1 text-sm text-muted">{aviso.conteudo}</p>

                      <div className="mt-4 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditando(aviso);
                            setEditTitulo(aviso.titulo);
                            setEditConteudo(aviso.conteudo);
                          }}
                          className="rounded-lg border border-line px-4 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmarRemocao(aviso)}
                          className="rounded-lg border border-error px-4 py-1.5 text-sm font-medium text-error hover:bg-error-soft"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Modal Editar aviso */}
        {editando && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">Editar aviso</h3>
                <button type="button" onClick={() => setEditando(null)} className="rounded-lg p-1 text-muted hover:bg-appbg">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5">
                <label className="block text-sm font-medium text-ink">Título</label>
                <input
                  type="text"
                  value={editTitulo}
                  onChange={(e) => setEditTitulo(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                />

                <label className="mt-4 block text-sm font-medium text-ink">Conteúdo</label>
                <textarea
                  value={editConteudo}
                  onChange={(e) => setEditConteudo(e.target.value)}
                  rows={5}
                  className="mt-1 w-full resize-none rounded-lg border border-line p-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-line p-5">
                <button type="button" onClick={() => setEditando(null)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
                  Cancelar
                </button>
                <button type="button" onClick={salvarEdicao} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
                  Salvar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmar remoção */}
        {confirmarRemocao && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-ink">Remover aviso</h3>
              <p className="mt-2 text-sm text-muted">
                Tem certeza que deseja remover o aviso "{confirmarRemocao.titulo}"?
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setConfirmarRemocao(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg">
                  Cancelar
                </button>
                <button type="button" onClick={removerAviso} className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-soft">
                  Remover
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Avisos;
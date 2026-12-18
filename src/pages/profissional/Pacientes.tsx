import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { Link } from "react-router"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import StatusTag from "@/components/StatusTag"
import { Search, X } from "lucide-react"
import { toast } from "sonner"

type Paciente = {
  id: string
  nome: string
  codigo: string
  tipo: string               // "COM_ACESSO" | "SEM_ACESSO"
  status: string
  ultima_consulta: string | null
  pagamento_pendente: string | null
}

function Pacientes() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [aba, setAba] = useState<"ativos" | "desvinculados">("ativos")
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [termo, setTermo] = useState("")

  // modal Novo Paciente
  const [modalNovo, setModalNovo] = useState(false)
  const [novoNome, setNovoNome] = useState("")
  const [novoCpf, setNovoCpf] = useState("")
  const [novoNascimento, setNovoNascimento] = useState("")
  const [novoTelefone, setNovoTelefone] = useState("")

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

  // busca dos pacientes (função reutilizável)
  async function carregarPacientes() {
    try {
      let url = `${API_URL}/profissionais/pacientes`

      if (termo.trim() !== "") {
        url += `?busca=${termo.trim()}`
      } else if (aba === "desvinculados") {
        url += "?status=ENCERRADO"
      }

      const resposta = await apiFetch(url)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setPacientes(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou: deixa vazio
    }
  }

  // recarrega quando a aba muda
  useEffect(() => {
    carregarPacientes()
  }, [aba])

  function buscar() {
    carregarPacientes()
  }

  function formatarDinheiro(valor: string | null): string {
    if (!valor) return "—"
    const n = Number(valor)
    if (isNaN(n)) return "—"
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }

  async function cadastrarPaciente() {
    if (novoNome.trim() === "" || novoCpf.trim() === "") {
      toast.error("Preencha ao menos nome e CPF.")
      return
    }

    try {
      const resposta = await apiFetch(`${API_URL}/profissionais/pacientes`, {
        method: "POST",
        body: JSON.stringify({
          nome: novoNome,
          cpf: novoCpf.replace(/\D/g, ""),       // só números
          dataNascimento: novoNascimento,
          telefone: novoTelefone,
        }),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível cadastrar.")
        return
      }

      toast.success("Paciente cadastrado!")
      setModalNovo(false)
      // limpa o formulário
      setNovoNome("")
      setNovoCpf("")
      setNovoNascimento("")
      setNovoTelefone("")
      carregarPacientes()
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
            <h2 className="text-2xl font-bold text-ink">Pacientes</h2>
            <p className="mt-1 text-sm text-muted">Pacientes vinculados a você.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Topo: busca + Novo paciente */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    placeholder="Buscar paciente por nome..."
                    value={termo}
                    onChange={(e) => setTermo(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") buscar() }}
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
                onClick={() => setModalNovo(true)}
                className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
              >
                + Novo paciente
              </button>
            </div>

            {/* Abas */}
            <div className="mt-5 flex gap-2 border-b border-line">
              <button
                type="button"
                onClick={() => setAba("ativos")}
                className={`px-4 py-2 text-sm font-medium ${
                  aba === "ativos" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"
                }`}
              >
                Ativos
              </button>
              <button
                type="button"
                onClick={() => setAba("desvinculados")}
                className={`px-4 py-2 text-sm font-medium ${
                  aba === "desvinculados" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"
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
                    <th className="px-5 py-3 font-medium">Nome</th>
                    <th className="px-5 py-3 font-medium">Último atendimento</th>
                    <th className="px-5 py-3 font-medium">Pagamento</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-muted">Nenhum paciente encontrado.</td>
                    </tr>
                  ) : (
                    pacientes.map((pac) => (
                      <tr key={pac.id} className="border-b border-line last:border-0">
                        <td className="px-5 py-3 font-medium text-ink">{pac.nome}</td>
                        <td className="px-5 py-3 text-ink">
                          {pac.ultima_consulta
                            ? format(new Date(pac.ultima_consulta + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR })
                            : "—"}
                        </td>
                        <td className="px-5 py-3 text-ink">{formatarDinheiro(pac.pagamento_pendente)}</td>
                        <td className="px-5 py-3">
                          <StatusTag status={pac.tipo} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              className="rounded-lg border border-azure px-3 py-1.5 text-sm font-medium text-azure hover:bg-appbg"
                            >
                              Prontuário
                            </button>
                            <Link
                              to={`/profissional/pacientes/${pac.id}`}
                              className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                            >
                              Ver detalhes
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        {/* Modal Novo Paciente */}
        {modalNovo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h3 className="text-lg font-bold text-ink">Novo Paciente</h3>
                <button type="button" onClick={() => setModalNovo(false)} className="rounded-lg p-1 text-muted hover:bg-appbg">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-ink">Nome Completo</label>
                  <input
                    type="text"
                    placeholder="Nome do paciente"
                    value={novoNome}
                    onChange={(e) => setNovoNome(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink">CPF</label>
                  <input
                    type="text"
                    placeholder="000.000.000-00"
                    value={novoCpf}
                    onChange={(e) => setNovoCpf(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink">Data de nascimento</label>
                  <input
                    type="date"
                    value={novoNascimento}
                    onChange={(e) => setNovoNascimento(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink">Telefone</label>
                  <input
                    type="text"
                    placeholder="(99) 99999-9999"
                    value={novoTelefone}
                    onChange={(e) => setNovoTelefone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-line p-5">
                <button type="button" onClick={() => setModalNovo(false)} className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg">
                  Cancelar
                </button>
                <button type="button" onClick={cadastrarPaciente} className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
                  Cadastrar Paciente
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Pacientes
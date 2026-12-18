import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { Link } from "react-router"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { Search } from "lucide-react"

type ItemProntuario = {
  id_paciente: string
  nome: string
  codigo: string
  ultimo_registro: string | null
  registros: number
}

function Prontuario() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [aba, setAba] = useState<"ativos" | "desvinculados">("ativos")
  const [lista, setLista] = useState<ItemProntuario[]>([])
  const [termo, setTermo] = useState("")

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

  // busca dos prontuários (função reutilizável)
  async function carregarLista() {
    try {
      let url = `${API_URL}/prontuarios`

      if (termo.trim() !== "") {
        url += `?busca=${termo.trim()}`
      } else if (aba === "desvinculados") {
        url += "?status=DESVINCULADOS"
      }

      const resposta = await apiFetch(url)
      if (!resposta.ok) return
      const dados = await resposta.json()
      setLista(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou: deixa vazio
    }
  }

  useEffect(() => {
    carregarLista()
  }, [aba])

  function buscar() {
    carregarLista()
  }

  // formata timestamp (ex.: "2026-11-01 11:55:00+00") como "01/11/2026"
  function formatarData(valor: string | null): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Prontuário</h2>
            <p className="mt-1 text-sm text-muted">Prontuários dos seus pacientes, do mais recente ao mais antigo.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Busca */}
            <div className="flex flex-1 gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Buscar paciente..."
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

            {/* Abas */}
            <div className="mt-5 flex gap-2 border-b border-line">
              <button
                type="button"
                onClick={() => setAba("ativos")}
                className={`px-4 py-2 text-sm font-medium ${aba === "ativos" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
              >
                Ativos
              </button>
              <button
                type="button"
                onClick={() => setAba("desvinculados")}
                className={`px-4 py-2 text-sm font-medium ${aba === "desvinculados" ? "border-b-2 border-azure text-azure" : "text-muted hover:text-ink"}`}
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
                    <th className="hidden px-5 py-3 font-medium sm:table-cell">Último registro</th>
                    <th className="hidden px-5 py-3 font-medium sm:table-cell">Registros</th>
                    <th className="px-5 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-6 text-center text-muted">Nenhum prontuário encontrado.</td>
                    </tr>
                  ) : (
                    lista.map((item) => (
                      <tr key={item.id_paciente} className="border-b border-line last:border-0">
                        <td className="px-5 py-3 font-medium text-ink">{item.nome}</td>
                        <td className="hidden px-5 py-3 text-ink sm:table-cell">{formatarData(item.ultimo_registro)}</td>
                        <td className="hidden px-5 py-3 text-ink sm:table-cell">{item.registros} registros</td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <Link
                            to={`/profissional/prontuario/${item.id_paciente}`}
                            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
                          >
                            Abrir prontuário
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
      </div>
    </div>
  )
}

export default Prontuario
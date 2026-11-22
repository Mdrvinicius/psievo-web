import { useState, useEffect } from "react"
import SidebarClinica from "@/components/SidebarClinica"
import TopbarClinica from "@/components/TopbarClinica"
import { apiFetch, pegarUsuario } from "@/lib/auth"
import { Plus, X, Search  } from "lucide-react"
import { toast } from "sonner"
import StatusTag from "@/components/StatusTag"  

// um profissional vinculado à clínica
type ProfissionalVinculado = {
  id_vinculo: string
  status: string
  id_profissional: string
  nome: string
  registro: string
  rqe: string | null
  profissao: string
}

type ResultadoBusca = {   // <-- NOVO
  id: string
  nome: string
  registro: string
  rqe: string | null
  profissao: string
  codigo: string
}

function ProfissionaisClinica() {
  const [nomeClinica, setNomeClinica] = useState("")
  const [profissionais, setProfissionais] = useState<ProfissionalVinculado[]>([])
  const [modalAberto, setModalAberto] = useState(false) 

  const [termo, setTermo] = useState("")                                    // <-- NOVO
  const [resultados, setResultados] = useState<ResultadoBusca[]>([])        // <-- NOVO
  const [buscou, setBuscou] = useState(false)   

  const [confirmacao, setConfirmacao] = useState<{ idVinculo: string; acao: "INATIVAR" | "REATIVAR"; nome: string } | null>(null)   // <-- NOVO
  // nome da clínica pro topo
  useEffect(() => {
    async function carregarUsuario() {
      const usuario = await pegarUsuario()
      if (usuario && usuario.nomeClinica) {
        setNomeClinica(usuario.nomeClinica)
      }
    }
    carregarUsuario()
  }, [])

  // lista de profissionais vinculados
  useEffect(() => {
    async function carregarProfissionais() {
      try {
        const resposta = await apiFetch("http://localhost:3000/vinculos/clinica/meus-profissionais")
        if (!resposta.ok) return
        const dados = await resposta.json()
        setProfissionais(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou: deixa vazio
      }
    }
    carregarProfissionais()
  }, [])


  async function handleBuscar() {
  if (termo.trim() === "") return

  try {
    const ehCodigo = /^\d+$/.test(termo.trim())
    const query = ehCodigo ? `codigo=${termo.trim()}` : `nome=${termo.trim()}`

    const resposta = await apiFetch(`http://localhost:3000/profissionais?${query}`)
    if (!resposta.ok) return
    const dados = await resposta.json()

    setResultados(Array.isArray(dados) ? dados : [])
    setBuscou(true)
  } catch {
    // falhou: ignora
  }
}

async function handleSolicitar(idProfissional: string) {
  try {
    const resposta = await apiFetch("http://localhost:3000/vinculos/clinica", {
      method: "POST",
      body: JSON.stringify({ idProfissional: idProfissional }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível solicitar o vínculo.")
      return
    }

    toast.success("Solicitação enviada!")
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function mudarSituacao(idVinculo: string, acao: "INATIVAR" | "REATIVAR") {
  try {
    const resposta = await apiFetch(`http://localhost:3000/vinculos/clinica/${idVinculo}/situacao`, {
      method: "PATCH",
      body: JSON.stringify({ acao: acao }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível alterar a situação.")
      return
    }

    toast.success(acao === "INATIVAR" ? "Profissional inativado." : "Profissional reativado.")
recarregarProfissionais()
setConfirmacao(null)   // <-- NOVO: fecha o modal
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

async function recarregarProfissionais() {
  try {
    const resposta = await apiFetch("http://localhost:3000/vinculos/clinica/meus-profissionais")
    if (!resposta.ok) return
    const dados = await resposta.json()
    setProfissionais(Array.isArray(dados) ? dados : [])
  } catch {
    // falhou: deixa como está
  }
}

useEffect(() => {
  recarregarProfissionais()
}, [])

  

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título + botão */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Profissionais</h2>
              <p className="mt-1 text-sm text-muted">Gerencie profissionais da clínica.</p>
            </div>
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              <Plus className="h-4 w-4" />
              Novo profissional
            </button>
          </div>

          {/* Tabela */}
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Profissional</th>
                  <th className="px-5 py-3 font-medium">Especialidade</th>
                  <th className="px-5 py-3 font-medium">Registro</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {profissionais.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-muted">
                      Nenhum profissional vinculado ainda.
                    </td>
                  </tr>
                ) : (
                  profissionais.map((prof) => (
                    <tr key={prof.id_vinculo} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 font-medium text-ink">{prof.nome}</td>
                      <td className="px-5 py-3 text-ink">
                        {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"}
                      </td>
                      <td className="px-5 py-3 text-ink">{prof.registro}</td>
                     <td className="px-5 py-3">
  <StatusTag status={prof.status} />   {/* <-- MUDOU */}
</td>
                      <td className="px-5 py-3 text-right">
  {prof.status === "ATIVO" && (
    <button
      type="button"
      onClick={() => setConfirmacao({ idVinculo: prof.id_vinculo, acao: "INATIVAR", nome: prof.nome })} 
      className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-appbg"
    >
      Inativar
    </button>
  )}

  {prof.status === "INATIVO" && (
    <button
      type="button"
      onClick={() => setConfirmacao({ idVinculo: prof.id_vinculo, acao: "REATIVAR", nome: prof.nome })}
      className="rounded-lg border border-azure px-3 py-1.5 text-sm font-medium text-azure hover:bg-appbg"
    >
      Reativar
    </button>
  )}

  {prof.status === "SOLICITADO" && (
    <span className="text-xs text-muted">Aguardando aceite</span>
  )}
</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      {/* Modal de convite */}
{modalAberto && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-2xl rounded-xl bg-white shadow-lg">
      {/* Cabeçalho do modal */}
      <div className="flex items-start justify-between border-b border-line p-5">
        <div>
          <h3 className="text-lg font-bold text-ink">Convidar profissional</h3>
          <p className="mt-1 text-sm text-muted">Busque pelo nome ou pelo código que o profissional informou.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalAberto(false)}
          className="rounded-lg p-1 text-muted hover:bg-appbg"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Corpo do modal (a busca entra aqui no próximo passo) */}
      <div className="p-5">
        <div className="p-5">
  {/* Campo de busca */}
  <div className="flex flex-col gap-3 sm:flex-row">
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="text"
        placeholder="Nome ou código do profissional..."
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm"
      />
    </div>
    <button
      type="button"
      onClick={handleBuscar}
      className="rounded-lg bg-azure px-6 py-2 text-sm font-semibold text-white hover:bg-royal"
    >
      Buscar
    </button>
  </div>

  {/* Resultados */}
  {buscou && (
    <div className="mt-5">
      <p className="text-sm font-medium text-ink">Resultados</p>

      {resultados.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhum profissional encontrado.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {resultados.map((prof) => (
            <div
              key={prof.id}
              className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold text-ink">{prof.nome}</p>
                <p className="text-xs text-muted">
                  {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | {prof.registro}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSolicitar(prof.id)}
                className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
              >
                Solicitar vínculo
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )}
</div>
      </div>
    </div>
  </div>
)}


{/* Modal de confirmação de inativar/reativar */}
{confirmacao && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
      <h3 className="text-lg font-bold text-ink">
        {confirmacao.acao === "INATIVAR" ? "Inativar profissional" : "Reativar profissional"}
      </h3>
      <p className="mt-2 text-sm text-muted">
        {confirmacao.acao === "INATIVAR"
          ? `Tem certeza que deseja inativar ${confirmacao.nome}? Ele não aparecerá na agenda enquanto estiver inativo.`
          : `Deseja reativar ${confirmacao.nome}? Ele voltará a aparecer normalmente.`}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setConfirmacao(null)}
          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-appbg"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => mudarSituacao(confirmacao.idVinculo, confirmacao.acao)}
          className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Confirmar
        </button>
      </div>
    </div>
  </div>
)}


    </div>
  )
}

export default ProfissionaisClinica
import { Link } from "react-router"
import { useState, useEffect } from "react"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"
import { Search } from "lucide-react"
import SidebarPaciente from "@/components/SidebarPaciente"
import TopbarPaciente from "@/components/TopbarPaciente"
import { toast } from "sonner"
import StatusTag from "@/components/StatusTag"

type Profissional = {
  id: string
  nome: string
  registro: string
  rqe: string | null
  profissao: "PSICOLOGO" | "PSIQUIATRA"
  codigo: string
}

type MeuProfissional = {
  id_vinculo: string
  status: string
  id_profissional: string
  nome: string
  registro: string
  rqe: string | null
  profissao: string
}

type Clinica = {   // <-- NOVO
  id: string
  nome: string
  codigo: string
  cnpj: string
}

type MinhaClinica = {   // <-- NOVO
  id_vinculo: string
  status: string
  id_clinica: string
  nome: string
  codigo: string
}

function Profissionais() {
  const [aba, setAba] = useState<"profissionais" | "clinicas">("profissionais")   // <-- NOVO

  const [termo, setTermo] = useState("")
  const [resultados, setResultados] = useState<Profissional[]>([])
  const [buscou, setBuscou] = useState(false)
  const [erro, setErro] = useState("")

  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")

  const [meusProfissionais, setMeusProfissionais] = useState<MeuProfissional[]>([])

  const [termoClinica, setTermoClinica] = useState("")                 // <-- NOVO
const [resultadosClinica, setResultadosClinica] = useState<Clinica[]>([])   // <-- NOVO
const [buscouClinica, setBuscouClinica] = useState(false)            // <-- NOVO
const [erroClinica, setErroClinica] = useState("")   
const [minhasClinicas, setMinhasClinicas] = useState<MinhaClinica[]>([]) 


  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario) {
        setNome(usuario.nome)
        setCargo(cargoExibido(usuario))
      }
    }
    carregar()
  }, [])

  async function carregarMeus() {
  try {
    const resposta = await apiFetch("http://localhost:3000/vinculos/meus-profissionais")
    if (!resposta.ok) return
    const dados = await resposta.json()
    setMeusProfissionais(Array.isArray(dados) ? dados : [])
  } catch {
    // falhou: deixa vazio
  }
}

useEffect(() => {
  carregarMeus()
}, [])

  async function carregarMinhasClinicas() {
  try {
    const resposta = await apiFetch("http://localhost:3000/clinica/minhas")
    if (!resposta.ok) return
    const dados = await resposta.json()
    setMinhasClinicas(Array.isArray(dados) ? dados : [])
  } catch {
    // falhou: deixa vazio
  }
}

useEffect(() => {
  carregarMinhasClinicas()
}, [])

  async function handleBuscar() {
    setErro("")

    if (termo.trim() === "") {
      setErro("Digite um nome ou código para buscar.")
      return
    }

    try {
      const ehCodigo = /^\d+$/.test(termo.trim())
      const query = ehCodigo ? `codigo=${termo.trim()}` : `nome=${termo.trim()}`

      const resposta = await apiFetch(`http://localhost:3000/profissionais?${query}`)

      if (!resposta.ok) {
        setErro("Não foi possível buscar. Faça login novamente.")
        return
      }
      const dados = await resposta.json()

      setResultados(Array.isArray(dados) ? dados : [])
      setBuscou(true)
    } catch {
      setErro("Não foi possível realizar a busca.")
    }
  }

  async function handleSolicitar(idProfissional: string) {
    try {
      const resposta = await apiFetch("http://localhost:3000/vinculos", {
        method: "POST",
        body: JSON.stringify({ idProfissional: idProfissional }),
      })

      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível solicitar o vínculo.")
        return
      }

      toast.success("Solicitação enviada!")
      carregarMeus()
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    }
  }

  async function handleBuscarClinica() {
  setErroClinica("")

  if (termoClinica.trim() === "") {
    setErroClinica("Digite um nome ou código para buscar.")
    return
  }

  try {
    const ehCodigo = /^\d+$/.test(termoClinica.trim())
    const query = ehCodigo ? `codigo=${termoClinica.trim()}` : `nome=${termoClinica.trim()}`

    const resposta = await apiFetch(`http://localhost:3000/clinica/buscar?${query}`)

    if (!resposta.ok) {
      setErroClinica("Não foi possível buscar. Faça login novamente.")
      return
    }
    const dados = await resposta.json()

    setResultadosClinica(Array.isArray(dados) ? dados : [])
    setBuscouClinica(true)
  } catch {
    setErroClinica("Não foi possível realizar a busca.")
  }
}

async function handleSolicitarClinica(idClinica: string) {
  try {
    const resposta = await apiFetch("http://localhost:3000/clinica/solicitar-vinculo", {
      method: "POST",
      body: JSON.stringify({ idClinica: idClinica }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível solicitar o vínculo.")
      return
    }

    toast.success("Solicitação enviada, aguardando a clínica aceitar.")
    carregarMinhasClinicas()
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Profissionais / Clínicas</h2>
            <p className="mt-1 text-sm text-muted">
              Busque um profissional ou uma clínica e solicite vínculo.
            </p>
          </div>

          {/* Abas */}
          <div className="flex gap-2 border-b border-line">
            <button
              type="button"
              onClick={() => setAba("profissionais")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "profissionais"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Profissionais
            </button>
            <button
              type="button"
              onClick={() => setAba("clinicas")}
              className={`px-4 py-2 text-sm font-medium ${
                aba === "clinicas"
                  ? "border-b-2 border-azure text-azure"
                  : "text-muted hover:text-ink"
              }`}
            >
              Clínicas
            </button>
          </div>

          {/* Aba Profissionais */}
          {aba === "profissionais" && (
            <div className="flex flex-col rounded-xl border border-line bg-white p-5">
              {/* BOX INTERNA: só a parte de buscar */}
              <div className="rounded-lg border border-line bg-appbg p-4">
                <h3 className="text-base font-bold text-ink">Buscar novo profissional</h3>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      placeholder="Nome ou código do profissional..."
                      value={termo}
                      onChange={(e) => setTermo(e.target.value)}
                      className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm"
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
              </div>

              {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}

              {/* Resultado da busca */}
              {buscou && (
                <div className="mt-5">
                  <p className="text-sm font-medium text-muted">Resultado da busca</p>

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

              {/* Meus profissionais (vinculados) */}
              <div className="mt-6">
                <h3 className="text-base font-bold text-ink">Meus profissionais</h3>

                {meusProfissionais.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">Você ainda não tem profissionais vinculados.</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {meusProfissionais.map((prof) => (
                      <div
                        key={prof.id_vinculo}
                        className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-ink">{prof.nome}</p>
                          <p className="text-xs text-muted">
                            {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | {prof.registro}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <StatusTag status={prof.status} />

                          {prof.status === "ATIVO" && (
                            <Link
                              to={`/paciente/agendar?profissional=${prof.id_profissional}`}
                              className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
                            >
                              Agendar
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {aba === "clinicas" && (
  <div className="flex flex-col rounded-xl border border-line bg-white p-5"> 
    {/* Box de busca */}
    <div className="rounded-lg border border-line bg-appbg p-4">
      <h3 className="text-base font-bold text-ink">Buscar nova clínica</h3>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Nome ou código da clínica..."
            value={termoClinica}
            onChange={(e) => setTermoClinica(e.target.value)}
            className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={handleBuscarClinica}
          className="rounded-lg bg-azure px-6 py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Buscar
        </button>
      </div>
    </div>

    {erroClinica && <p className="mt-3 text-sm text-red-600">{erroClinica}</p>}

    {/* Resultados */}
    {buscouClinica && (
      <div className="mt-5">
        <p className="text-sm font-medium text-muted">Resultado da busca</p>

        {resultadosClinica.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nenhuma clínica encontrada.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {resultadosClinica.map((clinica) => (
              <div
                key={clinica.id}
                className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-ink">{clinica.nome}</p>
                  <p className="text-xs text-muted">Código: {clinica.codigo}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSolicitarClinica(clinica.id)}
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

    {/* Minhas clínicas (vinculadas) */}
<div className="mt-6">
  <h3 className="text-base font-bold text-ink">Minhas clínicas</h3>

  {minhasClinicas.length === 0 ? (
    <p className="mt-3 text-sm text-muted">Você ainda não tem clínicas vinculadas.</p>
  ) : (
    <div className="mt-3 flex flex-col gap-3">
      {minhasClinicas.map((clinica) => (
        <div
          key={clinica.id_vinculo}
          className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
        >
          <div>
            <p className="text-sm font-bold text-ink">{clinica.nome}</p>
            <p className="text-xs text-muted">Código: {clinica.codigo}</p>
          </div>

          <StatusTag status={clinica.status} />
        </div>
      ))}
    </div>
  )}
</div>
  </div>
)}
        </main>
      </div>
    </div>
  )
}

export default Profissionais
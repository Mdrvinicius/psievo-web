import { API_URL } from "../../lib/api"
import { useState, useEffect } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import SidebarPaciente from "@/components/SidebarPaciente"
import TopbarPaciente from "@/components/TopbarPaciente"
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth"

type Aviso = {
  id: string
  titulo: string
  conteudo: string
  criado_em: string
  id_profissional: string
  nome_profissional: string
}

type ProfissionalVinculado = {
  id_profissional: string
  nome: string
  status: string
}

function Avisos() {
  const [nome, setNome] = useState("")
  const [cargo, setCargo] = useState("")
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [profissionais, setProfissionais] = useState<ProfissionalVinculado[]>([])
  const [filtroProf, setFiltroProf] = useState("")   // "" = todos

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

  // profissionais (pro dropdown de filtro) — sem repetir os que vêm via clínica
  useEffect(() => {
    async function carregarProfissionais() {
      try {
        const resposta = await apiFetch(`${API_URL}/vinculos/meus-profissionais`)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setProfissionais(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou
      }
    }
    carregarProfissionais()
  }, [])

  // avisos — recarrega quando o filtro muda
  useEffect(() => {
    async function carregarAvisos() {
      try {
        let url = `${API_URL}/avisos/meus`
        if (filtroProf) {
          url += `?idProfissional=${filtroProf}`
        }
        const resposta = await apiFetch(url)
        if (!resposta.ok) return
        const dados = await resposta.json()
        setAvisos(Array.isArray(dados) ? dados : [])
      } catch {
        // falhou
      }
    }
    carregarAvisos()
  }, [filtroProf])

  function formatarData(valor: string | null): string {
    if (!valor) return "—"
    const somenteData = valor.split(" ")[0].split("T")[0]
    const d = new Date(somenteData + "T00:00:00")
    if (isNaN(d.getTime())) return "—"
    return format(d, "dd/MM/yyyy", { locale: ptBR })
  }

  // lista única de profissionais pro dropdown (sem repetir nome)
  const profsUnicos = Array.from(
    new Map(profissionais.map((p) => [p.id_profissional, p.nome])).entries()
  )

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarPaciente />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Avisos</h2>
            <p className="mt-1 text-sm text-muted">Recados dos seus profissionais.</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5">
            {/* Filtro por profissional */}
            <div>
              <select
                value={filtroProf}
                onChange={(e) => setFiltroProf(e.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
              >
                <option value="">Profissionais: Todos</option>
                {profsUnicos.map(([id, nomeProf]) => (
                  <option key={id} value={id}>{nomeProf}</option>
                ))}
              </select>
            </div>

            {/* Lista de avisos */}
            <div className="mt-5 flex flex-col gap-4">
              {avisos.length === 0 ? (
                <p className="text-sm text-muted">Nenhum aviso.</p>
              ) : (
                avisos.map((aviso) => (
                  <div key={aviso.id} className="rounded-lg border border-line p-5">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-base font-bold text-ink">{aviso.titulo}</p>
                      <p className="shrink-0 text-xs text-muted">{formatarData(aviso.criado_em)}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted">{aviso.conteudo}</p>
                    <p className="mt-2 text-xs text-muted">{aviso.nome_profissional}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Avisos
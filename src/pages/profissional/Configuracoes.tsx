import { useState, useEffect, type FormEvent } from "react"
import SidebarProfissional from "@/components/SidebarProfissional"
import TopbarProfissional from "@/components/TopbarProfissional"
import { pegarUsuario, cargoExibido, apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"
import { toast } from "sonner"

function especialidadeLabel(profissao: string): string {
  if (profissao === "PSICOLOGO") return "Psicólogo"
  if (profissao === "PSIQUIATRA") return "Psiquiatra"
  return profissao
}

function Configuracoes() {
  const [nomeTopo, setNomeTopo] = useState("")
  const [cargoTopo, setCargoTopo] = useState("")

  // dados do perfil
  const [nome, setNome] = useState("")
  const [especialidade, setEspecialidade] = useState("")
  const [email, setEmail] = useState("")
  const [registro, setRegistro] = useState("")
  const [telefone, setTelefone] = useState("")
  const [salvandoPerfil, setSalvandoPerfil] = useState(false)

  // segurança
  const [senhaAtual, setSenhaAtual] = useState("")
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [alterandoSenha, setAlterandoSenha] = useState(false)

  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario) {
        setNomeTopo(usuario.nome)
        setCargoTopo(cargoExibido(usuario))
      }
      try {
        const resposta = await apiFetch(`${API_URL}/conta`)
        if (resposta.ok) {
          const d = await resposta.json()
          setNome(d.nome ?? "")
          setEspecialidade(especialidadeLabel(d.profissao ?? ""))
          setEmail(d.email ?? "")
          setRegistro(d.registro ?? "")
          setTelefone(d.telefone ?? "")
        }
      } catch {
        // mantém vazio
      }
    }
    carregar()
  }, [])

  async function salvarPerfil(e: FormEvent) {
    e.preventDefault()
    setSalvandoPerfil(true)
    try {
      const resposta = await apiFetch(`${API_URL}/conta`, {
        method: "PATCH",
        body: JSON.stringify({ nome, email, telefone, registro }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível salvar o perfil.")
        return
      }
      toast.success("Perfil atualizado!")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    } finally {
      setSalvandoPerfil(false)
    }
  }

  async function alterarSenha(e: FormEvent) {
    e.preventDefault()
    if (novaSenha !== confirmarSenha) {
      toast.error("A nova senha e a confirmação não coincidem.")
      return
    }
    if (novaSenha.length < 8) {
      toast.error("A senha deve ter no mínimo 8 caracteres.")
      return
    }
    setAlterandoSenha(true)
    try {
      const resposta = await apiFetch(`${API_URL}/conta/trocar-senha`, {
        method: "POST",
        body: JSON.stringify({ senhaAtual, novaSenha }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível alterar a senha.")
        return
      }
      toast.success("Senha alterada com sucesso!")
      setSenhaAtual("")
      setNovaSenha("")
      setConfirmarSenha("")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    } finally {
      setAlterandoSenha(false)
    }
  }

  const labelCls = "text-sm text-muted"
  const inputCls =
    "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-azure"

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarProfissional />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarProfissional nome={nomeTopo} cargo={cargoTopo} />
        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Configurações</h2>
            <p className="mt-1 text-sm text-muted">Gerencie os seus dados e a sua conta.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Dados do perfil */}
            <form onSubmit={salvarPerfil} className="rounded-xl border border-line bg-white p-6">
              <h3 className="text-lg font-bold text-ink">Dados do perfil</h3>

              <div className="mt-5 flex flex-col gap-4">
                <div>
                  <label className={labelCls}>Nome Completo</label>
                  <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Especialidade</label>
                  <input className={`${inputCls} bg-appbg text-muted`} value={especialidade} disabled />
                </div>
                <div>
                  <label className={labelCls}>E-mail</label>
                  <input
                    type="email"
                    className={inputCls}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Registro (CRP/CRM)</label>
                    <input
                      className={inputCls}
                      value={registro}
                      onChange={(e) => setRegistro(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Telefone</label>
                    <input
                      className={inputCls}
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={salvandoPerfil}
                  className="rounded-lg bg-azure px-5 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-60"
                >
                  {salvandoPerfil ? "Salvando..." : "Salvar perfil"}
                </button>
              </div>
            </form>

            {/* Segurança */}
            <form onSubmit={alterarSenha} className="rounded-xl border border-line bg-white p-6">
              <h3 className="text-lg font-bold text-ink">Segurança</h3>

              <div className="mt-5 flex flex-col gap-4">
                <div>
                  <label className={labelCls}>Senha atual</label>
                  <input
                    type="password"
                    className={inputCls}
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nova senha</label>
                  <input
                    type="password"
                    className={inputCls}
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Confirmar nova senha</label>
                  <input
                    type="password"
                    className={inputCls}
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                  />
                </div>
                <p className="text-xs text-muted">A senha deve ter no mínimo 8 caracteres.</p>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={alterandoSenha}
                  className="rounded-lg bg-azure px-5 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-60"
                >
                  {alterandoSenha ? "Alterando..." : "Alterar senha"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Configuracoes

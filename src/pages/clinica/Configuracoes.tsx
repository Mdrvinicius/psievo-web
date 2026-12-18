import { useState, useEffect, type FormEvent } from "react"
import SidebarClinica from "@/components/SidebarClinica"
import TopbarClinica from "@/components/TopbarClinica"
import { apiFetch } from "@/lib/auth"
import { API_URL } from "@/lib/api"
import { toast } from "sonner"

type Aba = "dados" | "gerencia" | "seguranca"

function Configuracoes() {
  const [aba, setAba] = useState<Aba>("dados")

  // dados da clínica
  const [nomeClinica, setNomeClinica] = useState("")
  const [cnpj, setCnpj] = useState("")
  const [telefone, setTelefone] = useState("")
  const [emailContato, setEmailContato] = useState("")
  const [salvando, setSalvando] = useState(false)

  // segurança
  const [senhaAtual, setSenhaAtual] = useState("")
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [alterandoSenha, setAlterandoSenha] = useState(false)

  async function carregar() {
    try {
      const resposta = await apiFetch(`${API_URL}/conta`)
      if (resposta.ok) {
        const d = await resposta.json()
        setNomeClinica(d.nomeClinica ?? "")
        setCnpj(d.cnpj ?? "")
        setTelefone(d.telefone ?? "")
        setEmailContato(d.emailContato ?? "")
      }
    } catch {
      // mantém vazio
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  async function salvarDados(e: FormEvent) {
    e.preventDefault()
    setSalvando(true)
    try {
      const resposta = await apiFetch(`${API_URL}/conta`, {
        method: "PATCH",
        body: JSON.stringify({ nomeClinica, cnpj, telefone, emailContato }),
      })
      if (!resposta.ok) {
        const dados = await resposta.json()
        toast.error(dados.message || "Não foi possível salvar.")
        return
      }
      toast.success("Dados da clínica atualizados!")
    } catch {
      toast.error("Não foi possível conectar ao servidor.")
    } finally {
      setSalvando(false)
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

  function classeAba(a: Aba) {
    const base = "rounded-lg px-4 py-3 text-left text-sm font-medium"
    return aba === a ? `${base} bg-azure text-white` : `${base} text-ink hover:bg-appbg`
  }

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />
        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Configurações</h2>
            <p className="mt-1 text-sm text-muted">Dados da clínica e da sua conta.</p>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Abas */}
            <div className="flex shrink-0 flex-col gap-2 lg:w-56">
              <button type="button" onClick={() => setAba("dados")} className={classeAba("dados")}>
                Dados da clínica
              </button>
              <button type="button" onClick={() => setAba("gerencia")} className={classeAba("gerencia")}>
                Gerência
              </button>
              <button type="button" onClick={() => setAba("seguranca")} className={classeAba("seguranca")}>
                Segurança
              </button>
            </div>

            {/* Conteúdo da aba */}
            <div className="flex-1">
              {aba === "dados" && (
                <form onSubmit={salvarDados} className="rounded-xl border border-line bg-white p-6">
                  <h3 className="text-lg font-bold text-ink">Dados da clínica</h3>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Nome da clínica</label>
                      <input
                        className={inputCls}
                        value={nomeClinica}
                        onChange={(e) => setNomeClinica(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>CNPJ</label>
                      <input className={inputCls} value={cnpj} onChange={(e) => setCnpj(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Telefone</label>
                      <input
                        className={inputCls}
                        value={telefone}
                        onChange={(e) => setTelefone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>E-mail de contato</label>
                      <input
                        type="email"
                        className={inputCls}
                        value={emailContato}
                        onChange={(e) => setEmailContato(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={carregar}
                      className="rounded-lg border border-line px-5 py-2 text-sm font-medium text-ink hover:bg-appbg"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={salvando}
                      className="rounded-lg bg-azure px-5 py-2 text-sm font-semibold text-white hover:bg-royal disabled:opacity-60"
                    >
                      {salvando ? "Salvando..." : "Salvar Alterações"}
                    </button>
                  </div>
                </form>
              )}

              {aba === "gerencia" && (
                <div className="rounded-xl border border-line bg-white p-6">
                  <h3 className="text-lg font-bold text-ink">Gerência</h3>
                  <p className="mt-4 text-sm text-muted">Em breve.</p>
                </div>
              )}

              {aba === "seguranca" && (
                <form onSubmit={alterarSenha} className="rounded-xl border border-line bg-white p-6">
                  <h3 className="text-lg font-bold text-ink">Segurança</h3>

                  <div className="mt-5 flex max-w-md flex-col gap-4">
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
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Configuracoes

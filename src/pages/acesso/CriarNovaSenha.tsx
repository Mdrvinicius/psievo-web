import { API_URL } from "../../lib/api"
import { Link, useSearchParams, useNavigate } from "react-router"
import { useState } from "react"

function CriarNovaSenha() {

  const [searchParams] = useSearchParams()         // <-- NOVO
  const token = searchParams.get("token") || ""    // <-- NOVO

  const [novaSenha, setNovaSenha] = useState("")              // <-- NOVO
  const [confirmarSenha, setConfirmarSenha] = useState("")    // <-- NOVO
  const [erro, setErro] = useState("")                        // <-- NOVO
  const [sucesso, setSucesso] = useState("")                  // <-- NOVO
  const navigate = useNavigate()

  async function handleTrocarSenha() {
  // 1) validação do front: as duas senhas têm que bater
  if (novaSenha !== confirmarSenha) {
    setErro("As senhas não coincidem.")
    return
  }
  setErro("")

  // 2) enviar token + nova senha pro back
  try {
    const resposta = await fetch(`${API_URL}/auth/trocar-senha`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token, novaSenha: novaSenha }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      setErro(dados.message || "Link de recuperação inválido ou expirado.")
      return
    }

    // 3) deu certo: avisa e manda pro login
    setSucesso("Senha alterada com sucesso! Redirecionando para o login...")
    setTimeout(() => navigate("/"), 2000)
  } catch {
    setErro("Não foi possível conectar ao servidor.")
  }
}

  return (
    <div className="flex min-h-svh items-center justify-center bg-appbg">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-center text-2xl font-bold">
          <span className="text-azure">Psi</span>
          <span className="text-muted">Evo</span>
        </h1>
        <p className="mt-2 text-center text-lg font-semibold text-ink">Criar nova senha</p>
        <p className="mt-2 text-center text-sm text-muted">
          Olá, Maria. Defina a sua nova senha de acesso.
        </p>

        <div className="mt-6">
          <label className="block text-sm font-medium text-ink">Nova senha</label>
          <input
            type="password"
            placeholder="••••••••"
            value={novaSenha}                                 // <-- NOVO
            onChange={(e) => setNovaSenha(e.target.value)}    // <-- NOVO
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-ink">Confirmar nova senha</label>
          <input
            type="password"
            placeholder="••••••••"
            value={confirmarSenha}                                 // <-- NOVO
            onChange={(e) => setConfirmarSenha(e.target.value)}    // <-- NOVO
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-muted">A senha deve ter no mínimo 8 caracteres.</p>
        </div>

        {erro && <p className="mt-4 text-sm text-red-600">{erro}</p>}         {/* <-- NOVO */}
        {sucesso && <p className="mt-4 text-sm text-green-700">{sucesso}</p>}  {/* <-- NOVO */}

        <button
          type="button"
          onClick={handleTrocarSenha}
          className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Redefinir senha
        </button>

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-azure hover:underline">
            ← Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default CriarNovaSenha
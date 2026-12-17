import { API_URL } from "../../lib/api"
import {Link} from "react-router"
import { useState} from "react";

function RecuperarSenha() {

   const [email, setEmail] = useState("")          // <-- NOVO
   const [mensagem, setMensagem] = useState("")

   async function handleEnviar() {
    try {
      await fetch(`${API_URL}/auth/recuperar-senha`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email }),
      })
    } catch {
      // se nem conectar, não revela nada — mostramos a mesma mensagem genérica
    }

    // mensagem genérica SEMPRE, deu certo ou não
    setMensagem("Se o e-mail estiver cadastrado, enviamos um link de recuperação.")
  }


  return (

    <div className="flex min-h-svh items-center justify-center bg-appbg">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-center text-2xl font-bold">
          <span className="text-azure">Psi</span>
          <span className="text-muted">Evo</span>
        </h1>
        <p className="mt-2 text-center text-lg font-semibold text-ink">Recuperar senha</p>
        <p className="mt-2 text-center text-sm text-muted">
          Informe seu e-mail cadastrado e enviaremos as instruções para criar uma nova senha.
        </p>

        <div className="mt-6">
          <label className="block text-sm font-medium text-ink">E-mail</label>
          <input
            type="email"
            placeholder="seu@email.com"
            value={email}                                 
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
        </div>

        <button
          type="button"
          onClick={handleEnviar}  
          className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Enviar instruções
        </button>

        {mensagem && <p className="mt-4 text-sm text-green-700">{mensagem}</p>}   {/* <-- NOVO */}

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-azure hover:underline">
            ← Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RecuperarSenha
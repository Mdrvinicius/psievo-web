import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { salvarToken, pegarPapel } from "@/lib/auth"; // <-- NOVO

function Login() {
  const [email, setEmail] = useState(""); // <-- NOVO
  const [senha, setSenha] = useState(""); // <-- NOVO
  const [erro, setErro] = useState(""); // <-- NOVO
  const navigate = useNavigate(); // <-- NOVO

  // <-- NOVO: roda ao clicar em "Entrar"
  async function handleLogin() {
    setErro("");
    try {
      const resposta = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, senha: senha }),
      });

      if (!resposta.ok) {
        const dados = await resposta.json();
        setErro(dados.message || "Email ou senha inválidos.");
        return;
      }

      // deu certo: pega o token da resposta
      const dados = await resposta.json();
      salvarToken(dados.token); // <-- MUDOU: usa a central em vez do localStorage direto

      const papel = pegarPapel();

      if (papel === "PACIENTE") {
        navigate("/paciente/painel");
      } else if (papel === "PROFISSIONAL") {
        navigate("/profissional/painel");
      } else if (papel === "ADMIN") {
        navigate("/clinica/painel");
      } else {
        // papel desconhecido: por segurança, volta pro login
        setErro("Não foi possível identificar seu perfil.");
      }

    } catch {
      setErro("Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-appbg">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-center text-2xl font-bold">
          <span className="text-azure">Psi</span>
          <span className="text-muted">Evo</span>
        </h1>
        <p className="mt-1 text-sm text-muted">Evolução que transforma</p>

        <div className="mt-6">
          <label className="block text-sm font-medium text-ink">E-mail</label>
          <input
            type="email"
            placeholder="voce@exemplo.com"
            value={email} // <-- NOVO
            onChange={(e) => setEmail(e.target.value)} // <-- NOVO
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-ink">Senha</label>
          <input
            type="password"
            placeholder="••••••••"
            value={senha} // <-- NOVO
            onChange={(e) => setSenha(e.target.value)} // <-- NOVO
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
        </div>

        {erro && <p className="mt-4 text-sm text-red-600">{erro}</p>}

        <button
          type="button"
          onClick={handleLogin}
          className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Entrar
        </button>

        <p className="mt-4 text-center text-sm text-muted">
          <Link to="/recuperar-senha" className="text-azure hover:underline">
            Esqueci minha senha
          </Link>
        </p>

        <p className="mt-4 text-center text-sm text-muted">
          {" "}
          {/* <-- NOVO */}
          Não tem uma conta?{" "}
          <Link to="/cadastro" className="text-azure hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

import { API_URL } from "../../lib/api"
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { salvarToken, pegarPapel } from "@/lib/auth"; // <-- NOVO
import Logo from "@/components/Logo"; 
import { ArrowLeft, Mail, Lock, Eye, EyeOff, Calendar, Bell, ShieldCheck  } from "lucide-react";   // <-- NOVO

const beneficios = [
  { icone: Calendar, texto: "Sua agenda do dia, pronta ao entrar" },
  { icone: Bell, texto: "Lembretes enviados aos pacientes por você" },
  { icone: ShieldCheck, texto: "Acesso separado por perfil, conforme a LGPD" },
];

function Login() {
  const [email, setEmail] = useState(""); // <-- NOVO
  const [senha, setSenha] = useState(""); // <-- NOVO
  const [erro, setErro] = useState(""); // <-- NOVO
  const navigate = useNavigate(); // <-- NOVO
  const [showSenha, setShowSenha] = useState(false);               // <-- NOVO


  // <-- NOVO: roda ao clicar em "Entrar"
  async function handleLogin() {
    setErro("");
    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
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
    <div className="flex min-h-svh">
      {/* Esquerda: formulario */}
      <div className="relative flex w-full flex-col justify-between bg-appbg p-6 sm:p-10 lg:w-1/2">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao início
        </Link>

        <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-navy/5">
          <Logo className="h-15 w-auto" />

          <h1 className="mt-8 font-display text-3xl text-navy">Bem-vindo de volta</h1>
          <p className="mt-2 text-sm text-muted">Entre para acessar sua agenda, pacientes e relatórios.</p>

          {/* E-mail */}
          <div className="mt-8">
            <label className="block text-sm font-medium text-ink">E-mail</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line py-2.5 pl-10 pr-3 text-sm outline-none focus:border-azure"
              />
            </div>
          </div>

          {/* Senha */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-ink">Senha</label>
              <Link to="/recuperar-senha" className="text-sm text-azure hover:underline">
                Esqueci minha senha
              </Link>
            </div>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type={showSenha ? "text" : "password"}
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full rounded-lg border border-line py-2.5 pl-10 pr-10 text-sm outline-none focus:border-azure"
              />
              <button
                type="button"
                onClick={() => setShowSenha((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label={showSenha ? "Ocultar senha" : "Mostrar senha"}
              >
                {showSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Manter conectado */}
          

          {erro && <p className="mt-4 text-sm text-error">{erro}</p>}

          <button
            type="button"
            onClick={handleLogin}
            className="mt-6 w-full rounded-lg bg-azure py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal"
          >
            Entrar
          </button>

          <p className="mt-6 text-center text-sm text-muted">
            Não tem uma conta?{" "}
            <Link to="/cadastro" className="font-medium text-azure hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-muted">© 2026 PsiEvo · Privacidade · Termos</p>
      </div>

            {/* Direita: painel azul */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-azure to-royal p-12 lg:flex lg:w-1/2">
        <div>
          <span className="inline-block rounded-full bg-lime px-3 py-1 text-xs font-semibold text-navy">
            Feito para saúde mental
          </span>

          <h2 className="mt-8 font-display text-5xl leading-tight text-white">
            Evolução que
            <br />
            <span className="italic text-lime">transforma.</span>
          </h2>

          <p className="mt-5 max-w-md text-white/70">
            Clínicas, psicólogos, psiquiatras e pacientes conectados em um só lugar.
          </p>

          <ul className="mt-10 space-y-5">
            {beneficios.map((b) => {
              const Icone = b.icone;
              return (
                <li key={b.texto} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Icone className="h-5 w-5 text-lime" />
                  </span>
                  <span className="text-white">{b.texto}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Card: proxima sessao */}
        <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/70">Próxima sessão</p>
            <span className="rounded-full bg-lime px-2.5 py-1 text-xs font-semibold text-navy">Confirmado</span>
          </div>
          <p className="mt-3 font-display text-2xl text-white">09:00 · Bruno M.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;

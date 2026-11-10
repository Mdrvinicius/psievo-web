import { Link } from "react-router"

function CriarNovaSenha() {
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
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-ink">Confirmar nova senha</label>
          <input
            type="password"
            placeholder="••••••••"
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-muted">A senha deve ter no mínimo 8 caracteres.</p>
        </div>

        <button
          type="button"
          className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
        >
          Redefinir senha
        </button>

        <p className="mt-4 text-center text-sm">
          <Link to="/" className="text-azure hover:underline">
            ← Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default CriarNovaSenha
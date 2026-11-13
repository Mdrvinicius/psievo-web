import { useState } from "react"
import { Link } from "react-router"

function Cadastro() {
    const [tipo, setTipo] = useState("paciente")
    const [profissao, setProfissao] = useState("") // <-- NOVO: guarda a especialidade escolhida

    return (
        <div className="flex min-h-svh items-center justify-center bg-appbg py-10">
            <div className="w-full max-w-xl rounded-xl bg-white p-8 shadow-md">
                <h1 className="text-center text-2xl font-bold">
                    <span className="text-azure">Psi</span>
                    <span className="text-muted">Evo</span>
                </h1>
                <p className="mt-1 text-center text-lg font-semibold text-ink">Criar conta</p>

                <div className="mt-6">
                    <p className="text-sm text-muted">Quero me cadastrar como:</p>

                    <div className="mt-2 flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 text-sm text-ink">
                            <input
                                type="radio"
                                name="tipo"
                                value="clinica"
                                checked={tipo === "clinica"}
                                onChange={(e) => setTipo(e.target.value)}
                                className="accent-azure"
                            />
                            Clínica
                        </label>

                        <label className="flex items-center gap-2 text-sm text-ink">
                            <input
                                type="radio"
                                name="tipo"
                                value="profissional"
                                checked={tipo === "profissional"}
                                onChange={(e) => setTipo(e.target.value)}
                                className="accent-azure"
                            />
                            Profissional autônomo
                        </label>

                        <label className="flex items-center gap-2 text-sm text-ink">
                            <input
                                type="radio"
                                name="tipo"
                                value="paciente"
                                checked={tipo === "paciente"}
                                onChange={(e) => setTipo(e.target.value)}
                                className="accent-azure"
                            />
                            Paciente
                        </label>
                    </div>
                </div>
                <div className="mt-6">
                    <h2 className="text-base font-bold text-ink">Dados de acesso</h2>

                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-ink">Nome completo</label>
                            <input
                                type="text"
                                placeholder="Seu nome completo"
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">E-mail</label>
                            <input
                                type="email"
                                placeholder="seu@email.com"
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">Senha</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">Confirmar senha</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                    </div>

                    <div className="mt-6">
                        <h2 className="text-base font-bold text-ink">Dados do cadastro</h2>

                        {tipo === "clinica" && (
                            <div className="mt-3 rounded-lg border border-line p-4">
                                <h3 className="text-sm font-bold text-ink">Clínica</h3>

                                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-ink">Nome da clínica</label>
                                        <input
                                            type="text"
                                            placeholder="Nome da sua clínica"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Telefone</label>
                                        <input
                                            type="text"
                                            placeholder="(XX) XXXXX-XXXX"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">CNPJ</label>
                                        <input
                                            type="text"
                                            placeholder="XX.XXX.XXX/XXXX-XX"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        {tipo === "profissional" && (
                            <div className="mt-3 rounded-lg border border-line p-4">
                                <h3 className="text-sm font-bold text-ink">Profissional autônomo</h3>


                                <div className="mt-3">
                                    <label className="block text-sm font-medium text-ink">Especialidade</label>
                                    <select
                                        value={profissao}
                                        onChange={(e) => setProfissao(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                                    >
                                        <option value="">Selecione...</option>
                                        <option value="PSICOLOGO">Psicólogo</option>
                                        <option value="PSIQUIATRA">Psiquiatra</option>
                                    </select>
                                </div>

                                {/* NOVO: campos do Psicólogo */}
                                {profissao === "PSICOLOGO" && (
                                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CPF</label>
                                            <input
                                                type="text"
                                                placeholder="XXX.XXX.XXX-XX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CRP</label>
                                            <input
                                                type="text"
                                                placeholder="XX/XXXXX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">Telefone</label>
                                            <input
                                                type="text"
                                                placeholder="(XX) XXXXX-XXXX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* NOVO: campos do Psiquiatra */}
                                {profissao === "PSIQUIATRA" && (
                                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CRM</label>
                                            <input
                                                type="text"
                                                placeholder="XXXXXX/XX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">RQE</label>
                                            <input
                                                type="text"
                                                placeholder="Número do RQE"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CPF</label>
                                            <input
                                                type="text"
                                                placeholder="XXX.XXX.XXX-XX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">Telefone</label>
                                            <input
                                                type="text"
                                                placeholder="(XX) XXXXX-XXXX"
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}

                        {tipo === "paciente" && (
                            <div className="mt-3 rounded-lg border border-line p-4">
                                <h3 className="text-sm font-bold text-ink">Paciente</h3>

                                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-ink">CPF</label>
                                        <input
                                            type="text"
                                            placeholder="XXX.XXX.XXX-XX"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Telefone</label>
                                        <input
                                            type="text"
                                            placeholder="(XX) XXXXX-XXXX"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Data de nascimento</label>
                                        <input
                                            type="date"
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                </div>
                <label className="mt-6 flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" className="accent-azure" />
                    Li e aceito os termos de uso
                </label>

                <button
                    type="button"
                    className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
                >
                    Cadastrar
                </button>

                <p className="mt-4 text-center text-sm text-muted">
                    Já tem conta?{" "}
                    <Link to="/" className="text-azure hover:underline">
                        Entrar
                    </Link>
                </p>
            </div>

        </div>


    )
}

export default Cadastro
import { API_URL } from "../../lib/api"
import { useState } from "react"
import { Link, useNavigate } from "react-router"


function Cadastro() {
    const [tipo, setTipo] = useState("paciente")
    const [profissao, setProfissao] = useState("")
    const [nome, setNome] = useState("")
    const [email, setEmail] = useState("")
    const [senha, setSenha] = useState("")
    const [confirmarSenha, setConfirmarSenha] = useState("")
        
    const [nomeClinica, setNomeClinica] = useState("")
    const [cnpj, setCnpj] = useState("")
    const [telefoneClinica, setTelefoneClinica] = useState("")

    
    const [cpf, setCpf] = useState("")
    const [registro, setRegistro] = useState("")
    const [rqe, setRqe] = useState("")
    const [telefone, setTelefone] = useState("")

    
    const [cpfPaciente, setCpfPaciente] = useState("")
    const [dataNascimento, setDataNascimento] = useState("")
    const [telefonePaciente, setTelefonePaciente] = useState("")

    const [erro, setErro] = useState("")
    const navigate = useNavigate()   // <-- NOVO   // <-- NOVO: guarda mensagem de erro pra mostrar na tela

    // <-- NOVO: função que roda ao clicar em Cadastrar
async function handleCadastro() {
  // 1) Validações só do front
  if (senha !== confirmarSenha) {
    setErro("As senhas não coincidem.")
    return
  }
  setErro("") // limpa erro anterior, se tudo certo até aqui

  // 2) Descobrir a URL e montar o corpo certo pro tipo escolhido
  let url = ""
  let corpo = {}

  if (tipo === "clinica") {
    url = `${API_URL}/auth/cadastro/clinica`
    corpo = {
      nome: nome,
      email: email,
      senha: senha,
      nomeClinica: nomeClinica,
      cnpj: cnpj.replace(/\D/g, ""), // só números
      telefoneClinica: telefoneClinica,
    }
  }

  if (tipo === "profissional") {
    url = `${API_URL}/auth/cadastro/profissional`
    corpo = {
      nome: nome,
      email: email,
      senha: senha,
      cpf: cpf.replace(/\D/g, ""), // só números
      profissao: profissao,
      registro: registro,
      telefone: telefone,
      ...(profissao === "PSIQUIATRA" && { rqe: rqe }), // rqe só pra psiquiatra
    }
  }

  if (tipo === "paciente") {
    url = `${API_URL}/auth/cadastro/paciente`
    corpo = {
      nome: nome,
      email: email,
      senha: senha,
      cpf: cpfPaciente.replace(/\D/g, ""), // só números
      data_nascimento: dataNascimento,
      telefone: telefonePaciente,
    }
  }

  // 3) Enviar pro back
  try {
    const resposta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    })

        if (!resposta.ok) {
    const dados = await resposta.json()

    // message pode vir como texto único ou como lista de textos
    if (Array.isArray(dados.message)) {        // <-- NOVO
        setErro(dados.message.join(". "))        // <-- NOVO: junta a lista num texto só
    } else {                                    // <-- NOVO
        setErro(dados.message || "Erro ao cadastrar.")  // <-- NOVO
    }
    return
    }

    // deu certo
    navigate("/")
  } catch {
    setErro("Não foi possível conectar ao servidor.")
  }
}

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
                                value={nome}                                 
                                onChange={(e) => setNome(e.target.value)}    
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">E-mail</label>
                            <input
                                type="email"
                                placeholder="seu@email.com"
                                value={email}                                 // <-- NOVO
                                onChange={(e) => setEmail(e.target.value)}    // <-- NOVO
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">Senha</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={senha}                                 // <-- NOVO
                                onChange={(e) => setSenha(e.target.value)}    // <-- NOVO
                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink">Confirmar senha</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={confirmarSenha}                                 // <-- NOVO
                                onChange={(e) => setConfirmarSenha(e.target.value)}    // <-- NOVO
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
                                            value={nomeClinica}                                    
                                            onChange={(e) => setNomeClinica(e.target.value)}       
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Telefone</label>
                                        <input
                                            type="text"
                                            placeholder="(XX) XXXXX-XXXX"
                                            value={telefoneClinica}                                 // <-- NOVO
                                            onChange={(e) => setTelefoneClinica(e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">CNPJ</label>
                                        <input
                                            type="text"
                                            placeholder="XX.XXX.XXX/XXXX-XX"
                                            value={cnpj}                                 // <-- NOVO
                                            onChange={(e) => setCnpj(e.target.value)}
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
                                                value={cpf}                                 // <-- NOVO
                                                onChange={(e) => setCpf(e.target.value)}    // <-- NOVO
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CRP</label>
                                            <input
                                                type="text"
                                                placeholder="XX/XXXXX"
                                                value={registro}                                 // <-- NOVO
                                                onChange={(e) => setRegistro(e.target.value)}    // <-- NOVO
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">Telefone</label>
                                            <input
                                                type="text"
                                                placeholder="(XX) XXXXX-XXXX"
                                                value={telefone}                                 // <-- NOVO
                                                onChange={(e) => setTelefone(e.target.value)}    // <-- NOVO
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
                                                value={registro}                                 // <-- NOVO
                                                onChange={(e) => setRegistro(e.target.value)}    // <-- NOVO
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">RQE</label>
                                            <input
                                                type="text"
                                                placeholder="Número do RQE"
                                                value={rqe}                                 // <-- NOVO
                                                onChange={(e) => setRqe(e.target.value)}    // <-- NOVO
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">CPF</label>
                                            <input
                                                type="text"
                                                placeholder="XXX.XXX.XXX-XX"
                                                value={cpf}                                 // <-- NOVO
                                                onChange={(e) => setCpf(e.target.value)}    // <-- NOVO
                                                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-ink">Telefone</label>
                                            <input
                                                type="text"
                                                placeholder="(XX) XXXXX-XXXX"
                                                value={telefone}                                 // <-- NOVO
                                                onChange={(e) => setTelefone(e.target.value)}    // <-- NOVO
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
                                            value={cpfPaciente}                                    // <-- NOVO
                                            onChange={(e) => setCpfPaciente(e.target.value)}       // <-- NOVO
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Telefone</label>
                                        <input
                                            type="text"
                                            placeholder="(XX) XXXXX-XXXX"
                                            value={telefonePaciente}                                 // <-- NOVO
                                            onChange={(e) => setTelefonePaciente(e.target.value)} 
                                            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-ink">Data de nascimento</label>
                                        <input
                                            type="date"
                                            value={dataNascimento}                                    // <-- NOVO
                                            onChange={(e) => setDataNascimento(e.target.value)} 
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


                {erro && <p className="mt-4 text-sm text-red-600">{erro}</p>}   {/* <-- NOVO */}
                <button
                    type="button"
                    onClick={handleCadastro}                                 // <-- NOVO
                    className="mt-6 w-full rounded-lg bg-azure py-2 text-sm font-semibold text-white hover:bg-royal"
                    >
                    Cadastrar
                </button>

                <p className="mt-4 text-center text-sm text-muted">
                    Já tem conta?{" "}
                    <Link to="/login" className="text-azure hover:underline">
                        Entrar
                    </Link>
                </p>
            </div>

        </div>


    )
}

export default Cadastro
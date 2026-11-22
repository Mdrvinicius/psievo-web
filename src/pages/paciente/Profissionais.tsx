import { Link } from "react-router";
import { useState, useEffect } from "react";
import { apiFetch, pegarUsuario, cargoExibido } from "@/lib/auth";
import { Search } from "lucide-react";
import SidebarPaciente from "@/components/SidebarPaciente";
import TopbarPaciente from "@/components/TopbarPaciente";
import { toast } from "sonner"  
import StatusTag from "@/components/StatusTag"   // <-- NOVO

// tipo de um profissional que vem da busca
type Profissional = {
  id: string;
  nome: string;
  registro: string;
  rqe: string | null;
  profissao: "PSICOLOGO" | "PSIQUIATRA";
  codigo: string;
};

type MeuProfissional = {   // <-- NOVO
  id_vinculo: string
  status: string
  id_profissional: string
  nome: string
  registro: string
  rqe: string | null
  profissao: string
}

function Profissionais() {


  const [termo, setTermo] = useState(""); // o que foi digitado na busca
  const [resultados, setResultados] = useState<Profissional[]>([]); // o que a busca retornou
  const [buscou, setBuscou] = useState(false); // se já clicou buscar ao menos uma vez
  const [erro, setErro] = useState("");

  const [nome, setNome] = useState("")       // <-- NOVO
  const [cargo, setCargo] = useState("")  

  const [meusProfissionais, setMeusProfissionais] = useState<MeuProfissional[]>([])   // <-- NOVO

  useEffect(() => {                          // <-- NOVO
  async function carregar() {
    const usuario = await pegarUsuario()
    if (usuario) {
      setNome(usuario.nome)
      setCargo(cargoExibido(usuario))
    }
  }
  carregar()
}, [])

useEffect(() => {                                           // <-- NOVO
  async function carregarMeus() {
    try {
      const resposta = await apiFetch("http://localhost:3000/vinculos/meus-profissionais")
      if (!resposta.ok) return
      const dados = await resposta.json()
      setMeusProfissionais(Array.isArray(dados) ? dados : [])
    } catch {
      // falhou: deixa vazio
    }
  }
  carregarMeus()
}, [])
  // roda ao clicar em "Buscar"
  async function handleBuscar() {
    setErro("");

    if (termo.trim() === "") {
      setErro("Digite um nome ou código para buscar.");
      return;
    }

    try {
      // o back aceita ?nome= OU ?codigo=. Se o termo for só números, tratamos como código.
      const ehCodigo = /^\d+$/.test(termo.trim());
      const query = ehCodigo
        ? `codigo=${termo.trim()}`
        : `nome=${termo.trim()}`;

      const resposta = await apiFetch(
        `http://localhost:3000/profissionais?${query}`,
      );

      if (!resposta.ok) {                                      // <-- NOVO
      setErro("Não foi possível buscar. Faça login novamente.")   // <-- NOVO
      return                                                 // <-- NOVO
    }
      const dados = await resposta.json();

      setResultados(Array.isArray(dados) ? dados : []) 
      setBuscou(true);
    } catch {
      setErro("Não foi possível realizar a busca.");
    }
  }

  async function handleSolicitar(idProfissional: string) {
  try {
    const resposta = await apiFetch("http://localhost:3000/vinculos", {
      method: "POST",
      body: JSON.stringify({ idProfissional: idProfissional }),
    })

    if (!resposta.ok) {
      const dados = await resposta.json()
      toast.error(dados.message || "Não foi possível solicitar o vínculo.")
      return
    }

     toast.success("Solicitação enviada!")
  } catch {
    toast.error("Não foi possível conectar ao servidor.")
  }
}

  return (
    <div className="flex min-h-svh bg-appbg">
      
      <SidebarPaciente />
    
      <div className="flex flex-1 flex-col">
        
        <TopbarPaciente nome={nome} cargo={cargo} />

        <main className="flex flex-1 flex-col gap-6 p-6">
         
          <div>
            <h2 className="text-2xl font-bold text-ink">Profissionais</h2>
            <p className="mt-1 text-sm text-muted">
              Busque um profissional e solicite vínculo para poder agendar.
            </p>
          </div>

          {/* BOX EXTERNA: envolve busca + resultados + meus profissionais */}
          <div className="flex max-h-[70vh] flex-col overflow-hidden rounded-xl border border-line bg-white p-5">   {/* teste radical */}
            {/* BOX INTERNA: só a parte de buscar */}
            <div className="rounded-lg border border-line bg-appbg p-4">
              {" "}
              {/* <-- box interna */}
              <h3 className="text-base font-bold text-ink">
                Buscar novo profissional
              </h3>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    placeholder="Nome ou código do profissional..."
                    value={termo}
                    onChange={(e) => setTermo(e.target.value)}
                    className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleBuscar}
                  className="rounded-lg bg-azure px-6 py-2 text-sm font-semibold text-white hover:bg-royal"
                >
                  Buscar
                </button>
              </div>
            </div>

            {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}

            {/* Resultado da busca */}
            {buscou && (
               <div className="mt-5 flex-1 overflow-y-auto">
                <p className="text-sm font-medium text-muted">
                  Resultado da busca
                </p>

                {resultados.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">
                    Nenhum profissional encontrado.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {resultados.map((prof) => (
                      <div
                        key={prof.id}
                        className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-ink">
                            {prof.nome}
                          </p>
                          <p className="text-xs text-muted">
                            {prof.profissao === "PSICOLOGO"
                              ? "Psicólogo"
                              : "Psiquiatra"}{" "}
                            | {prof.registro}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSolicitar(prof.id)}
                          className="rounded-lg border border-azure px-4 py-2 text-sm font-medium text-azure hover:bg-appbg"
                        >
                          Solicitar vínculo
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Meus profissionais (vinculados) */}
<div className="mt-6">
  <h3 className="text-base font-bold text-ink">Meus profissionais</h3>

  {meusProfissionais.length === 0 ? (
    <p className="mt-3 text-sm text-muted">Você ainda não tem profissionais vinculados.</p>
  ) : (
    <div className="mt-3 flex flex-col gap-3">
      {meusProfissionais.map((prof) => (
        <div
          key={prof.id_vinculo}
          className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
        >
          <div>
            <p className="text-sm font-bold text-ink">{prof.nome}</p>
            <p className="text-xs text-muted">
              {prof.profissao === "PSICOLOGO" ? "Psicólogo" : "Psiquiatra"} | {prof.registro}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <StatusTag status={prof.status} />

            {prof.status === "ATIVO" && (
              <button
                type="button"
                className="rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
              >
                Agendar
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )}
</div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profissionais;

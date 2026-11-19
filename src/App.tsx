import { Routes, Route } from "react-router"
import Login from "@/pages/acesso/Login"
import Cadastro from "@/pages/acesso/Cadastro"
import RecuperarSenha from "@/pages/acesso/RecuperarSenha"
import CriarNovaSenha from "@/pages/acesso/CriarNovaSenha"
import Painel from "./pages/profissional/Painel"
import Profissionais from "@/pages/paciente/Profissionais"
import { Toaster } from "sonner"
import Solicitacoes from "@/pages/profissional/Solicitacoes"


function App() {
  return (  
    <>
    <Toaster position="bottom-right" richColors />
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/trocar-senha" element={<CriarNovaSenha />} />   
      <Route path="/profissional/painel" element={<Painel />} />
      <Route path="/paciente/profissionais" element={<Profissionais />} />
      <Route path="/profissional/solicitacoes" element={<Solicitacoes />} />
    </Routes>
    </>
  )
}

export default App
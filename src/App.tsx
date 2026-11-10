import { Routes, Route } from "react-router"
import Login from "@/pages/acesso/Login"
import Cadastro from "@/pages/acesso/Cadastro"
import RecuperarSenha from "@/pages/acesso/RecuperarSenha"
import CriarNovaSenha from "@/pages/acesso/CriarNovaSenha"
import Painel from "./pages/profissional/Painel"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/criar-nova-senha" element={<CriarNovaSenha />} />
      <Route path="/painel" element={<Painel/>} />
    </Routes>
  )
}

export default App
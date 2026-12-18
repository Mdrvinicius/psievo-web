import { Routes, Route } from "react-router"
import Login from "@/pages/acesso/Login"
import Cadastro from "@/pages/acesso/Cadastro"
import RecuperarSenha from "@/pages/acesso/RecuperarSenha"
import CriarNovaSenha from "@/pages/acesso/CriarNovaSenha"
import { Toaster } from "sonner"
import RotaProtegida from "@/components/RotaProtegida"

import Painel from "./pages/profissional/Painel"
import Solicitacoes from "@/pages/profissional/Solicitacoes"
import Disponibilidade from "@/pages/profissional/Disponibilidade"
import PacientesProfissional from "@/pages/profissional/Pacientes"
import Agenda from "@/pages/profissional/Agenda"
import DetalhesPacienteProfissional from "@/pages/profissional/DetalhesPaciente"
import Prontuario from "@/pages/profissional/Prontuario"
import ProntuarioDetalhe from "@/pages/profissional/ProntuarioDetalhe"
import NovaEvolucao from "@/pages/profissional/NovaEvolucao"
import Avisos from "@/pages/profissional/Avisos" 
import Relatorios from "@/pages/profissional/Relatorios" 

import PainelPaciente from "@/pages/paciente/Painel"
import Profissionais from "@/pages/paciente/Profissionais"
import Agendar from "@/pages/paciente/Agendar"
import MeusAgendamentos from "@/pages/paciente/MeusAgendamentos"
import AvisosPaciente from "@/pages/paciente/Avisos" 

import PainelClinica from "@/pages/clinica/Painel"
import ProfissionaisClinica from "./pages/clinica/Profissionais"
import Pacientes from "@/pages/clinica/Pacientes"
import DetalhesPaciente from "@/pages/clinica/DetalhesPaciente"
import Acompanhamento from "@/pages/clinica/Acompanhamento"
import RelatoriosClinica from "@/pages/clinica/Relatorios"
import AvisosClinica from "@/pages/clinica/Avisos" 

import ConfiguracoesPaciente from "@/pages/paciente/Configuracoes"
import ConfiguracoesProfissional from "@/pages/profissional/Configuracoes"
import NovoAgendamentoProfissional from "@/pages/profissional/NovoAgendamento"
import ConfiguracoesClinica from "@/pages/clinica/Configuracoes"
import Landing from "@/pages/acesso/landing/Landing"





function App() {
  return (  
    <>
    <Toaster position="bottom-right" richColors />
    <Routes>

       <Route path="/" element={<Landing />} />  

      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/trocar-senha" element={<CriarNovaSenha />} />   

      <Route path="/profissional/painel" element={<RotaProtegida><Painel /></RotaProtegida>} />
      <Route path="/profissional/solicitacoes" element={<RotaProtegida><Solicitacoes /></RotaProtegida>} />
      <Route path="/profissional/disponibilidade" element={<RotaProtegida><Disponibilidade /></RotaProtegida>} />
      <Route path="/profissional/agenda" element={<RotaProtegida><Agenda /></RotaProtegida>} />
      <Route path="/profissional/pacientes" element={<RotaProtegida><PacientesProfissional /></RotaProtegida>} />
      <Route path="/profissional/pacientes/:id" element={<RotaProtegida><DetalhesPacienteProfissional /></RotaProtegida>} />
      <Route path="/profissional/prontuario" element={<RotaProtegida><Prontuario /></RotaProtegida>} />
      <Route path="/profissional/prontuario/:idPaciente" element={<RotaProtegida><ProntuarioDetalhe /></RotaProtegida>} />
      <Route path="/profissional/prontuario/:idPaciente/nova-evolucao" element={<RotaProtegida><NovaEvolucao /></RotaProtegida>} />
      <Route path="/profissional/avisos" element={<RotaProtegida><Avisos /></RotaProtegida>} />
      <Route path="/profissional/relatorios" element={<RotaProtegida><Relatorios /></RotaProtegida>} />
      

      <Route path="/paciente/painel" element={<RotaProtegida><PainelPaciente /></RotaProtegida>} />  
      <Route path="/paciente/profissionais" element={<RotaProtegida><Profissionais /></RotaProtegida>} />
      <Route path="/paciente/agendar" element={<RotaProtegida><Agendar /></RotaProtegida>} />
      <Route path="/paciente/agendamentos" element={<RotaProtegida><MeusAgendamentos /></RotaProtegida>} />
      <Route path="/paciente/avisos" element={<RotaProtegida><AvisosPaciente /></RotaProtegida>} />
       

      <Route path="/clinica/painel" element={<RotaProtegida><PainelClinica /></RotaProtegida>} />
      <Route path="/clinica/profissionais" element={<RotaProtegida><ProfissionaisClinica /></RotaProtegida>} />
      <Route path="/clinica/pacientes" element={<RotaProtegida><Pacientes /></RotaProtegida>} />
      <Route path="/clinica/pacientes/:id" element={<RotaProtegida><DetalhesPaciente /></RotaProtegida>} />
      <Route path="/clinica/acompanhamento" element={<RotaProtegida><Acompanhamento /></RotaProtegida>} />
      <Route path="/clinica/relatorios" element={<RotaProtegida><RelatoriosClinica /></RotaProtegida>} />
      <Route path="/clinica/avisos" element={<RotaProtegida><AvisosClinica /></RotaProtegida>} />
      <Route path="/paciente/configuracoes" element={<RotaProtegida><ConfiguracoesPaciente /></RotaProtegida>} />
      <Route path="/profissional/configuracoes" element={<RotaProtegida><ConfiguracoesProfissional /></RotaProtegida>} />
      <Route path="/profissional/novo-agendamento" element={<RotaProtegida><NovoAgendamentoProfissional /></RotaProtegida>} />
      <Route path="/clinica/configuracoes" element={<RotaProtegida><ConfiguracoesClinica /></RotaProtegida>} />
      

    </Routes>
    </>
  )
}

export default App
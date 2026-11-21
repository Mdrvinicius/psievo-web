import { Link, useLocation, Navigate, useNavigate } from "react-router";
import {
  Home,
  Calendar,
  CalendarCheck,
  Inbox,
  Users,
  ClipboardList,
  Megaphone,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import { removerToken } from "@/lib/auth";

function SidebarProfissional() {
  const location = useLocation();
  const atual = location.pathname;
  const navigate = useNavigate();

  // molde das classes do link, conforme ativo ou não
  function classeLink(rota: string) {
    const base = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm";
    return atual === rota
      ? `${base} bg-appbg font-medium text-azure`
      : `${base} text-ink hover:bg-appbg`;
  }

  function sair() {
    // <-- NOVO
    removerToken();
    navigate("/");
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
      <div className="border-b border-line p-6">
        <h1 className="text-xl font-bold">
          <span className="text-azure">Psi</span>
          <span className="text-navy">Evo</span>
        </h1>
        <p className="mt-1 text-xs text-muted">Evolução que transforma</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-4">
        <Link
          to="/profissional/painel"
          className={classeLink("/profissional/painel")}
        >
          <Home className="h-5 w-5" />
          Painel
        </Link>
        <Link
          to="/profissional/agenda"
          className={classeLink("/profissional/agenda")}
        >
          <Calendar className="h-5 w-5" />
          Agenda
        </Link>
        <Link
          to="/profissional/disponibilidade"
          className={classeLink("/profissional/disponibilidade")}
        >
          <CalendarCheck className="h-5 w-5" />
          Disponibilidade
        </Link>
        <Link
          to="/profissional/solicitacoes"
          className={classeLink("/profissional/solicitacoes")}
        >
          <Inbox className="h-5 w-5" />
          Solicitações
        </Link>
        <Link
          to="/profissional/pacientes"
          className={classeLink("/profissional/pacientes")}
        >
          <Users className="h-5 w-5" />
          Pacientes
        </Link>
        <Link
          to="/profissional/prontuario"
          className={classeLink("/profissional/prontuario")}
        >
          <ClipboardList className="h-5 w-5" />
          Prontuário
        </Link>
        <Link
          to="/profissional/avisos"
          className={classeLink("/profissional/avisos")}
        >
          <Megaphone className="h-5 w-5" />
          Avisos
        </Link>

        <div className="my-2 border-t border-line" />

        <Link
          to="/profissional/pagamentos"
          className={classeLink("/profissional/pagamentos")}
        >
          <Wallet className="h-5 w-5" />
          Pagamentos
        </Link>
        <Link
          to="/profissional/relatorios"
          className={classeLink("/profissional/relatorios")}
        >
          <BarChart3 className="h-5 w-5" />
          Relatórios
        </Link>
      </nav>

      <div className="flex flex-col gap-1 border-t border-line p-4">
        <Link
          to="/profissional/configuracoes"
          className={classeLink("/profissional/configuracoes")}
        >
          <Settings className="h-5 w-5" />
          Configurações
        </Link>
        <button
          type="button"
          onClick={sair}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}

export default SidebarProfissional;

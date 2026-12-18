import { Link, useLocation, useNavigate } from "react-router";
import Logo from "@/components/Logo";
import { useEffect } from "react"; // <-- NOVO
import {
  Home,
  Calendar,
  Briefcase,
  CalendarCheck,
  Megaphone,
  Settings,
  LogOut,
  X, // <-- NOVO (ícone de fechar)
} from "lucide-react";
import { removerToken } from "@/lib/auth";
import { useMenuMobile } from "@/lib/menu-mobile"; // <-- NOVO

function SidebarPaciente() {
  const location = useLocation();
  const atual = location.pathname;
  const navigate = useNavigate();
  const { aberto, fechar } = useMenuMobile(); // <-- NOVO

  // fecha a gaveta sempre que troca de página  // <-- NOVO
  useEffect(() => {
    fechar();
  }, [atual, fechar]);

  function sair() {
    removerToken();
    navigate("/login");
  }

  // conteúdo do menu, reaproveitado no desktop e no mobile  // <-- NOVO (bloco inteiro)
  const conteudo = (
    <>
      <div className="border-b border-line p-6">
        <Logo className="h-10 w-auto" />
        <p className="mt-1 text-xs text-muted">Evolução que transforma</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-4">
        <Link
          to="/paciente/painel"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/painel"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
        >
          <Home className="h-5 w-5" />
          Painel
        </Link>

        <Link
          to="/paciente/agendar"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/agendar"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
        >
          <Calendar className="h-5 w-5" />
          Agendar
        </Link>

        <Link
          to="/paciente/profissionais"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/profissionais"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
        >
          <Briefcase className="h-5 w-5" />
          Profissionais
        </Link>

        <Link
          to="/paciente/agendamentos"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/agendamentos"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
        >
          <CalendarCheck className="h-5 w-5" />
          Meus agendamentos
        </Link>

        <Link
          to="/paciente/avisos"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/avisos"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
        >
          <Megaphone className="h-5 w-5" />
          Avisos
        </Link>
      </nav>

      <div className="flex flex-col gap-1 border-t border-line p-4">
        <Link
          to="/paciente/configuracoes"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            atual === "/paciente/configuracoes"
              ? "bg-appbg font-medium text-azure"
              : "text-ink hover:bg-appbg"
          }`}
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
    </>
  );

  return (
    <>
      {/* Desktop: sidebar fixa (igual antes) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
        {conteudo}
      </aside>

      {/* Mobile: gaveta deslizante  // <-- NOVO (bloco inteiro) */}
      {aberto && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* fundo escuro: clica pra fechar */}
          <div className="absolute inset-0 bg-black/40" onClick={fechar} />
          {/* painel do menu */}
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-line bg-white">
            <button
              type="button"
              onClick={fechar}
              className="absolute right-3 top-3 rounded-lg p-2 text-ink hover:bg-appbg"
            >
              <X className="h-5 w-5" />
            </button>
            {conteudo}
          </aside>
        </div>
      )}
    </>
  );
}

export default SidebarPaciente;

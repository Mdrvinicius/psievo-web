import { useState } from "react";
import { Link } from "react-router";
import { Menu, X } from "lucide-react";
import Logo from "@/components/Logo";   // <-- NOVO

const itensNav = [
  { label: "Recursos", href: "#recursos" },
  { label: "Para quem", href: "#para-quem" },
  { label: "Planos", href: "#planos" },
  { label: "Dúvidas", href: "#duvidas" },
];

export default function LandingTopbar() {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-line bg-appbg/80 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <a href="#topo" className="flex items-center">   
            <Logo className="h-15 w-auto" />                
          </a>

          {/* Nav (desktop) */}
          <nav className="hidden items-center gap-8 md:flex">
            {itensNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Acoes (desktop) */}
          <div className="hidden items-center gap-4 md:flex">
            <Link to="/login" className="text-sm font-medium text-ink transition-colors hover:text-azure">
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="rounded-full bg-azure px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-royal"
            >
              Teste grátis
            </Link>
          </div>

          {/* Botao do menu (mobile) */}
          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            className="text-ink md:hidden"
            aria-label="Abrir menu"
          >
            {menuAberto ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menu (mobile) */}
      {menuAberto && (
        <div className="border-t border-line bg-appbg md:hidden">
          <nav className="flex flex-col px-4 py-3">
            {itensNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuAberto(false)}
                className="py-2 text-sm text-ink"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
              <Link to="/login" onClick={() => setMenuAberto(false)} className="py-2 text-sm font-medium text-ink">
                Entrar
              </Link>
              <Link
                to="/cadastro"
                onClick={() => setMenuAberto(false)}
                className="rounded-full bg-azure px-5 py-2 text-center text-sm font-semibold text-white"
              >
                Teste grátis
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
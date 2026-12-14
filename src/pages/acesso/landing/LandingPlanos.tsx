import { Link } from "react-router";
import { Check } from "lucide-react";

const planos = [
  {
    nome: "Profissional",
    sub: "Para quem atende sozinho",
    preco: "R$ 59",
    periodo: "/mês",
    destaque: false,
    recursos: ["1 profissional", "Agenda e agendamento online", "Avisos por e-mail", "Relatórios básicos"],
    cta: "Começar teste grátis",
    para: "/cadastro",
  },
  {
    nome: "Clínica",
    sub: "Para equipes de até 10",
    preco: "R$ 199",
    periodo: "/mês",
    destaque: true,
    recursos: ["Até 10 profissionais", "Agenda da equipe e salas", "Avisos automáticos", "Relatórios completos"],
    cta: "Começar teste grátis",
    para: "/cadastro",
  },
  {
    nome: "Rede",
    sub: "Várias unidades",
    preco: "Sob consulta",
    periodo: "",
    destaque: false,
    recursos: ["Profissionais ilimitados", "Múltiplas unidades", "Suporte dedicado", "Integrações"],
    cta: "Falar com vendas",
    para: "/cadastro",
  },
];

export default function LandingPlanos() {
  return (
    <section id="planos" className="scroll-mt-16 bg-appbg py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-4xl text-navy">Planos simples</h2>
          <p className="mt-3 text-lg text-muted">14 dias grátis em qualquer plano. Pacientes não pagam nada.</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {planos.map((plano) => (
            <div
              key={plano.nome}
              className={
                plano.destaque
                  ? "relative rounded-2xl bg-white p-6 shadow-xl shadow-navy/5 ring-2 ring-azure"
                  : "rounded-2xl bg-white p-6 ring-1 ring-line"
              }
            >
              {plano.destaque && (
                <span className="absolute -top-3 left-6 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-navy">
                  Mais escolhido
                </span>
              )}

              <h3 className="text-lg font-semibold text-navy">{plano.nome}</h3>
              <p className="mt-1 text-sm text-muted">{plano.sub}</p>

              <p className="mt-5">
                <span className="font-display text-4xl text-navy">{plano.preco}</span>
                <span className="text-sm text-muted">{plano.periodo}</span>
              </p>

              <ul className="mt-6 space-y-3">
                {plano.recursos.map((r) => (
                  <li key={r} className="flex items-center gap-2 text-sm text-ink">
                    <Check className="h-4 w-4 shrink-0 text-success" />
                    {r}
                  </li>
                ))}
              </ul>

              <Link
                to={plano.para}
                className={
                  plano.destaque
                    ? "mt-8 block rounded-full bg-azure px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-royal"
                    : "mt-8 block rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-appbg"
                }
              >
                {plano.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
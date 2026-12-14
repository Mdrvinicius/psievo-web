import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

const sessoes = [
  { hora: "08:00", nome: "Ana C.", status: "Confirmado" },
  { hora: "09:00", nome: "Bruno M.", status: "Confirmado" },
  { hora: "10:30", nome: "Carla S.", status: "Aguardando" },
  { hora: "14:00", nome: "Diego R.",  status: "Confirmado" },
];

const indicadores = [
  { valor: "92%", label: "ocupação" },
  { valor: "-40%", label: "faltas" },
  { valor: "128", label: "pacientes" },
];

export default function LandingHero() {
  return (
    <section id="topo" className="relative overflow-hidden bg-appbg pt-16">
      {/* Brilho suave ao fundo (decorativo) */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-sky/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-96 rounded-full bg-success/20 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        {/* Esquerda: texto */}
        <div>
          <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-azure ring-1 ring-line">
            Feito para saúde mental
          </span>

          <h1 className="mt-6 font-display text-5xl leading-tight text-navy sm:text-6xl">
            Menos burocracia,
            <br />
            <span className="italic text-azure">mais cuidado.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg text-muted">
            O PsiEvo conecta clínicas, psicólogos, psiquiatras e pacientes em um só lugar:
            agenda online, vínculos, avisos automáticos e relatórios claros.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/cadastro"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-azure px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-royal"
            >
              Começar 14 dias grátis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#recursos"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-appbg"
            >
              Conhecer recursos
            </a>
          </div>

          <p className="mt-4 text-sm text-muted">Sem cartão de crédito · Cancele quando quiser</p>
        </div>

        {/* Direita: card ilustrativo */}
        <div className="rounded-2xl bg-white p-5 shadow-xl shadow-navy/5 ring-1 ring-line">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted">Quinta, 11 de dezembro</p>
              <h2 className="font-display text-xl text-navy">Agenda de hoje</h2>
            </div>
            
          </div>

          <ul className="mt-4 space-y-2">
            {sessoes.map((s) => (
              <li key={s.hora} className="flex items-center gap-3 rounded-xl bg-appbg px-3 py-2.5">
                <span className="text-sm font-semibold text-navy">{s.hora}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink">{s.nome}</p>
                  
                </div>
                <span
                  className={
                    s.status === "Aguardando"
                      ? "rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success"
                      : "rounded-full bg-sky/15 px-2.5 py-1 text-xs font-medium text-azure"
                  }
                >
                  {s.status}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {indicadores.map((stat) => (
              <div key={stat.label} className="rounded-xl px-2 py-3 text-center ring-1 ring-line">
                <p className="font-display text-xl text-navy">{stat.valor}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
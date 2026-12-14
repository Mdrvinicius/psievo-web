import { Brain, Building2, Users, Check } from "lucide-react";

const perfis = [
  {
    icone: Brain,
    titulo: "Profissionais",
    sub: "Psicólogos e psiquiatras",
    itens: ["Agenda própria e por clínica", "Lista de pacientes vinculados", "Relatórios de atendimentos"],
  },
  {
    icone: Building2,
    titulo: "Clínicas",
    sub: "Equipes e consultórios",
    itens: ["Gestão de profissionais e salas", "Agenda unificada da equipe", "Relatórios de ocupação e faltas"],
  },
  {
    icone: Users,
    titulo: "Pacientes",
    sub: "Quem cuida da saúde mental",
    itens: ["Agendar e remarcar online", "Receber lembretes e avisos", "Histórico de sessões"],
  },
];

export default function LandingParaQuem() {
  return (
    <section id="para-quem" className="scroll-mt-16 bg-azure py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-4xl text-white">Um sistema, três perfis conectados</h2>
        <p className="mt-3 text-lg text-white/70">Cada pessoa entra com o seu acesso e vê exatamente o que precisa.</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {perfis.map((p) => {
            const Icone = p.icone;
            return (
              <div key={p.titulo} className="rounded-2xl border border-white/15 bg-white/5 p-6">
                <Icone className="h-7 w-7 text-lime" />
                <h3 className="mt-4 font-display text-2xl text-white">{p.titulo}</h3>
                <p className="text-sm text-white/60">{p.sub}</p>

                <ul className="mt-5 space-y-3">
                  {p.itens.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white">
                      <Check className="h-4 w-4 shrink-0 text-lime" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
import { Calendar, Clock, Link2, Bell, BarChart3, ShieldCheck } from "lucide-react";

const recursos = [
  {
    icone: Calendar,
    titulo: "Agenda inteligente",
    desc: "Horários por profissional e sala, bloqueios, recorrência de sessões e visão diária, semanal e mensal.",
  },
  {
    icone: Clock,
    titulo: "Agendamento online",
    desc: "O paciente escolhe o horário disponível e agenda pelo sistema, sem trocas intermináveis de mensagens.",
  },
  {
    icone: Link2,
    titulo: "Vínculos flexíveis",
    desc: "Pacientes, profissionais e clínicas conectados: um psicólogo pode atender em várias clínicas e no consultório próprio.",
  },
  {
    icone: Bell,
    titulo: "Avisos para pacientes",
    desc: "Lembretes de sessão, confirmações e comunicados enviados automaticamente.",
  },
  {
    icone: BarChart3,
    titulo: "Relatórios",
    desc: "Ocupação da agenda, faltas, atendimentos por profissional e faturamento para clínicas e profissionais.",
  },
  {
    icone: ShieldCheck,
    titulo: "Sigilo em primeiro lugar",
    desc: "Cada perfil vê só o que deve ver. Dados sensíveis tratados com cuidado e em conformidade com a LGPD.",
  },
];

export default function LandingRecursos() {
  return (
    <section id="recursos" className="scroll-mt-16 bg-appbg py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-4xl text-navy">Tudo o que a rotina clínica precisa</h2>
        <p className="mt-3 text-lg text-muted">Da marcação da primeira sessão ao relatório do fim do mês.</p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recursos.map((r) => {
            const Icone = r.icone;
            return (
              <div key={r.titulo} className="rounded-2xl bg-white p-6 ring-1 ring-line transition-shadow hover:shadow-lg hover:shadow-navy/85">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky/15">
                  <Icone className="h-5 w-5 text-azure" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-navy">{r.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
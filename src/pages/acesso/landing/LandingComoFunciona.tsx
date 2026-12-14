const passos = [
  { num: "01", titulo: "Crie sua conta", desc: "Cadastre sua clínica ou seu consultório em poucos minutos." },
  { num: "02", titulo: "Conecte as pessoas", desc: "Convide profissionais e vincule seus pacientes." },
  { num: "03", titulo: "Abra a agenda", desc: "Pacientes agendam online e recebem os avisos automaticamente." },
];

export default function LandingComoFunciona() {
  return (
    <section className="bg-appbg py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-4xl text-navy">Como funciona</h2>

        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {passos.map((p) => (
            <div key={p.num}>
              <p className="font-display text-5xl text-sky/50">{p.num}</p>
              <h3 className="mt-4 text-lg font-semibold text-navy">{p.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const duvidas = [
  {
    pergunta: "O paciente precisa pagar para usar?",
    resposta:
      "Não. O PsiEvo é cobrado apenas de profissionais e clínicas. O paciente usa de graça para agendar, remarcar e acompanhar suas sessões.",
  },
  {
    pergunta: "Um profissional pode atender em mais de uma clínica?",
    resposta:
      "Pode. A conta do profissional é independente: ele atende no consultório próprio e em quantas clínicas quiser, cada vínculo feito por solicitação e aceite.",
  },
  {
    pergunta: "Posso testar antes de assinar?",
    resposta:
      "Sim. São 14 dias grátis em qualquer plano, sem precisar de cartão de crédito. Você cancela quando quiser.",
  },
  {
    pergunta: "Os dados dos pacientes ficam seguros?",
    resposta:
      "Sim. Cada perfil vê apenas o que lhe cabe: a clínica não acessa o prontuário, que fica restrito ao profissional. Os dados são tratados em conformidade com a LGPD.",
  },
];

export default function LandingDuvidas() {
  const [aberta, setAberta] = useState<number | null>(null);

  return (
    <section id="duvidas" className="scroll-mt-16 bg-appbg py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="font-display text-4xl text-navy">Dúvidas frequentes</h2>

        <div className="mt-10 divide-y divide-line border-y border-line">
          {duvidas.map((item, i) => {
            const estaAberta = aberta === i;
            return (
              <div key={item.pergunta}>
                <button
                  type="button"
                  onClick={() => setAberta(estaAberta ? null : i)}
                  aria-expanded={estaAberta}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="text-base font-medium text-navy">{item.pergunta}</span>
                  <ChevronDown
                    className={
                      estaAberta
                        ? "h-5 w-5 shrink-0 rotate-180 text-azure transition-transform"
                        : "h-5 w-5 shrink-0 text-muted transition-transform"
                    }
                  />
                </button>
                                <div
                  className={`grid transition-all duration-300 ease-out ${
                    estaAberta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 text-sm leading-relaxed text-muted">{item.resposta}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
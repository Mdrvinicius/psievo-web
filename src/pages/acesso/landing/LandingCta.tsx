import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

export default function LandingCta() {
  return (
    <section className="bg-appbg px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-line">
          {/* Brilho decorativo */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-10 top-0 h-56 w-72 rounded-full bg-sky/20 blur-3xl" />
            <div className="absolute -right-10 bottom-0 h-56 w-72 rounded-full bg-lime/20 blur-3xl" />
          </div>

          <div className="relative">
            <h2 className="font-display text-3xl text-navy sm:text-4xl">
              Pronto para cuidar melhor da sua agenda?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Comece hoje e organize clínica, profissionais e pacientes em minutos.
            </p>
            <Link
              to="/cadastro"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-azure px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-royal"
            >
              Criar conta grátis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
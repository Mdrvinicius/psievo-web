import { useState, useEffect } from "react"
import { Link } from "react-router"
import SidebarClinica from "@/components/SidebarClinica"
import TopbarClinica from "@/components/TopbarClinica"
import { pegarUsuario } from "@/lib/auth"

function PainelClinica() {
  const [nomeClinica, setNomeClinica] = useState("")

  useEffect(() => {
    async function carregar() {
      const usuario = await pegarUsuario()
      if (usuario && usuario.nomeClinica) {
        setNomeClinica(usuario.nomeClinica)
      }
    }
    carregar()
  }, [])

  // os 4 indicadores do topo (sem valores falsos; vêm do back depois)
  const indicadores = [
    { titulo: "Atendimentos hoje" },
    { titulo: "Profissionais atendendo" },
    { titulo: "Confirmados" },
    { titulo: "Pendentes" },
  ]

  return (
    <div className="flex min-h-svh bg-appbg">
      <SidebarClinica />

      <div className="flex flex-1 flex-col">
        <TopbarClinica nomeClinica={nomeClinica} />

        <main className="flex flex-1 flex-col gap-6 p-6">
          {/* Título */}
          <div>
            <h2 className="text-2xl font-bold text-ink">Hoje na clínica</h2>
            <p className="mt-1 text-sm text-muted">Visão geral dos atendimentos do dia.</p>
          </div>

          {/* 4 indicadores (sem valores falsos) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {indicadores.map((item) => (
              <div key={item.titulo} className="rounded-xl border border-line bg-white p-5">
                <p className="text-sm text-muted">{item.titulo}</p>
                <p className="mt-2 text-3xl font-bold text-ink">—</p>
              </div>
            ))}
          </div>

          {/* Duas colunas: Agenda + Profissionais hoje */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* ESQUERDA: Agenda de hoje */}
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Agenda de hoje</h3>
                  <Link to="/clinica/acompanhamento" className="text-sm text-azure hover:underline">
                    Ver todos agendamentos
                  </Link>
                </div>
                <p className="mt-4 text-sm text-muted">Nenhum atendimento para hoje.</p>
              </div>
            </div>

            {/* DIREITA: Profissionais hoje */}
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="text-base font-bold text-ink">Profissionais hoje</h3>
              <p className="mt-4 text-sm text-muted">Nenhum profissional em atendimento.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default PainelClinica
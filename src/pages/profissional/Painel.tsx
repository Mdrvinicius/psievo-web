import logo from "@/assets/logo.png"
import { Link } from "react-router"
import {
  Home,
  Calendar,
  CalendarCheck,
  Inbox,
  Users,
  ClipboardList,
  Megaphone,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Bell,
  ChevronDown,
  Stethoscope,
  ArrowRight,
  Plus,
  UserPlus,
  CalendarPlus,
  FileText,

} from "lucide-react"

function Painel() {

  type Status = "Confirmado" | "Pendente" | "Cancelada"

  const indicadores = [
    { icone: Stethoscope, titulo: "Consultas hoje", valor: "5", rodape: "Próxima: 09:30" },
    { icone: Users, titulo: "Pacientes ativos", valor: "23", rodape: "Total de pacientes" },
    { icone: ClipboardList, titulo: "Evoluções este mês", valor: "18", rodape: "Registros realizados" },
  ]

  const consultasHoje: { id: number; hora: string; paciente: string; status: Status }[] = [
    { id: 1, hora: "09:00", paciente: "Ana Clara Silva", status: "Confirmado" },
    { id: 2, hora: "10:30", paciente: "Rafael Dias", status: "Confirmado" },
    { id: 3, hora: "11:00", paciente: "Antonio Carlos", status: "Confirmado" },
    { id: 4, hora: "14:00", paciente: "Pedro José", status: "Pendente" },
    { id: 5, hora: "14:00", paciente: "Paula Carla", status: "Confirmado" },
    { id: 6, hora: "15:00", paciente: "Andreia Tonia", status: "Cancelada" },
  ]



  const estiloStatus: Record<Status, string> = {
    Confirmado: "bg-green-100 text-green-700",
    Pendente: "bg-yellow-100 text-yellow-700",
    Cancelada: "bg-red-100 text-red-700",
  }

  const avisos = [
  { id: 1, titulo: "Atraso na consulta da tarde", texto: "Devido a um imprevisto, as consultas da tarde poderão sofrer pequenos atrasos.", data: "27/05/2026" },
  { id: 2, titulo: "Feriado – 30/05", texto: "Não haverá atendimento na próxima sexta-feira (30/05).", data: "25/05/2026" },
  { id: 3, titulo: "Novo horário disponível", texto: "Quartas-feiras à noite agora com horário disponível.", data: "23/05/2026" },
]

const atalhos = [
  { icone: UserPlus, label: "Novo paciente" },
  { icone: CalendarPlus, label: "Adicionar horário" },
  { icone: FileText, label: "Nova evolução" },
  { icone: Megaphone, label: "Enviar aviso" },
]



  return (
    <div className="flex min-h-svh bg-appbg">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
        {/* Logo */}
        <div className="border-b border-line p-6">
          <h1 className="text-xl font-bold">
            <span className="text-azure">Psi</span>
            <span className="text-navy">Evo</span>
          </h1>
          <p className="mt-1 text-xs text-muted">Evolução que transforma</p>
        </div>

        {/* Itens de menu (principais) */}
        <nav className="flex flex-1 flex-col gap-1 p-4">
          <Link to="/painel" className="flex items-center gap-3 rounded-lg bg-appbg px-3 py-2 text-sm font-medium text-azure">
            <Home className="h-5 w-5" />
            Painel
          </Link>
          <Link to="/agenda" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Calendar className="h-5 w-5" />
            Agenda
          </Link>
          <Link to="/disponibilidade" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <CalendarCheck className="h-5 w-5" />
            Disponibilidade
          </Link>
          <Link to="/solicitacoes" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Inbox className="h-5 w-5" />
            Solicitações
          </Link>
          <Link to="/pacientes" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Users className="h-5 w-5" />
            Pacientes
          </Link>
          <Link to="/prontuario" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <ClipboardList className="h-5 w-5" />
            Prontuário
          </Link>
          <Link to="/avisos" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Megaphone className="h-5 w-5" />
            Avisos
          </Link>

          <div className="my-2 border-t border-line" />

          <Link to="/pagamentos" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Wallet className="h-5 w-5" />
            Pagamentos
          </Link>
          <Link to="/relatorios" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <BarChart3 className="h-5 w-5" />
            Relatórios
          </Link>
        </nav>

        {/* Rodapé: Configurações e Sair */}
        <div className="flex flex-col gap-1 border-t border-line p-4">
          <Link to="/configuracoes" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <Settings className="h-5 w-5" />
            Configurações
          </Link>
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-appbg">
            <LogOut className="h-5 w-5" />
            Sair
          </Link>
        </div>
      </aside>

      {/* Área principal: barra de cima + conteúdo */}
      <div className="flex flex-1 flex-col">
        {/* Barra de cima */}
        <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
          {/* Lado esquerdo: hambúrguer (só no celular) + título */}
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg p-2 text-ink hover:bg-appbg md:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-lg font-bold text-ink">Painel</span>
          </div>

          {/* Lado direito: sininho + usuário */}
          <div className="flex items-center gap-4">
            <button type="button" className="flex items-center gap-1 rounded-lg p-2 text-ink hover:bg-appbg">
              <Bell className="h-5 w-5" />
              <span className="text-sm">3</span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </button>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-sm font-medium text-ink">César Vinícius</p>
                <p className="text-xs text-muted">Psicólogo</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky text-sm font-semibold text-white">
                CV
              </div>
            </div>
          </div>
        </header>

        {/* Conteúdo (o miolo) */}
        <main className="flex flex-1 flex-col gap-6 p-6">

  {/* Saudação + botão */}
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-2xl font-bold text-ink">Olá, César!</h2>
      <p className="mt-1 text-sm text-muted">Aqui está um resumo da sua rotina hoje.</p>
    </div>

    <button
      type="button"
      className="flex items-center justify-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
    >
      <Plus className="h-4 w-4" />
      Novo agendamento
    </button>
  </div>

  {/* Três cartões de indicadores */}
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {indicadores.map((item) => (
      <div key={item.titulo} className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-appbg text-azure">
            <item.icone className="h-5 w-5" />
          </div>
          <ArrowRight className="h-5 w-5 text-muted" />
        </div>

        <p className="mt-4 text-sm text-muted">{item.titulo}</p>
        <p className="mt-1 text-3xl font-bold text-ink">{item.valor}</p>

        <p className="mt-4 border-t border-line pt-3 text-xs text-muted">{item.rodape}</p>
      </div>
    ))}
  </div>

  {/* Duas colunas: Agenda (larga) + Avisos/Atalhos (estreita) */}
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

    {/* ESQUERDA: Agenda de hoje (ocupa 2 de 3 colunas) */}
    <div className="lg:col-span-2">
      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-ink">Agenda de hoje</h3>
          <Link to="/agenda" className="text-sm text-azure hover:underline">
            Ver todos agendamentos
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {consultasHoje.map((consulta) => (
            <div
              key={consulta.id}
              className="flex items-center justify-between rounded-lg border border-line px-4 py-3"
            >
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-ink">{consulta.hora}</span>
                <span className="text-sm text-ink">{consulta.paciente}</span>
              </div>

              <span className={`rounded-full px-3 py-1 text-xs font-medium ${estiloStatus[consulta.status]}`}>
                {consulta.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* DIREITA: Avisos + Atalhos (preenchemos no próximo passo) */}
    <div className="flex flex-col gap-6">
      {/* vazio por enquanto */}
      {/* Avisos recentes */}
<div className="rounded-xl border border-line bg-white p-5">
  <div className="flex items-center justify-between">
    <h3 className="text-base font-bold text-ink">Avisos recentes</h3>
    <Link to="/avisos" className="text-sm text-azure hover:underline">Ver todos</Link>
  </div>

  <div className="mt-4 flex flex-col divide-y divide-line">
    {avisos.map((aviso) => (
      <div key={aviso.id} className="py-3 first:pt-0">
        <p className="text-sm font-semibold text-ink">{aviso.titulo}</p>
        <p className="mt-1 text-xs text-muted">{aviso.texto}</p>
        <p className="mt-1 text-xs text-muted">{aviso.data}</p>
      </div>
    ))}
  </div>
</div>

{/* Atalhos rápidos */}
<div className="rounded-xl border border-line bg-white p-5">
  <h3 className="text-base font-bold text-ink">Atalhos rápidos</h3>

  <div className="mt-4 grid grid-cols-2 gap-3">
    {atalhos.map((atalho) => (
      <button
        key={atalho.label}
        type="button"
        className="flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-3 text-xs font-medium text-ink hover:bg-appbg"
      >
        <atalho.icone className="h-4 w-4 text-azure" />
        {atalho.label}
      </button>
    ))}
  </div>
</div>
    </div>

  </div>

</main>
      </div>

    </div>
  )
}

export default Painel
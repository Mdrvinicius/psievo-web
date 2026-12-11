type Props = {
  status: string
}

// mapa: cada status → suas classes de cor e o texto exibido
const estilos: Record<string, { classe: string; texto: string }> = {
  ATIVO:       { classe: "bg-success-soft text-success", texto: "Ativo" },
  DISPONIVEL:  { classe: "bg-success-soft text-success", texto: "Disponível" },
  CONFIRMADO:  { classe: "bg-success-soft text-success", texto: "Confirmado" },
  SOLICITADO:  { classe: "bg-warning-soft text-warning", texto: "Pendente" },
  PENDENTE:    { classe: "bg-warning-soft text-warning", texto: "Pendente" },
  INATIVO:     { classe: "bg-line text-ink",     texto: "Inativo" },   
  CANCELADA:   { classe: "bg-error-soft text-error",     texto: "Cancelada" },
  REALIZADO:   { classe: "bg-sky/20 text-navy", texto: "Realizado" },
  PAGO:         { classe: "bg-success-soft text-success", texto: "Pago" },       // <-- NOVO
  CANCELADO:    { classe: "bg-error-soft text-error", texto: "Cancelado" },      // <-- NOVO
  REEMBOLSADO:  { classe: "bg-line text-ink", texto: "Reembolsado" },   
  FALTA:       { classe: "bg-warning-soft text-warning", texto: "Falta" },
  COM_ACESSO:  { classe: "bg-success-soft text-success", texto: "Vinculado" },   // <-- NOVO
  SEM_ACESSO:  { classe: "bg-sky/20 text-navy", texto: "Gerado" },  
  REAGENDAMENTO: { classe: "bg-sky/20 text-navy", texto: "Reagendamento" },   // <-- NOVO
  CANCELAMENTO:  { classe: "bg-error-soft text-error", texto: "Cancelamento" }, 
}

function StatusTag({ status }: Props) {
  // busca o estilo; se não achar, usa um neutro
  const estilo = estilos[status] ?? { classe: "bg-appbg text-muted", texto: status }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${estilo.classe}`}>
      {estilo.texto}
    </span>
  )
}

export default StatusTag
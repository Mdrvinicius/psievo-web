import { format, isValid, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

// formata um numero como moeda brasileira (R$). Nulo/indefinido vira "R$ 0,00".
export function formatarDinheiro(valor: number | null | undefined): string {
  if (valor == null) return "R$ 0,00";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// recebe um timestamp do back (com hora/fuso) e devolve so a data em dd/MM/yyyy.
// protege contra data vazia ou invalida.
export function formatarData(valor: string | null | undefined): string {
  if (!valor) return "";
  const soData = valor.split(" ")[0].split("T")[0]; // descarta hora e fuso
  const data = parseISO(soData);
  if (!isValid(data)) return "";
  return format(data, "dd/MM/yyyy", { locale: ptBR });
}

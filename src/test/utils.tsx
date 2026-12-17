import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

// renderiza dentro de um roteador de mentira (telas usam Link/navegacao)
export function renderComRouter(ui: ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

// cria uma resposta de fetch falsa (so pra teste)
export function respostaFake(dados: unknown, ok = true): Response {
  return { ok, json: async () => dados } as Response;
}

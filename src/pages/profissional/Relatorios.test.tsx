import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComRouter, respostaFake } from "@/test/utils";

vi.mock("@/lib/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth")>();
  return {
    ...actual,
    apiFetch: vi.fn(),
    pegarUsuario: vi.fn(async () => ({
      id: "1", nome: "Dr. Teste", email: "t@t.com",
      papel: "PROFISSIONAL", profissao: "PSICOLOGO", nomeClinica: null,
    })),
  };
});
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { apiFetch } from "@/lib/auth";
import Relatorios from "@/pages/profissional/Relatorios";

const apiFetchMock = vi.mocked(apiFetch);

const financeiro = {
  totais: { faturamento: 6000, recebido: 5100, pendente: 900, liquido: 4570 },
  origens: [{ origem: "Clínica X", faturado: 3600, comissao_percentual: 30, comissao: 1080, liquido: 2520, recebido: 3000, pendente: 600 }],
};
const atendimento = {
  totais: { agendados: 98, realizados: 85, cancelados: 7, faltas: 6, taxa_comparecimento: 90 },
  origens: [{ origem: "Clínica X", agendados: 48, realizados: 44, cancelados: 2, faltas: 2 }],
};

function mockApi() {
  apiFetchMock.mockImplementation(async (url: string) => {
    if (url.includes("/relatorios/financeiro")) return respostaFake(financeiro);
    if (url.includes("/relatorios/atendimento")) return respostaFake(atendimento);
    return respostaFake({});
  });
}

describe("Relatorios profissional (tela)", () => {
  beforeEach(() => { vi.clearAllMocks(); mockApi(); });

  it("exibe os cards do financeiro com os dados do back", async () => {
    renderComRouter(<Relatorios />);
    expect(await screen.findByText("Faturamento")).toBeInTheDocument();
    expect(screen.getByText("Recebido")).toBeInTheDocument();
    expect(screen.getByText(/5\.100,00/)).toBeInTheDocument();
  });

  it("mostra a tabela por origem", async () => {
    renderComRouter(<Relatorios />);
    expect(await screen.findByText("Clínica X")).toBeInTheDocument();
  });

  it("troca para a aba de atendimento ao clicar", async () => {
    const user = userEvent.setup();
    renderComRouter(<Relatorios />);
    await screen.findByText("Faturamento");
    await user.click(screen.getByRole("button", { name: "Atendimento" }));
    expect(await screen.findByText("Taxa de comparecimento")).toBeInTheDocument();
  });
});

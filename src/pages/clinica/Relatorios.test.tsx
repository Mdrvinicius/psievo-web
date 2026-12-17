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
      id: "1", nome: "Admin", email: "a@a.com",
      papel: "ADMIN", profissao: null, nomeClinica: "Clínica Teste",
    })),
  };
});
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { apiFetch } from "@/lib/auth";
import Relatorios from "@/pages/clinica/Relatorios";

const apiFetchMock = vi.mocked(apiFetch);

const profissionais = [{ id: "1", nome: "Dra. Ryanne" }];
const financeiro = {
  totais: { faturamento: 9600, recebido: 5100, pendente: 900, parte_clinica: 2560, liquido: 7040 },
  profissionais: [{ profissional: "Dr. César Vinícius", faturado: 3600, comissao_percentual: 30, comissao: 1080, liquido: 2520, recebido: 3000, pendente: 600 }],
};
const atendimento = {
  totais: { agendados: 98, realizados: 85, cancelados: 7, faltas: 6, taxa_comparecimento: 90 },
  profissionais: [{ profissional: "Dr. César Vinícius", agendados: 48, realizados: 44, cancelados: 2, faltas: 2 }],
};

function mockApi() {
  apiFetchMock.mockImplementation(async (url: string) => {
    if (url.includes("/clinica/profissionais")) return respostaFake(profissionais);
    if (url.includes("/clinica/relatorios/financeiro")) return respostaFake(financeiro);
    if (url.includes("/clinica/relatorios/atendimento")) return respostaFake(atendimento);
    return respostaFake({});
  });
}

describe("Relatorios clinica (tela)", () => {
  beforeEach(() => { vi.clearAllMocks(); mockApi(); });

  it("exibe os cards do financeiro incluindo Parte Clínica", async () => {
    renderComRouter(<Relatorios />);
    expect(await screen.findByText("Parte Clínica")).toBeInTheDocument();
    expect(screen.getByText("Faturamento")).toBeInTheDocument();
    expect(screen.getByText(/5\.100,00/)).toBeInTheDocument();
  });

  it("popula o filtro com os profissionais da clinica", async () => {
    renderComRouter(<Relatorios />);
    expect(await screen.findByText("Dra. Ryanne")).toBeInTheDocument();
  });

  it("mostra a tabela por profissional", async () => {
    renderComRouter(<Relatorios />);
    expect(await screen.findByText("Dr. César Vinícius")).toBeInTheDocument();
  });

  it("troca para a aba de atendimento ao clicar", async () => {
    const user = userEvent.setup();
    renderComRouter(<Relatorios />);
    await screen.findByText("Parte Clínica");
    await user.click(screen.getByRole("button", { name: "Atendimento" }));
    expect(await screen.findByText("Taxa de comparecimento")).toBeInTheDocument();
  });
});

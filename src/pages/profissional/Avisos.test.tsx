import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComRouter, respostaFake } from "@/test/utils";

// simula o modulo auth: mantem o resto real, troca apiFetch e pegarUsuario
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
// simula os toasts pra verificar que foram chamados
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { apiFetch } from "@/lib/auth";
import { toast } from "sonner";
import Avisos from "@/pages/profissional/Avisos";

const apiFetchMock = vi.mocked(apiFetch);

describe("Avisos profissional (tela)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mostra o estado vazio quando nao ha avisos", async () => {
    apiFetchMock.mockResolvedValue(respostaFake([]));
    renderComRouter(<Avisos />);
    expect(await screen.findByText("Nenhum aviso publicado ainda.")).toBeInTheDocument();
  });

  it("lista os avisos vindos do back", async () => {
    apiFetchMock.mockResolvedValue(
      respostaFake([{ id: "1", titulo: "Recesso", conteudo: "Clinica fechada", criado_em: "2026-12-13 10:00:00" }]),
    );
    renderComRouter(<Avisos />);
    expect(await screen.findByText("Recesso")).toBeInTheDocument();
    expect(screen.getByText("Clinica fechada")).toBeInTheDocument();
  });

  it("bloqueia publicar com campos vazios e mostra erro", async () => {
    const user = userEvent.setup();
    apiFetchMock.mockResolvedValue(respostaFake([]));
    renderComRouter(<Avisos />);
    await screen.findByText("Nenhum aviso publicado ainda.");
    await user.click(screen.getByText("Publicar aviso"));
    expect(toast.error).toHaveBeenCalledWith("Preencha título e conteúdo.");
  });
});

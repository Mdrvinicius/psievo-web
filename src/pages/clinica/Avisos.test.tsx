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
import { toast } from "sonner";
import Avisos from "@/pages/clinica/Avisos";

const apiFetchMock = vi.mocked(apiFetch);

describe("Avisos clinica (tela)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mostra o estado vazio quando nao ha avisos", async () => {
    apiFetchMock.mockResolvedValue(respostaFake([]));
    renderComRouter(<Avisos />);
    expect(await screen.findByText("Nenhum aviso publicado ainda.")).toBeInTheDocument();
  });

  it("lista os avisos da clinica vindos do back", async () => {
    apiFetchMock.mockResolvedValue(
      respostaFake([{ id: "1", titulo: "Feriado", conteudo: "Nao havera atendimento", criado_em: "2026-12-13 10:00:00" }]),
    );
    renderComRouter(<Avisos />);
    expect(await screen.findByText("Feriado")).toBeInTheDocument();
    expect(screen.getByText("Nao havera atendimento")).toBeInTheDocument();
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

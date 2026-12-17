import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import RotaProtegida from "@/components/RotaProtegida";
import { estaLogado } from "@/lib/auth";

// substitui o modulo auth por uma versao controlavel no teste
vi.mock("@/lib/auth", () => ({
  estaLogado: vi.fn(),
}));
const estaLogadoMock = vi.mocked(estaLogado);

function montar() {
  return render(
    <MemoryRouter initialEntries={["/privado"]}>
      <Routes>
        <Route path="/login" element={<div>Tela de Login</div>} />
        <Route
          path="/privado"
          element={
            <RotaProtegida>
              <div>Conteudo Protegido</div>
            </RotaProtegida>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RotaProtegida", () => {
  beforeEach(() => estaLogadoMock.mockReset());

  it("mostra o conteudo quando o usuario esta logado", () => {
    estaLogadoMock.mockReturnValue(true);
    montar();
    expect(screen.getByText("Conteudo Protegido")).toBeInTheDocument();
  });

  it("redireciona para o login quando nao esta logado", () => {
    estaLogadoMock.mockReturnValue(false);
    montar();
    expect(screen.getByText("Tela de Login")).toBeInTheDocument();
    expect(screen.queryByText("Conteudo Protegido")).not.toBeInTheDocument();
  });

  it("nao mostra o conteudo protegido sem token", () => {
    estaLogadoMock.mockReturnValue(false);
    montar();
    expect(screen.queryByText("Conteudo Protegido")).toBeNull();
  });
});

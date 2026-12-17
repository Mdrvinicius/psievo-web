import { describe, it, expect, beforeEach } from "vitest";
import { cargoExibido, estaLogado, pegarPapel, salvarToken, type Usuario } from "@/lib/auth";

// monta um usuario de teste sem repetir todos os campos
function usuarioFake(dados: Partial<Usuario>): Usuario {
  return {
    id: "1",
    nome: "Teste",
    email: "teste@exemplo.com",
    papel: "PACIENTE",
    profissao: null,
    nomeClinica: null,
    ...dados,
  };
}

// cria um JWT falso no formato cabecalho.payload.assinatura (so pra teste)
function tokenFake(payload: object): string {
  const base64url = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url(payload)}.assinatura`;
}

describe("cargoExibido", () => {
  it("retorna Psicólogo para profissional psicólogo", () => {
    expect(cargoExibido(usuarioFake({ papel: "PROFISSIONAL", profissao: "PSICOLOGO" }))).toBe("Psicólogo");
  });
  it("retorna Psiquiatra para profissional psiquiatra", () => {
    expect(cargoExibido(usuarioFake({ papel: "PROFISSIONAL", profissao: "PSIQUIATRA" }))).toBe("Psiquiatra");
  });
  it("retorna Profissional quando a profissão não é reconhecida", () => {
    expect(cargoExibido(usuarioFake({ papel: "PROFISSIONAL", profissao: null }))).toBe("Profissional");
  });
  it("retorna Paciente para o papel PACIENTE", () => {
    expect(cargoExibido(usuarioFake({ papel: "PACIENTE" }))).toBe("Paciente");
  });
  it("retorna Administrador para o papel ADMIN", () => {
    expect(cargoExibido(usuarioFake({ papel: "ADMIN" }))).toBe("Administrador");
  });
});

describe("estaLogado", () => {
  beforeEach(() => localStorage.clear());

  it("retorna true quando há token salvo", () => {
    salvarToken("qualquer-token");
    expect(estaLogado()).toBe(true);
  });
  it("retorna false quando não há token", () => {
    expect(estaLogado()).toBe(false);
  });
});

describe("pegarPapel", () => {
  beforeEach(() => localStorage.clear());

  it("extrai o papel de dentro de um token válido", () => {
    salvarToken(tokenFake({ sub: "1", papel: "ADMIN" }));
    expect(pegarPapel()).toBe("ADMIN");
  });
  it("retorna null quando não há token", () => {
    expect(pegarPapel()).toBe(null);
  });
  it("retorna null quando o token é inválido", () => {
    salvarToken("isso-nao-e-um-jwt");
    expect(pegarPapel()).toBe(null);
  });
});

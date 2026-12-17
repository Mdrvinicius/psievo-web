import { describe, it, expect } from "vitest";
import { formatarDinheiro, formatarData } from "@/lib/format";

describe("formatarDinheiro", () => {
  it("formata um valor inteiro em reais", () => {
    expect(formatarDinheiro(1080)).toMatch(/^R\$\s*1\.080,00$/);
  });
  it("formata um valor com centavos", () => {
    expect(formatarDinheiro(59.9)).toMatch(/^R\$\s*59,90$/);
  });
  it("formata zero", () => {
    expect(formatarDinheiro(0)).toMatch(/^R\$\s*0,00$/);
  });
  it("usa separador de milhar em valores grandes", () => {
    expect(formatarDinheiro(9600)).toMatch(/^R\$\s*9\.600,00$/);
  });
  it("trata valor nulo como R$ 0,00", () => {
    expect(formatarDinheiro(null)).toBe("R$ 0,00");
  });
  it("trata valor indefinido como R$ 0,00", () => {
    expect(formatarDinheiro(undefined)).toBe("R$ 0,00");
  });
});

describe("formatarData", () => {
  it("formata um timestamp com hora", () => {
    expect(formatarData("2026-12-13 10:00:00")).toBe("13/12/2026");
  });
  it("formata um timestamp ISO com T e fuso", () => {
    expect(formatarData("2026-12-13T10:00:00Z")).toBe("13/12/2026");
  });
  it("formata uma data sem hora", () => {
    expect(formatarData("2026-12-13")).toBe("13/12/2026");
  });
  it("retorna vazio para data nula", () => {
    expect(formatarData(null)).toBe("");
  });
  it("retorna vazio para string vazia", () => {
    expect(formatarData("")).toBe("");
  });
  it("retorna vazio para data inválida", () => {
    expect(formatarData("isso-nao-e-data")).toBe("");
  });
});

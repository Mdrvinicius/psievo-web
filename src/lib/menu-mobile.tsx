import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";

type MenuMobileContexto = {
  aberto: boolean;
  abrir: () => void;
  fechar: () => void;
};

const Contexto = createContext<MenuMobileContexto | null>(null);

export function MenuMobileProvider({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const abrir = useCallback(() => setAberto(true), []);
  const fechar = useCallback(() => setAberto(false), []);
  const valor = useMemo(() => ({ aberto, abrir, fechar }), [aberto, abrir, fechar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useMenuMobile() {
  const ctx = useContext(Contexto);
  if (!ctx) {
    throw new Error("useMenuMobile precisa estar dentro de <MenuMobileProvider>");
  }
  return ctx;
}
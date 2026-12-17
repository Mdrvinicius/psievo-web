import { API_URL } from "./api"
import { jwtDecode } from "jwt-decode"   

const CHAVE_TOKEN = "token"

// Guarda o token (após o login)
export function salvarToken(token: string) {
  localStorage.setItem(CHAVE_TOKEN, token)
}

// Lê o token (para enviar em requisições protegidas)
export function pegarToken(): string | null {
  return localStorage.getItem(CHAVE_TOKEN)
}

// Remove o token (no logout)
export function removerToken() {
  localStorage.removeItem(CHAVE_TOKEN)
}

// Diz se o usuário está logado (tem token guardado)
export function estaLogado(): boolean {
  return pegarToken() !== null
}

export async function apiFetch(url: string, opcoes: RequestInit = {}) {
  const token = pegarToken()

  // monta os cabeçalhos: o que já veio + o Authorization + o Content-Type
  const headers = {
    "Content-Type": "application/json",
    ...opcoes.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }

  
  

  return fetch(url, { ...opcoes, headers })

}

// <-- NOVO: formato do conteúdo que esperamos dentro do token
type TokenPayload = {
  sub: string      // id do usuário
  papel: string    // "PACIENTE" | "PROFISSIONAL" | "ADMIN"
}

// <-- NOVO: lê o papel de dentro do token guardado
export function pegarPapel(): string | null {
  const token = pegarToken()
  if (!token) return null

  try {
    const payload = jwtDecode<TokenPayload>(token)
    return payload.papel
  } catch {
    return null
  }

}

// <-- NOVO: formato do usuário que a rota /auth/me devolve
export type Usuario = {
  id: string
  nome: string
  email: string
  papel: string
  profissao: string | null
  nomeClinica: string | null
}

// <-- NOVO: busca os dados do usuário logado no back
export async function pegarUsuario(): Promise<Usuario | null> {
  try {
    const resposta = await apiFetch(`${API_URL}/auth/me`)
    if (!resposta.ok) return null
    return await resposta.json()
  } catch {
    return null
  }
}

// <-- NOVO: decide o que mostrar embaixo do nome no topo
export function cargoExibido(usuario: Usuario): string {
  if (usuario.papel === "PROFISSIONAL") {
    if (usuario.profissao === "PSICOLOGO") return "Psicólogo"
    if (usuario.profissao === "PSIQUIATRA") return "Psiquiatra"
    return "Profissional"
  }
  if (usuario.papel === "PACIENTE") return "Paciente"
  if (usuario.papel === "ADMIN") return "Administrador"
  return usuario.papel
}
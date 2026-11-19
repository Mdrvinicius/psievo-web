// Central de autenticação: o ÚNICO lugar que fala com o localStorage.
// Quando migrarmos para cookie httpOnly, só este arquivo muda.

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
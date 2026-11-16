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
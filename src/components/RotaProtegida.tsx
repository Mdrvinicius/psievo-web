import { Navigate } from "react-router"
import { estaLogado } from "@/lib/auth"

function RotaProtegida({ children }: { children: React.ReactNode }) {
  if (!estaLogado()) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default RotaProtegida
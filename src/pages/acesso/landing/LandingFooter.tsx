import Logo from "@/components/Logo";

const links = ["Privacidade", "Termos", "Contato"];

export default function LandingFooter() {
  return (
    <footer className="border-t border-line bg-appbg">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between sm:px-6">
        <Logo className="h-7 w-auto" />
        <p className="text-sm text-muted">© 2026 PsiEvo. Todos os direitos reservados.</p>
        <nav className="flex items-center gap-6">
          {links.map((label) => (
            <a key={label} href="#" className="text-sm text-muted transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
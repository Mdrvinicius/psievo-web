import logoPsievo from "@/assets/psievo-logo.png";

type LogoProps = {
  className?: string;
};

export default function Logo({ className = "h-8 w-auto" }: LogoProps) {
  return <img src={logoPsievo} alt="PsiEvo" className={className} />;
}
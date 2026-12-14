import LandingTopbar from "./LandingTopbar";
import LandingHero from "./LandingHero";
import LandingRecursos from "./LandingRecursos"
import LandingParaQuem from "./LandingParaQuem";
import LandingComoFunciona from "./LandingComoFunciona"; 
import LandingPlanos from "./LandingPlanos";
import LandingDuvidas from "./LandingDuvidas";
import LandingCta from "./LandingCta";      
import LandingFooter from "./LandingFooter"; 

export default function Landing() {
  return (
    <div className="min-h-screen bg-appbg">
      <LandingTopbar />
      <main>
        <LandingHero />
        <LandingRecursos />
        <LandingParaQuem/>
        <LandingComoFunciona />
        <LandingPlanos />
        <LandingDuvidas />
        <LandingCta />  
      </main>
      <LandingFooter />
    </div>
  );
}
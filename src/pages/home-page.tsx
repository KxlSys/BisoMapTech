import { Link } from "react-router-dom";
import { Users, MapPin, ArrowRight, ShieldCheck, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:pb-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          BisoMapTech
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
          L'annuaire des talents tech congolais : trouvez les bonnes personnes, les bons espaces et les bons projets.
        </p>
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="leading-relaxed">
            Pour limiter le spam, les messages privés sont possibles uniquement après acceptation d’une demande de connexion.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel flex flex-col justify-between rounded-xl border border-white/10 p-6">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <Users className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold">Talents</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Carte interactive des développeurs, designers et profils tech en République du Congo.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Button asChild className="h-11 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
              <Link to="/talents">
                Voir les talents
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="h-11 border border-white/15 bg-white/5 hover:bg-white/8 text-foreground font-semibold">
              <Link to="/contributeurs">
                Annuaire
              </Link>
            </Button>
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between rounded-xl border border-white/10 p-6">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <MapPin className="h-5 w-5 shrink-0 text-tertiary" aria-hidden="true" />
              <h2 className="text-xl font-bold">Lieux</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Hubs tech, coworkings, incubateurs et espaces utiles à la communauté.
            </p>
          </div>
          <div className="mt-5">
            <Button asChild className="h-11 gap-2 border border-white/15 bg-white/5 hover:bg-white/8 text-foreground font-semibold">
              <Link to="/lieux">
                Voir les lieux
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between rounded-xl border border-white/10 p-6">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <Handshake className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold">Matching</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Trouvez des collaborateurs, rejoignez des projets ou déposez le vôtre.
            </p>
          </div>
          <div className="mt-5">
            <Button asChild className="h-11 gap-2 border border-white/15 bg-white/5 hover:bg-white/8 text-foreground font-semibold">
              <Link to="/matching">
                Explorer le matching
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

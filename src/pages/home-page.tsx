import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Users, MapPin, ArrowRight, Handshake, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { useFilterStore } from "@/store/filter-store";
import { supabase } from "@/lib/supabase";
import { usePageMeta } from "@/hooks/use-page-meta";

interface LiveCounters {
  talents: number;
  cities: number;
}

export function HomePage() {
  usePageMeta({
    title: "BisoMapTech — Talents, lieux et projets tech au Congo",
    description:
      "L'annuaire vivant des talents tech congolais : explorez la carte des profils, découvrez les lieux tech et trouvez des projets.",
  });

  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setSearchQuery } = useFilterStore();
  const [query, setQuery] = useState("");
  const [counters, setCounters] = useState<LiveCounters | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCounters() {
      try {
        const { data, error } = await supabase.from("profiles").select("city");
        if (cancelled || error || !data || data.length === 0) return;
        const cities = new Set(data.map((row) => row.city).filter(Boolean)).size;
        setCounters({ talents: data.length, cities });
      } catch {
        // Silencieux en cas de panne serveur : on n'affiche jamais de faux zéros.
      }
    }

    loadCounters();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setSearchQuery(query.trim());
    navigate("/talents");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 md:pb-12 md:pt-12">
      <div className="pointer-events-none absolute left-1/2 top-24 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/6 blur-[120px]" />

      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">
          BisoMapTech
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">
          L&apos;annuaire vivant des talents tech congolais — trouvez les bonnes personnes, les bons espaces et les bons projets.
        </p>

        {counters && (
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-medium text-foreground">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="tabular-nums font-semibold">{counters.talents}</span>{" "}
              <span className="text-muted-foreground">
                talent{counters.talents > 1 ? "s" : ""}
              </span>
            </span>
            {counters.cities > 0 && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="tabular-nums font-semibold">{counters.cities}</span>{" "}
                <span className="text-muted-foreground">
                  ville{counters.cities > 1 ? "s" : ""}
                </span>
              </span>
            )}
          </div>
        )}

        {/* Barre de recherche rapide */}
        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nom, compétence ou ville…"
              aria-label="Rechercher un talent, une compétence ou une ville"
              className="h-11 w-full rounded-xl border border-white/15 bg-white/5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <Button
            type="submit"
            className="h-11 shrink-0 gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Rechercher
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        {/* Appel direct pour rejoindre la carte */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {user ? (
            <Link
              to="/profil/edit"
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline underline-offset-4"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Gérer votre profil
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline underline-offset-4"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Ajouter votre profil sur la carte
              </Link>
              <span className="text-xs text-muted-foreground">
                Connexion via GitHub requise
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel flex flex-col rounded-2xl border border-white/12 p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Talents</h2>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            Carte interactive des développeurs, designers et profils tech en République du Congo.
          </p>
          <div className="mt-5">
            <Link to="/talents">
              <Button className="h-11 gap-2 bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
                Voir les talents
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="glass-panel flex flex-col rounded-2xl border border-white/12 p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-foreground">
            <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Lieux</h2>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            Hubs tech, coworkings, incubateurs et lieux de formation de la communauté.
          </p>
          <div className="mt-5">
            <Link to="/lieux">
              <Button
                variant="outline"
                className="h-11 gap-2 border-white/25 bg-white/10 font-semibold text-foreground hover:border-primary/40 hover:bg-white/15"
              >
                Voir les lieux
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="glass-panel flex flex-col rounded-2xl border border-white/12 p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-foreground">
            <Handshake className="h-5 w-5 text-violet-400" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Matching</h2>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            Trouvez des collaborateurs, rejoignez des projets ou déposez le vôtre.
          </p>
          <div className="mt-5">
            <Link to="/matching">
              <Button
                variant="outline"
                className="h-11 gap-2 border-white/25 bg-white/10 font-semibold text-foreground hover:border-primary/40 hover:bg-white/15"
              >
                Explorer les projets
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

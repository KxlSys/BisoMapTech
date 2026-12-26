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
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:pb-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          BisoMapTech
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
          L'annuaire des talents tech congolais : trouvez les bonnes personnes, les bons espaces et les bons projets.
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

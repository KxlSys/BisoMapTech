import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Handshake,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import type { Profile } from "@/types";
import { GitHubIcon } from "@/components/icons/brand-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DebouncedInput } from "@/components/ui/debounced-input";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterPanel } from "@/components/filters/filter-panel";
import { ActiveFilterChips } from "@/components/filters/active-filter-chips";
import { SortSelect } from "@/components/filters/sort-select";
import { useFilteredProfiles } from "@/hooks/use-filtered-profiles";
import { useFilterStore } from "@/store/filter-store";
import { ROLE_TYPE_LABELS, EXPERIENCE_LABELS } from "@/lib/constants";
import { cn, getSafeUrl } from "@/lib/utils";
import { usePageMeta } from "@/hooks/use-page-meta";
import { sanitizeUrl } from "@/lib/url-utils";
import React, { useState } from "react";

const QUICK_FILTERS = [
  "React",
  "JavaScript",
  "Python",
  "Flutter",
  "Node.js",
  "TypeScript",
  "PHP",
  "Vue.js",
];

function formatLastSeen(lastSeenAt?: string): string | null {
  if (!lastSeenAt) return null;
  const diffMs = Date.now() - new Date(lastSeenAt).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days === 0) return "Actif aujourd'hui";
  if (days <= 7) return `Actif il y a ${days}j`;
  if (days <= 30) return `Actif il y a ${Math.floor(days / 7)} sem.`;
  return null;
}

const ProfileCard = React.memo(function ProfileCard({ profile }: { profile: Profile }) {
  const lastSeen = formatLastSeen(profile.last_seen_at);

  return (
    <article className="glass-panel group relative rounded-xl border border-white/10 p-5 transition-colors hover:border-primary/40">
      {/* Absolute overlay Link covering the whole card for easy clickability, with no nested interactive children inside it */}
      <Link
        to={`/contributeurs/${profile.username}`}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`Voir le profil de ${profile.full_name}`}
      />

      <div className="relative z-10 pointer-events-none mb-4 flex items-start justify-between gap-3">
        <div className="relative shrink-0">
          <Avatar className="h-14 w-14 border-2 border-white/15">
            <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
            <AvatarFallback className="bg-primary/20 text-primary text-lg font-semibold">
              {profile.full_name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          {profile.open_to_collaboration && (
            <div className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-background">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="truncate text-sm font-bold leading-tight text-foreground group-hover:text-primary transition-colors">
            {profile.full_name}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-primary">
            {ROLE_TYPE_LABELS[profile.role_type]}
          </p>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{profile.city || "Congo"}</span>
          </div>
          {profile.open_to_collaboration && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-2 py-0.5 text-xs font-medium text-primary">
              Disponible
            </span>
          )}
        </div>

        <Badge
          variant="outline"
          className="shrink-0 border-white/10 bg-white/5 text-xs text-muted-foreground"
        >
          {EXPERIENCE_LABELS[profile.experience_level]}
        </Badge>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
        {profile.tech_stack.slice(0, 3).map((tech) => (
          <span
            key={tech}
            className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-muted-foreground"
          >
            {tech}
          </span>
        ))}
        {profile.tech_stack.length > 3 && (
          <span className="text-xs text-muted-foreground">
            +{profile.tech_stack.length - 3}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2 pointer-events-auto">
          {lastSeen && (
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {lastSeen}
            </span>
          )}
          {getSafeUrl(profile.github_url) && (
            <a
              href={sanitizeUrl(profile.github_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 -m-1 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-white/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
              aria-label={`Voir le profil GitHub de ${profile.full_name}`}
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
});

export function ContributorsPage() {
  usePageMeta({
    title: "Contributeurs | BisoMapTech",
    description:
      "Tous les talents tech congolais référencés : métier, ville, technologies et disponibilité.",
  });

  const { profiles, isLoading, error, total, page, totalPages, setPage, refetch } =
    useFilteredProfiles({ pageSize: 18 });
  const { techStack, searchQuery, setTechStack, setSearchQuery, resetFilters } = useFilterStore();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  if (isLoading && page === 1) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:pb-8">
        <Skeleton className="mb-6 h-10 w-72 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:pb-8">
      {/* Page header */}
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Contributeurs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {total.toLocaleString()} talent{total !== 1 ? "s" : ""} tech congolais
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobileFilterOpen(true)}
          className="gap-2 border border-white/10 bg-white/5 text-xs lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filtres
        </Button>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <DebouncedInput
          placeholder="Rechercher par nom, compétence..."
          value={searchQuery}
          onChange={(val) => setSearchQuery(val)}
          aria-label="Rechercher des contributeurs par nom ou compétence"
          className="bg-white/5 border-white/10 pl-10 text-sm focus:border-primary focus:ring-1 focus:ring-primary/30"
        />
      </div>

      {/* Quick filter chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        {QUICK_FILTERS.map((tech) => {
          const isActive = techStack.includes(tech);
          return (
            <button
              key={tech}
              onClick={() => {
                if (isActive) {
                  setTechStack(techStack.filter((t) => t !== tech));
                } else {
                  setTechStack([...techStack, tech]);
                }
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
                isActive
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-white/15 bg-white/5 text-muted-foreground hover:border-white/25 hover:text-foreground"
              )}
            >
              {tech}
            </button>
          );
        })}
      </div>

      {/* Sidebar + grid */}
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <FilterPanel />
          </div>
        </aside>

        <div>
          {/* Ce qui filtre, et dans quel ordre : visible sans rouvrir le panneau */}
          <div className="mb-4 flex flex-col gap-3 border-b border-white/8 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <ActiveFilterChips className="min-w-0 flex-1" />
            <div className="flex shrink-0 items-center gap-3 sm:justify-end">
              <p className="text-xs text-muted-foreground tabular-nums">
                {total.toLocaleString()} résultat{total !== 1 ? "s" : ""}
              </p>
              <SortSelect />
            </div>
          </div>

          {/* Talent grid (cards on desktop, list on mobile) */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {profiles.map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}

            {profiles.length === 0 && !isLoading && (
              <div className="col-span-full py-20 text-center">
                <Handshake className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
                {error ? (
                  <>
                    <p className="font-semibold text-foreground">
                      Impossible de charger les contributeurs
                    </p>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                      La connexion à la base a échoué. Vérifiez votre réseau,
                      puis réessayez.
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={refetch}
                      className="mt-4 gap-2 border border-white/15 bg-white/5 hover:bg-white/8"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Réessayer
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-foreground">Aucun contributeur trouvé</p>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                      Les filtres actifs sont affichés au-dessus de la liste :
                      retirez-en un pour élargir la recherche.
                    </p>
                    {/* Pas de chips ici : elles sont déjà juste au-dessus, les
                        répéter à 250 pixels d'écart brouille plus qu'il n'aide. */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetFilters}
                      className="mt-4 gap-2 border border-white/15 bg-white/5 hover:bg-white/8"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retirer tous les filtres
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="gap-1 border border-white/10 bg-white/5 hover:bg-white/8 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              <span className="text-xs text-muted-foreground tabular-nums">
                {page} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="gap-1 border border-white/10 bg-white/5 hover:bg-white/8 disabled:opacity-30"
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[600] flex flex-col lg:hidden">
          <div className="flex-1" onClick={() => setMobileFilterOpen(false)} />
          <div
            className="glass-panel rounded-t-2xl border-t border-white/15 max-h-[85vh] overflow-y-auto"
            style={{ background: "oklch(0.12 0.025 235 / 98%)" }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <p className="font-semibold text-sm">Filtres</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Fermer les filtres"
                className="h-7 w-7 p-0 hover:bg-white/5"
              >
                ×
              </Button>
            </div>
            <div className="px-4 pb-6">
              <FilterPanel />
            </div>
            <div
              className="sticky bottom-0 border-t border-white/10 p-4"
              style={{ background: "oklch(0.12 0.025 235 / 98%)" }}
            >
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setMobileFilterOpen(false)}
              >
                Voir {profiles.length} résultat{profiles.length !== 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

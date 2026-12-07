import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Map as MapIcon,
  Users,
  Handshake,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import type { Profile } from "@/types";

// Inline GitHub icon (lucide-react ne fournit pas `Github`)
const GithubIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
);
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

const DISCIPLINE_PILLS = [
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
  { id: "design", label: "Design" },
  { id: "data", label: "Data / IA" },
  { id: "cybersecurite", label: "Cybersécurité" },
] as const;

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
    <article className="glass-panel group relative rounded-xl border border-white/10 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_8px_24px_rgba(78,222,163,0.08)] active:scale-[0.99]">
      {/* Absolute overlay Link covering the whole card for easy clickability, with no nested interactive children inside it */}
      <Link
        to={`/contributeurs/${profile.username}`}
        className="absolute inset-0 z-0 rounded-xl"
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
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
              </span>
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
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-2 py-0.5 text-[11px] font-medium text-primary">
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
            <span className="text-[11px] text-muted-foreground/60 hidden sm:inline">
              {lastSeen}
            </span>
          )}
          {getSafeUrl(profile.github_url) && (
            <a
              href={sanitizeUrl(profile.github_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground/60 hover:text-primary transition-colors relative z-20"
              aria-label={`Voir le profil GitHub de ${profile.full_name}`}
            >
              <GithubIcon className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
});

export function ContributorsPage() {
  usePageMeta({
    title: "Contributeurs — BisoMapTech",
    description:
      "Tous les talents tech congolais référencés : métier, ville, technologies et disponibilité.",
  });

  const { profiles, isLoading, error, total, page, totalPages, setPage, refetch } =
    useFilteredProfiles({ pageSize: 18 });
  const {
    roleType,
    searchQuery,
    city,
    département,
    techStack,
    experienceLevel,
    openToCollaboration,
    setRoleType,
    setSearchQuery,
    resetFilters,
  } = useFilterStore();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      (city && city !== "all") ||
      (département && département !== "all") ||
      techStack.length > 0 ||
      (roleType && roleType !== "all") ||
      (experienceLevel && experienceLevel !== "all") ||
      openToCollaboration !== null
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:pb-8">
      {/* Page header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Contributeurs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {error
              ? "Chargement des profils temporairement indisponible"
              : `${total.toLocaleString()} talent${total !== 1 ? "s" : ""} tech congolais`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5"
            role="group"
            aria-label="Choisir la vue des talents"
          >
            <Link
              to="/talents"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Carte
            </Link>
            <span
              aria-current="page"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary border border-primary/30"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Annuaire
            </span>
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

      {/* Quick discipline filter pills */}
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrer par domaine">
        {DISCIPLINE_PILLS.map((pill) => {
          const isActive = roleType === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setRoleType(isActive ? "" : pill.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "border-primary/60 bg-primary/15 text-primary shadow-[0_0_8px_rgba(78,222,163,0.2)]"
                  : "border-white/15 bg-white/5 text-muted-foreground hover:border-white/25 hover:text-foreground"
              )}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Sidebar + grid */}
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <FilterPanel hideSearch />
          </div>
        </aside>

        <div>
          {/* Ce qui filtre, et dans quel ordre : visible sans rouvrir le panneau */}
          <div className="mb-4 flex flex-col gap-3 border-b border-white/8 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <ActiveFilterChips className="min-w-0 flex-1" />
            <div className="flex shrink-0 items-center gap-3 sm:justify-end">
              {!error && (
                <p className="text-xs text-muted-foreground">
                  {total.toLocaleString()} résultat{total !== 1 ? "s" : ""}
                </p>
              )}
              <SortSelect />
            </div>
          </div>

          {/* Talent grid — large cards on desktop, list-style on mobile */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-xl" />
                ))
              : profiles.map((profile) => (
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
                      Le service des profils est temporairement indisponible.
                      Réessayez dans quelques instants.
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
              <span className="text-xs text-muted-foreground">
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
        <div
          className="fixed inset-0 z-[1200] flex flex-col bg-black/60 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filtres des contributeurs"
        >
          <div className="flex-1" onClick={() => setMobileFilterOpen(false)} />
          <div
            className="glass-panel rounded-t-2xl border-t border-white/15 max-h-[85vh] overflow-y-auto"
            style={{ background: "oklch(0.12 0.025 235 / 98%)" }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="font-semibold text-sm text-foreground">Filtres</p>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground hover:bg-white/5"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Tout effacer
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Fermer les filtres"
                  onClick={() => setMobileFilterOpen(false)}
                  className="h-7 w-7 p-0 hover:bg-white/5"
                >
                  ×
                </Button>
              </div>
            </div>
            <div className="px-4 py-4">
              <FilterPanel compact hideSearch />
            </div>
            <div
              className="sticky bottom-0 flex gap-2 border-t border-white/10 p-4"
              style={{ background: "oklch(0.12 0.025 235 / 98%)" }}
            >
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  className="border-white/15 bg-white/5 text-foreground hover:bg-white/10"
                  onClick={resetFilters}
                >
                  Tout effacer
                </Button>
              )}
              <Button
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setMobileFilterOpen(false)}
              >
                {error
                  ? "Fermer"
                  : `Voir ${total.toLocaleString()} résultat${total !== 1 ? "s" : ""}`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ListFilter as Filter, X, ChevronRight, Plus, Minus, Locate, MapPin, Loader2, List, Map, Users, Check } from "lucide-react";
import type L from "leaflet";
import type { Profile } from "@/types";
import { CongoMap } from "@/components/map/congo-map";
import { FilterPanel } from "@/components/filters/filter-panel";
import { ActiveFilterChips } from "@/components/filters/active-filter-chips";
import { ProfileCard } from "@/components/profile/profile-card";
import { Button } from "@/components/ui/button";
import { DebouncedInput } from "@/components/ui/debounced-input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFilteredProfiles } from "@/hooks/use-filtered-profiles";
import { useAuthStore } from "@/store/auth-store";
import { countActiveFilters, useFilterStore } from "@/store/filter-store";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/use-page-meta";

export function MapPage() {
  usePageMeta({
    title: "Carte des talents tech — BisoMapTech",
    description:
      "Explorez la carte interactive des développeurs, sysadmins, data et designers de la République du Congo.",
  });

  const { profiles, isLoading, error, refetch } = useFilteredProfiles({ pageSize: 200 });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [focusedProfileId, setFocusedProfileId] = useState<string | undefined>(undefined);
  const [hoveredProfileId, setHoveredProfileId] = useState<string | undefined>(undefined);
  const [searchInArea, setSearchInArea] = useState(false);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);
  const { user } = useAuthStore();
  const {
    searchQuery,
    setSearchQuery,
    city,
    département,
    techStack,
    roleType,
    experienceLevel,
    openToCollaboration,
    resetFilters,
  } = useFilterStore();
  const leafletMapRef = useRef<L.Map | null>(null);

  const activeAdvancedFilterCount = countActiveFilters(
    {
      searchQuery,
      city,
      département,
      techStack,
      roleType,
      experienceLevel,
      openToCollaboration,
    },
    false
  );

  // ⚡ Bolt: Memoize the filtered list of profiles to prevent O(N) recalculations on every render.
  // With up to 200 profiles, recalculating this synchronously blocks the main thread slightly.
  const listProfiles = useMemo(
    () => (user ? profiles.filter((p) => p.id !== user.id) : profiles),
    [user, profiles]
  );

  // Liste effectivement affichée : restreinte à la zone visible quand
  // « Rechercher dans cette zone » est actif (les marqueurs, eux, restent tous
  // sur la carte). Sur une connexion lente, ça évite de parcourir une liste
  // qui n'a plus rien à voir avec ce qu'on regarde.
  const visibleProfiles = useMemo(() => {
    if (!searchInArea || !mapBounds) return listProfiles;
    return listProfiles.filter(
      (p) =>
        typeof p.latitude === "number" &&
        typeof p.longitude === "number" &&
        mapBounds.contains([p.latitude, p.longitude])
    );
  }, [listProfiles, searchInArea, mapBounds]);

  const isAreaFiltered = searchInArea && visibleProfiles.length !== listProfiles.length;

  const handleMapReady = useCallback((map: L.Map) => {
    leafletMapRef.current = map;
  }, []);

  const handleBoundsChange = useCallback((bounds: L.LatLngBounds) => {
    setMapBounds(bounds);
  }, []);

  const handleProfileHover = useCallback((profile: Profile | null) => {
    setHoveredProfileId(profile?.id);
  }, []);

  const handleProfileClick = useCallback((profile: Profile, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setFocusedProfileId(profile.id);
    setMobileView("map");
  }, []);

  const lastProfilesLengthRef = useRef(profiles.length);

  // Auto-focus a single search result
  useEffect(() => {
    if (profiles.length === 1 && lastProfilesLengthRef.current !== 1) {
      setFocusedProfileId(profiles[0].id);
    } else if (profiles.length === 0 || profiles.length > 1) {
      setFocusedProfileId(undefined);
    }
    lastProfilesLengthRef.current = profiles.length;
  }, [profiles]);

  return (
    /* Caler la hauteur sur l'écran pour éviter tout débordement vertical sur la carte */
    <div className="relative flex h-[calc(100dvh-7rem)] max-h-[calc(100dvh-7rem)] overflow-hidden md:h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-3.5rem)]">

      {/* ─────────────────── LEFT SIDEBAR ─────────────────── */}
      <aside
        className={cn(
          "w-full md:w-[380px] md:shrink-0 flex-col border-r border-white/8 overflow-hidden transition-all duration-300",
          mobileView === "list" ? "flex" : "hidden md:flex"
        )}
        style={{ background: "oklch(0.13 0.022 235 / 85%)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }}
      >
        {/* Sidebar header */}
        <div className="flex-shrink-0 border-b border-white/8 px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-primary">Talents</h2>
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary/50" />}
            </div>
            <div
              className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5"
              role="group"
              aria-label="Choisir la vue des talents"
            >
              <span
                aria-current="page"
                className="inline-flex items-center gap-1 rounded-md bg-primary/15 px-2.5 py-1 text-[11px] font-semibold text-primary border border-primary/30"
              >
                <Map className="h-3 w-3" aria-hidden="true" />
                Carte
              </span>
              <Link
                to="/contributeurs"
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Users className="h-3 w-3" aria-hidden="true" />
                Annuaire
              </Link>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Affiner la recherche sur la carte</p>
        </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <DebouncedInput
              placeholder="Rechercher nom, compétence..."
              value={searchQuery}
              onChange={setSearchQuery}
              aria-label="Rechercher un talent par nom ou compétence"
              className="h-9 bg-white/5 border-white/10 pl-8 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
            />
          </div>

          {/* Barre de filtres repliable (Desktop) : garde la liste visible d'entrée */}
          <div className="hidden md:block">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={desktopFiltersOpen}
              onClick={() => setDesktopFiltersOpen((open) => !open)}
              className="w-full justify-between border-white/15 bg-white/5 text-xs text-foreground hover:bg-white/10"
            >
              <span className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-primary" />
                {desktopFiltersOpen ? "Masquer les filtres" : "Filtres (métier, niveau, ville)"}
                {activeAdvancedFilterCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {activeAdvancedFilterCount}
                  </span>
                )}
              </span>
              {desktopFiltersOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>

            {desktopFiltersOpen && (
              <div className="mt-3 max-h-[45vh] overflow-y-auto pr-1 scrollbar-thin">
                <FilterPanel compact hideSearch />
              </div>
            )}
            <ActiveFilterChips className="mt-2.5" />
          </div>

          {/* Mobile Filter Toggle */}
          <div className="md:hidden">
            <Button
              type="button"
              variant="outline"
              className="w-full justify-center gap-2 border-white/15 bg-white/5 text-xs text-foreground"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <Filter className="h-3.5 w-3.5" />
              Filtrer les talents
              {activeAdvancedFilterCount > 0 && ` (${activeAdvancedFilterCount})`}
            </Button>
            <ActiveFilterChips className="mt-2.5" />
          </div>
        </div>

        {/* Talents list */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              {isLoading && visibleProfiles.length === 0 ? (
                "Chargement…"
              ) : error ? (
                <span className="text-amber-400">Service indisponible</span>
              ) : (
                <>
                  {visibleProfiles.length} talent{visibleProfiles.length !== 1 ? "s" : ""}
                  {isAreaFiltered && (
                    <span className="ml-1 font-normal text-muted-foreground">
                      sur {listProfiles.length}
                    </span>
                  )}
                </>
              )}
            </h3>
            <Link to="/contributeurs" className="text-xs font-medium text-primary hover:underline underline-offset-2">
              Ouvrir l&apos;annuaire →
            </Link>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-2 p-4 pb-8">
              {visibleProfiles.slice(0, 20).map((profile: Profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  onClick={handleProfileClick}
                  onHoverChange={handleProfileHover}
                />
              ))}
              {visibleProfiles.length > 20 && (
                <Link to="/contributeurs">
                  <p className="py-2 text-center text-xs text-muted-foreground hover:text-primary transition-colors">
                    +{visibleProfiles.length - 20} autres contributeurs →
                  </p>
                </Link>
              )}
              {visibleProfiles.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    {error
                      ? "Service momentanément indisponible"
                      : searchInArea && listProfiles.length > 0
                      ? "Aucun talent dans cette zone"
                      : "Aucun résultat"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/60">
                    {error
                      ? "Impossible de joindre le serveur de données. Réessayez dans un instant."
                      : searchInArea && listProfiles.length > 0
                      ? "Dézoomez ou élargissez la recherche"
                      : "Modifiez vos filtres"}
                  </p>
                  <div className="mt-3 flex justify-center">
                    {error ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-white/15 bg-white/5 hover:bg-white/8"
                        onClick={() => refetch()}
                      >
                        Réessayer
                      </Button>
                    ) : searchInArea && listProfiles.length > 0 ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-white/15 bg-white/5 hover:bg-white/8"
                        onClick={() => setSearchInArea(false)}
                      >
                        Chercher dans tout le Congo
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-white/15 bg-white/5 hover:bg-white/8"
                        onClick={() => resetFilters()}
                      >
                        Réinitialiser les filtres
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Apply filters CTA */}
        <div className="flex-shrink-0 border-t border-white/8 p-4 md:hidden">
          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_4px_16px_oklch(0.82_0.16_155/25%)] active:scale-95"
            size="default"
            onClick={() => setMobileView("map")}
          >
            Revenir à la carte
          </Button>
        </div>
      </aside>

      {/* ─────────────────── MAP AREA ─────────────────── */}
      <section
        className={cn(
          "relative flex-1 overflow-hidden transition-all duration-300",
          mobileView === "map" ? "flex flex-col" : "hidden md:flex md:flex-col"
        )}
      >
        {/* Floating map header — z-index > Leaflet's 400 */}
        <div className="absolute left-4 top-4 z-[1000] pointer-events-auto">
          <div className="glass-panel rounded-2xl border border-white/15 px-5 py-4 shadow-2xl hover:border-white/20 transition-colors">
            <h1 className="text-xl font-bold text-foreground leading-tight md:text-2xl">
              Carte de la communauté tech
            </h1>
            <div className="mt-1 flex items-center gap-2">
              {isLoading && profiles.length === 0 ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Chargement des profils…
                  </p>
                </>
              ) : error ? (
                <>
                  <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
                  <p className="text-sm font-semibold text-amber-400">
                    Données momentanément indisponibles
                  </p>
                </>
              ) : (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  <p className="text-sm font-semibold text-primary">
                    {profiles.length} contributeur{profiles.length !== 1 ? "s" : ""} au Congo
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Map zoom/locate controls (top-right) */}
        <div className="absolute right-4 top-4 z-[1000] hidden flex-col gap-2 lg:flex">
          <button
            onClick={() => leafletMapRef.current?.zoomIn()}
            className="glass-panel flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground shadow-lg transition-all hover:border-primary/40 hover:text-primary hover:scale-105 active:scale-95"
            aria-label="Zoom avant"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => leafletMapRef.current?.zoomOut()}
            className="glass-panel flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground shadow-lg transition-all hover:border-primary/40 hover:text-primary hover:scale-105 active:scale-95"
            aria-label="Zoom arrière"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            onClick={() => leafletMapRef.current?.setView([-2.8, 15.2], 6)}
            className="glass-panel flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground shadow-lg transition-all hover:border-primary/40 hover:text-primary hover:scale-105 active:scale-95"
            aria-label="Recentrer"
          >
            <Locate className="h-4 w-4" />
          </button>
        </div>

        {/* Join CTA (bottom-left, Desktop only — mobile already has Connexion in bottom bar) */}
        {!user && (
          <div className="absolute bottom-4 left-4 z-[1000] hidden pointer-events-auto md:block">
            <Link to="/login">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 font-semibold shadow-[0_4px_16px_oklch(0.82_0.16_155/30%)]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Rejoindre la communauté
              </Button>
            </Link>
          </div>
        )}

        {/* Mobile filter FAB (aligned cleanly with Voir la liste, zero overlap) */}
        <div className="absolute bottom-4 right-4 z-[1000] md:hidden">
          <Button
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="h-11 w-11 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90 p-0"
            aria-label="Ouvrir les filtres"
          >
            <Filter className="h-5 w-5" />
          </Button>
        </div>

        {/* « Rechercher dans cette zone » (haut-centre mobile, sous la carte titre desktop) */}
        <div className="absolute left-1/2 top-24 z-[1000] -translate-x-1/2 pointer-events-auto md:left-4 md:top-28 md:translate-x-0">
          <button
            type="button"
            role="switch"
            aria-checked={searchInArea}
            onClick={() => setSearchInArea((active) => !active)}
            className={cn(
              "glass-panel flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold shadow-lg transition-all active:scale-95",
              searchInArea
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-white/15 text-foreground hover:border-primary/40 hover:text-primary"
            )}
          >
            <span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded border transition-colors",
                searchInArea
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-white/30"
              )}
            >
              {searchInArea && <Check className="h-3 w-3" />}
            </span>
            Rechercher dans cette zone
          </button>
        </div>

        {/* Map component — full fill */}
        <div className="h-full w-full">
          <CongoMap
            profiles={profiles}
            onMapReady={handleMapReady}
            focusedProfileId={focusedProfileId}
            highlightedProfileId={hoveredProfileId}
            onBoundsChange={handleBoundsChange}
          />
        </div>

        {/* Mobile Map/List Toggle FAB */}
        <div className="absolute bottom-4 left-4 z-[1000] md:hidden">
          <Button
            onClick={() => setMobileView(mobileView === "map" ? "list" : "map")}
            className="glass-panel flex h-11 items-center gap-2 rounded-full border border-white/20 bg-black/80 px-5 text-xs font-bold text-foreground shadow-2xl backdrop-blur-xl hover:border-primary/40 hover:text-primary active:scale-95 transition-all"
          >
            {mobileView === "map" ? (
              <>
                <List className="h-4 w-4 text-primary" />
                Voir la liste
              </>
            ) : (
              <>
                <Map className="h-4 w-4 text-primary" />
                Voir la carte
              </>
            )}
          </Button>
        </div>
      </section>

      {/* ─────────────────── MOBILE FILTER SHEET (z-[1200] > map overlays z-[1000]) ─────────────────── */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtres des talents"
          className="fixed inset-0 z-[1200] flex flex-col md:hidden"
        >
          {/* Backdrop */}
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)} />
          {/* Bottom sheet */}
          <div
            className="rounded-t-2xl border-t border-white/15 max-h-[88vh] flex flex-col shadow-2xl"
            style={{ background: "oklch(0.12 0.025 235 / 99%)" }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <p className="font-semibold text-sm text-foreground">Filtres</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-8 w-8 p-0 hover:bg-white/10"
                aria-label="Fermer les filtres"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {/* Filter content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FilterPanel compact />
              <ActiveFilterChips className="mt-4" />
            </div>
            {/* Sticky bottom CTA */}
            <div
              className="shrink-0 border-t border-white/10 p-4"
              style={{ background: "oklch(0.12 0.025 235 / 99%)" }}
            >
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 font-bold"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Voir {profiles.length} résultat{profiles.length !== 1 ? "s" : ""}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

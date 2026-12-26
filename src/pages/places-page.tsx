import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import type L from "leaflet";
import { MapPin, Plus, Loader2, Locate, List, Map, AlertCircle, X } from "lucide-react";
import { PlacesMap } from "@/components/map/places-map";
import { Button } from "@/components/ui/button";
import { DebouncedInput } from "@/components/ui/debounced-input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/store/auth-store";
import { fetchPaginatedPlaces } from "@/lib/place-service";
import { PLACE_CATEGORIES } from "@/lib/constants";
import { CONGO_CITIES } from "@/lib/cities";
import type { Place } from "@/types";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/use-page-meta";

const CATEGORY_BADGE_COLORS: Record<string, string> = {
  "Espace Tech": "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  "Coworking": "bg-violet-500/15 text-violet-400 border-violet-500/25",
  "Incubateur / Accélérateur": "bg-purple-500/15 text-purple-400 border-purple-500/25",
  "Formation / Bootcamp": "bg-cyan-500/15 text-cyan-400 border-cyan-500/25",
  "Fab Lab": "bg-sky-500/15 text-sky-400 border-sky-500/25",
  "Café": "bg-amber-500/15 text-amber-400 border-amber-500/25",
  "Restaurant": "bg-orange-500/15 text-orange-400 border-orange-500/25",
  "Marché": "bg-lime-500/15 text-lime-400 border-lime-500/25",
  "Pharmacie": "bg-green-500/15 text-green-400 border-green-500/25",
  "Hôpital": "bg-red-500/15 text-red-400 border-red-500/25",
  "École / Université": "bg-blue-500/15 text-blue-400 border-blue-500/25",
  "Opérateur Télécoms": "bg-pink-500/15 text-pink-400 border-pink-500/25",
  "Cybercafé / Point Internet": "bg-teal-500/15 text-teal-400 border-teal-500/25",
  "ONG Tech": "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  "Autre": "bg-white/10 text-muted-foreground border-white/15",
};

function getCategoryBadge(category: string): string {
  return CATEGORY_BADGE_COLORS[category] ?? "bg-white/10 text-muted-foreground border-white/15";
}

function PlaceCardSkeleton() {
  return (
    <div className="glass-panel rounded-xl border border-white/8 px-4 py-3 animate-pulse">
      <div className="h-3.5 w-2/3 rounded bg-white/10 mb-2" />
      <div className="h-3 w-1/3 rounded bg-white/8" />
    </div>
  );
}

const MemoizedPlaceListItem = React.memo(({
  place,
  onClick
}: {
  place: Place;
  onClick: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => onClick(place.id)}
    className="glass-panel w-full rounded-xl border border-white/8 px-4 py-3 hover:bg-white/8 transition-colors text-left"
    aria-label={`Voir les détails de ${place.name}`}
  >
    <p className="text-sm font-semibold text-foreground">{place.name}</p>
    <div className="mt-1.5 flex items-center gap-2 flex-wrap">
      <Badge
        variant="outline"
        className={cn("text-xs py-0 px-2 font-medium border", getCategoryBadge(place.category))}
      >
        {place.category}
      </Badge>
      {place.city && (
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {place.city}
        </span>
      )}
    </div>
  </button>
));

export function PlacesPage() {
  usePageMeta({
    title: "Lieux tech | BisoMapTech",
    description:
      "Espaces de coworking, écoles, communautés et entreprises tech en République du Congo.",
  });

  const { user } = useAuthStore();
  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState<string>("all");
  const [citySearch, setCitySearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [focusedPlaceId, setFocusedPlaceId] = useState<string | undefined>(undefined);
  const [retryTick, setRetryTick] = useState(0);
  const leafletMapRef = useRef<L.Map | null>(null);

  const hasActiveFilters = search !== "" || city !== "all" || category !== "all";

  const selectedCityInfo = useMemo(
    () => (city === "all" ? null : CONGO_CITIES.find((c) => c.name === city) ?? null),
    [city]
  );

  const handleMapReady = useCallback((map: L.Map) => {
    leafletMapRef.current = map;
  }, []);

  function resetFilters() {
    setSearch("");
    setCity("all");
    setCitySearch("");
    setCategory("all");
  }

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    const list = q
      ? CONGO_CITIES.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.département.toLowerCase().includes(q)
        )
      : CONGO_CITIES;
    return ["all", ...list.map((c) => c.name)];
  }, [citySearch]);
  const categories = useMemo(() => ["all", ...PLACE_CATEGORIES], []);

  // Zoom automatique sur la ville sélectionnée pour voir immédiatement ses lieux
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    if (selectedCityInfo) {
      map.flyTo([selectedCityInfo.latitude, selectedCityInfo.longitude], 12, {
        animate: true,
        duration: 1.1,
      });
    } else if (city === "all") {
      map.flyTo([-2.8, 15.2], 6, {
        animate: true,
        duration: 0.9,
      });
    }
  }, [selectedCityInfo, city]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setFetchError(null);

    // ⚡ Bolt: Remove redundant 250ms setTimeout wrapper around fetchPaginatedPlaces.
    // The `search` state is controlled by DebouncedInput which already handles debouncing.
    // Executing the fetch immediately removes artificial delay for fast inputs (dropdowns)
    // and eliminates the double-debounce latency for text search.
    async function fetchPlaces() {
      try {
        const { places } = await fetchPaginatedPlaces({
          page: 1,
          pageSize: 200,
          search,
          city,
          category,
        });
        if (!cancelled) setPlaces(places);
      } catch {
        if (!cancelled) setFetchError("Impossible de joindre le serveur de données des lieux. Réessayez dans un instant.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchPlaces();

    return () => {
      cancelled = true;
    };
  }, [search, city, category, retryTick]);

  const lastPlacesLengthRef = useRef(places.length);

  useEffect(() => {
    if (places.length === 1 && lastPlacesLengthRef.current !== 1) {
      setFocusedPlaceId(places[0].id);
    } else if (places.length === 0 || places.length > 1) {
      setFocusedPlaceId(undefined);
    }
    lastPlacesLengthRef.current = places.length;
  }, [places]);

  const LIST_LIMIT = 50;
  // ⚡ Bolt: Memoize the sliced array to prevent returning a new reference on every render,
  // avoiding unnecessary re-renders of child components when unrelated state changes.
  const displayedPlaces = useMemo(() => places.slice(0, LIST_LIMIT), [places]);

  const handlePlaceClick = useCallback((id: string) => {
    setFocusedPlaceId(id);
    setMobileView("map");
  }, []);

  return (
    <div className="relative flex h-[calc(100dvh-7rem)] max-h-[calc(100dvh-7rem)] overflow-hidden md:h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-3.5rem)]">
      {/* ─────────────────── LEFT SIDEBAR ─────────────────── */}
      <aside
        className={cn(
          "w-full md:w-[380px] md:shrink-0 flex-col border-r border-white/8 overflow-hidden transition-all duration-300",
          mobileView === "list" ? "flex" : "hidden md:flex"
        )}
        style={{ background: "oklch(0.13 0.022 235 / 85%)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }}
      >
        <div className="flex-shrink-0 border-b border-white/8 px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-primary">Lieux</h2>
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary/70" />}
            </div>
            {user ? (
              <Button asChild size="sm" variant="ghost" className="h-8 gap-1.5 border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-tertiary">
                <Link to="/lieux/nouveau">
                  <Plus className="h-3 w-3" />
                  Proposer
                </Link>
              </Button>
            ) : (
              <Button asChild size="sm" variant="ghost" className="h-8 gap-1.5 border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-muted-foreground">
                <Link to="/login">
                  <LogIn className="h-3 w-3" />
                  Se connecter
                </Link>
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Espaces tech, coworkings, incubateurs et écoles
          </p>
        </div>

        <div className="flex-shrink-0 border-b border-white/8 px-4 py-4 space-y-2.5">
          <DebouncedInput
            placeholder="Rechercher (nom, ville, adresse...)"
            value={search}
            onChange={setSearch}
            aria-label="Rechercher des lieux par nom, ville ou adresse"
            className="bg-white/5 border-white/10"
          />

          <input
            type="search"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            placeholder="Filtrer une ville (ex. Dolisie, Pointe-Noire…)"
            aria-label="Filtrer la liste des villes"
            className="h-8 w-full rounded-md border border-white/10 bg-white/5 px-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
          />

          {/* Empilés proprement sur mobile (zéro texte coupé), 2 colonnes sur ordinateur */}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="w-full bg-white/5 border-white/10 text-xs">
                <SelectValue placeholder="Toutes les villes" />
              </SelectTrigger>
              <SelectContent>
                {filteredCities.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c === "all" ? "Toutes les villes" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full bg-white/5 border-white/10 text-xs">
                <SelectValue placeholder="Toutes catégories" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c === "all" ? "Toutes catégories" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCityInfo && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-foreground truncate">
                  {selectedCityInfo.name}
                  <span className="ml-1.5 font-normal text-muted-foreground">
                    ({selectedCityInfo.département})
                  </span>
                </p>
                <p className="text-[11px] text-primary">
                  {isLoading
                    ? "Recherche des lieux…"
                    : `${places.length} lieu${places.length !== 1 ? "x" : ""} dans cette ville`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCity("all");
                  setCitySearch("");
                }}
                aria-label="Effacer la ville sélectionnée"
                className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] text-muted-foreground hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-3 w-3" />
                Effacer
              </button>
            </div>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-white/8 px-6 py-3">
            <h3 className="text-sm font-semibold text-foreground tabular-nums">
              {isLoading ? "Chargement…" : `${places.length} lieu${places.length !== 1 ? "x" : ""}`}
            </h3>
            {places.length > LIST_LIMIT && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {LIST_LIMIT} affichés
              </span>
            )}
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-2 p-4">
              {isLoading && places.length === 0 && (
                <>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <PlaceCardSkeleton key={i} />
                  ))}
                </>
              )}

              {!isLoading && fetchError && (
                <div className="py-8 text-center space-y-3">
                  <AlertCircle className="mx-auto h-6 w-6 text-destructive/70" />
                  <p className="text-sm text-muted-foreground">{fetchError}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      resetFilters();
                      setRetryTick((v) => v + 1);
                    }}
                    className="border border-white/15 bg-white/5 hover:bg-white/10"
                  >
                    Réessayer
                  </Button>
                </div>
              )}

              {!isLoading && !fetchError && displayedPlaces.map((p) => (
                <MemoizedPlaceListItem
                  key={p.id}
                  place={p}
                  onClick={handlePlaceClick}
                />
              ))}

              {places.length > LIST_LIMIT && !isLoading && (
                <p className="py-2 text-center text-xs text-muted-foreground tabular-nums">
                  + {places.length - LIST_LIMIT} autres résultats, affinez la recherche
                </p>
              )}

              {!isLoading && !fetchError && places.length === 0 && (
                <div className="py-8 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Aucun résultat</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {hasActiveFilters ? "Modifiez ou réinitialisez les filtres" : "Aucun lieu enregistré pour l'instant"}
                    </p>
                  </div>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="text-xs font-medium text-tertiary hover:underline"
                    >
                      Réinitialiser
                    </button>
                  )}
                  {user && (
                    <Button asChild size="sm" variant="ghost" className="gap-1.5 border border-white/10 bg-white/5 text-xs text-tertiary">
                      <Link to="/lieux/nouveau">
                        <Plus className="h-3 w-3" />
                        Proposer ce lieu
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Bouton permanent de retour carte en vue liste mobile */}
          <div className="flex-shrink-0 border-t border-white/8 px-4 py-2.5 md:hidden">
            <Button
              className="w-full gap-2 bg-primary font-bold text-primary-foreground hover:bg-primary/90"
              onClick={() => setMobileView("map")}
            >
              <Map className="h-4 w-4" />
              Voir la carte
            </Button>
          </div>
        </div>
      </aside>

      <section
        className={cn(
          "relative flex-1 overflow-hidden transition-all duration-300",
          mobileView === "map" ? "flex flex-col" : "hidden md:flex md:flex-col"
        )}
      >
        <div className="absolute left-4 top-4 z-[1000] pointer-events-auto">
          <div className="glass-panel rounded-xl border border-white/15 px-5 py-4 hover:border-white/20 transition-colors">
            <h1 className="text-xl font-bold text-foreground leading-tight md:text-2xl">
              Carte des lieux
            </h1>
            <p className="mt-1 text-sm font-semibold text-tertiary tabular-nums">
              {places.length} lieu{places.length !== 1 ? "x" : ""} sur la carte
            </p>
          </div>
        </div>

        <div className="absolute right-4 top-4 z-[1000] hidden flex-col gap-2 md:flex">
          <button
            onClick={() => leafletMapRef.current?.setView([-2.8, 15.2], 6)}
            className="glass-panel flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground transition-all hover:border-tertiary/60 hover:text-tertiary hover:scale-105 active:scale-95"
            aria-label="Recentrer la carte"
          >
            <Locate className="h-4 w-4" />
          </button>
        </div>

        <div className="absolute bottom-20 left-4 z-[1000] pointer-events-auto md:hidden">
          {user ? (
            <Button asChild size="sm" className="gap-2 bg-tertiary text-background hover:bg-tertiary/90 font-semibold">
              <Link to="/lieux/nouveau">
                <Plus className="h-3.5 w-3.5" />
                Proposer
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
              <Link to="/login">
                <LogIn className="h-3.5 w-3.5" />
                Se connecter
              </Link>
            </Button>
          )}
        </div>

        <div className="h-full w-full">
          <PlacesMap
            places={places}
            onMapReady={handleMapReady}
            focusedPlaceId={focusedPlaceId}
          />
        </div>

        {/* Mobile Map/List Toggle FAB */}
        <div className="absolute bottom-6 left-1/2 z-[1000] -translate-x-1/2 md:hidden">
          <Button
            onClick={() => setMobileView(mobileView === "map" ? "list" : "map")}
            className="glass-panel flex h-11 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-5 text-xs font-bold text-foreground backdrop-blur-xl hover:border-tertiary/40 hover:text-tertiary active:scale-95 transition-all"
          >
            {mobileView === "map" ? (
              <>
                <List className="h-4 w-4 text-tertiary" />
                Voir la liste
              </>
            ) : (
              <>
                <Map className="h-4 w-4 text-tertiary" />
                Voir la carte
              </>
            )}
          </Button>
        </div>
      </section>
    </div>
  );
}

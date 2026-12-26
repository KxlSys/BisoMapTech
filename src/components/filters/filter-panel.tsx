import { useState, type ChangeEvent } from "react";
import { Search, RotateCcw, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";

import { DebouncedInput } from "@/components/ui/debounced-input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { countActiveFilters, useFilterStore } from "@/store/filter-store";
import { useLocations } from "@/hooks/use-locations";

import {
  ROLE_FAMILIES,
  ROLE_FAMILY_LABELS,
  ROLE_TYPE_LABELS,
  EXPERIENCE_LABELS,
} from "@/lib/constants";

import { cn } from "@/lib/utils";

export function FilterPanel({
  compact = false,
  hideSearch = false,
}: {
  compact?: boolean;
  hideSearch?: boolean;
}) {
  const {
    searchQuery,
    city,
    département,
    techStack,
    roleType,
    experienceLevel,
    openToCollaboration,

    setSearchQuery,
    setCity,
    setDépartement,
    setRoleType,
    setExperienceLevel,

    resetFilters,
  } = useFilterStore();

  const { cities, departments } = useLocations();

  const isSpecificRoleSelected = Boolean(
    roleType && roleType !== "all" && !roleType.startsWith("family:")
  );

  const [isRoleOpen, setIsRoleOpen] = useState(true);
  const [showAllRoles, setShowAllRoles] = useState(isSpecificRoleSelected);
  const [isLevelOpen, setIsLevelOpen] = useState(!!experienceLevel);
  const [isLocationOpen, setIsLocationOpen] = useState(
    (!!city && city !== "all") || (!!département && département !== "all")
  );
  const [cityFilter, setCityFilter] = useState("");

  const activeCount = countActiveFilters(
    {
      searchQuery,
      city,
      département,
      techStack,
      roleType,
      experienceLevel,
      openToCollaboration,
    },
    true
  );
  const hasActiveFilters = activeCount > 0;

  const activeRoleLabel = roleType
    ? ROLE_FAMILY_LABELS[roleType] || ROLE_TYPE_LABELS[roleType] || roleType
    : null;

  const filteredCities = cityFilter.trim()
    ? cities.filter((c) =>
        c.name.toLowerCase().includes(cityFilter.trim().toLowerCase())
      )
    : cities;

  const handleCityFilterChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCityFilter(e.target.value);
  };

  const handleLocationToggle = () => {
    setIsLocationOpen((open) => {
      if (open) setCityFilter("");
      return !open;
    });
  };

  const handleReset = () => {
    resetFilters();
    setCityFilter("");
    setShowAllRoles(false);
    setIsLevelOpen(false);
    setIsLocationOpen(false);
  };

  return (
    <div
      className={cn(
        "space-y-3.5",
        !compact && "glass-panel rounded-xl border border-white/10 p-4"
      )}
    >
      {!compact && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground/80">
              Filtres
            </span>
            {activeCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                {activeCount}
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              aria-label="Réinitialiser les filtres"
              className="h-6 gap-1 px-2 text-[10px] text-muted-foreground hover:text-foreground hover:bg-white/5"
            >
              <RotateCcw className="h-3 w-3" />
              Tout effacer
            </Button>
          )}
        </div>
      )}

      {compact && hasActiveFilters && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            aria-label="Réinitialiser les filtres"
            className="h-6 gap-1 px-2 text-[10px] text-muted-foreground hover:text-foreground hover:bg-white/5"
          >
            <RotateCcw className="h-3 w-3" />
            Tout effacer ({activeCount})
          </Button>
        </div>
      )}

      {!hideSearch && (
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <DebouncedInput
            placeholder="Rechercher nom, compétence..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="bg-white/5 border-white/10 pl-8 h-9 text-sm placeholder:text-muted-foreground focus-visible:ring-primary/30"
          />
        </div>
      )}

      {/* Métier : 5 grandes familles lisibles + option « Plus précis » */}
      <div className="border border-white/8 rounded-xl bg-white/5 overflow-hidden transition-all duration-200">
        <button
          type="button"
          onClick={() => setIsRoleOpen(!isRoleOpen)}
          aria-expanded={isRoleOpen}
          aria-controls="role-filter-content"
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 transition-colors text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Métier
            </span>
            {activeRoleLabel && (
              <span className="rounded bg-primary/20 border border-primary/30 text-primary px-1.5 py-0.5 text-[10px] font-semibold truncate max-w-[140px]">
                {activeRoleLabel}
              </span>
            )}
          </div>
          {isRoleOpen ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
          )}
        </button>

        {isRoleOpen && (
          <div id="role-filter-content" className="px-2.5 pb-3 pt-1.5 border-t border-white/5 bg-white/[0.02] space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FAMILIES.map((family) => {
                const isActive = roleType === family.id;
                return (
                  <button
                    key={family.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setRoleType(isActive ? "" : family.id)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all text-left",
                      isActive
                        ? "border-primary/60 bg-primary/15 text-primary"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:border-white/20 hover:bg-white/10 hover:text-foreground"
                    )}
                  >
                    <span className="text-[11px] font-bold">
                      {ROLE_ICONS[value]}
                    </span>
                    <span className="text-[11px] leading-tight truncate w-full px-0.5">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllRoles((open) => !open)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary/90 hover:text-primary hover:underline underline-offset-2"
            >
              {showAllRoles ? "Masquer les métiers précis" : "Plus précis (16 métiers)"}
              {showAllRoles ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>

            {showAllRoles && (
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {Object.entries(ROLE_TYPE_LABELS).map(([value, label]) => {
                  const isActive = roleType === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setRoleType(isActive ? "" : value)}
                      className={cn(
                        "rounded-lg border px-2 py-1.5 text-left text-[11px] leading-snug transition-all",
                        isActive
                          ? "border-primary/60 bg-primary/15 text-primary font-medium"
                          : "border-white/8 bg-white/5 text-muted-foreground hover:border-white/15 hover:bg-white/8 hover:text-foreground"
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Niveau d'expérience */}
      <div className="border border-white/8 rounded-xl bg-white/5 overflow-hidden transition-all duration-200">
        <button
          type="button"
          onClick={() => setIsLevelOpen(!isLevelOpen)}
          aria-expanded={isLevelOpen}
          aria-controls="level-filter-content"
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Niveau d&apos;expérience
            </span>
            {experienceLevel && (
              <span className="rounded bg-primary/20 border border-primary/30 text-primary px-1.5 py-0.5 text-[10px] font-semibold">
                {EXPERIENCE_LABELS[experienceLevel] || experienceLevel}
              </span>
            )}
          </div>
          {isLevelOpen ? (
            <ChevronUp className="h-3.5 w-3.5 text-muted-foreground/60" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground/60" />
          )}
        </button>

        {isLevelOpen && (
          <div id="level-filter-content" className="px-2.5 pb-2.5 pt-1.5 border-t border-white/5 bg-white/[0.02]">
            <div className="flex gap-1.5">
              {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => {
                const isActive = experienceLevel === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setExperienceLevel(isActive ? "" : value)}
                    className={cn(
                      "flex-1 rounded-lg border py-1.5 text-xs font-medium transition-all text-center",
                      isActive
                        ? "border-primary/60 bg-primary/15 text-primary"
                        : "border-white/8 bg-white/5 text-muted-foreground hover:border-white/15 hover:bg-white/8 hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Localisation : 2 sélecteurs simples sans double défilement */}
      <div className="border border-white/8 rounded-xl bg-white/5 overflow-hidden transition-all duration-200">
        <button
          type="button"
          onClick={handleLocationToggle}
          aria-expanded={isLocationOpen}
          aria-controls="location-filter-content"
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Localisation
            </span>
            {((city && city !== "all") || (département && département !== "all")) && (
              <span className="rounded bg-primary/20 border border-primary/30 text-primary px-1.5 py-0.5 text-[10px] font-semibold truncate max-w-[110px]">
                {city && city !== "all" ? city : département}
              </span>
            )}
          </div>
          {isLocationOpen ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
          )}
        </button>

        {isLocationOpen && (
          <div id="location-filter-content" className="px-2.5 pb-3 pt-2 border-t border-white/5 bg-white/[0.02] space-y-2.5">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Département
              </p>
              <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto pr-1 scrollbar-thin">
                <button
                  onClick={() => setDépartement("all")}
                  aria-pressed={!département || département === "all"}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[11px] transition-all",
                    !département || département === "all"
                      ? "border-primary/60 bg-primary/15 text-primary"
                      : "border-white/5 bg-white/5 text-muted-foreground hover:border-white/15 hover:text-foreground"
                  )}
                >
                  Tous
                </button>
                {departments.map((dep) => {
                  const isActive = département === dep;
                  return (
                    <button
                      key={dep}
                      aria-pressed={isActive}
                      onClick={() => setDépartement(isActive ? "all" : dep)}
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[11px] transition-all",
                        isActive
                          ? "border-primary/60 bg-primary/15 text-primary"
                          : "border-white/5 bg-white/5 text-muted-foreground hover:border-white/15 hover:text-foreground"
                      )}
                    >
                      {dep}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Ville
              </p>
              <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto pr-1 scrollbar-thin">
                <button
                  onClick={() => setCity("all")}
                  aria-pressed={!city || city === "all"}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[11px] transition-all",
                    !city || city === "all"
                      ? "border-primary/60 bg-primary/15 text-primary"
                      : "border-white/5 bg-white/5 text-muted-foreground hover:border-white/15 hover:text-foreground"
                  )}
                >
                  Toutes
                </button>
                {cities.map((c) => {
                  const isActive = city === c.name;
                  return (
                    <button
                      key={c.name}
                      aria-pressed={isActive}
                      onClick={() => setCity(isActive ? "all" : c.name)}
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[11px] transition-all",
                        isActive
                          ? "border-primary/60 bg-primary/15 text-primary"
                          : "border-white/5 bg-white/5 text-muted-foreground hover:border-white/15 hover:text-foreground"
                      )}
                    >
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

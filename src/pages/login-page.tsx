import { useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { GitBranch, Map, MapPin, Users, Code, Handshake, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSafeReturnPath } from "@/lib/url-utils";
import { useAuthStore } from "@/store/auth-store";
import { usePlatformStats } from "@/hooks/use-platform-stats";

function getRedirectNotice(reason: string | null, safeNext: string | null): string | null {
  if (reason === "profil" || safeNext === "/profil/edit") {
    return "Connectez-vous d'abord pour créer ou modifier votre profil.";
  }
  if (safeNext) {
    return "Connectez-vous d'abord pour accéder à cette page.";
  }
  return null;
}

export function LoginPage() {
  const { signInWithGitHub, user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const platformStats = usePlatformStats();

  const safeNext = getSafeReturnPath(searchParams.get("next"));
  const redirectNotice = getRedirectNotice(searchParams.get("reason"), safeNext);

  useEffect(() => {
    if (user) navigate(safeNext || "/", { replace: true });
  }, [user, navigate, safeNext]);

  function handleSignIn() {
    if (safeNext) {
      sessionStorage.setItem("auth.returnTo", safeNext);
    }
    signInWithGitHub();
  }

  if (user) return null;

  const hasLiveStats = Boolean(platformStats && platformStats.totalUsers > 0);

  return (
    <div className="flex flex-1">
      {/* ── Branding panel (desktop only) ── */}
      <div className="relative hidden lg:flex lg:w-5/12 flex-col justify-between overflow-hidden border-r border-white/8 p-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-0 h-80 w-80 -translate-y-1/3 translate-x-1/3 rounded-full bg-primary/10 blur-[80px]" />
          <div className="absolute bottom-0 left-0 h-64 w-64 translate-y-1/3 -translate-x-1/3 rounded-full bg-primary/5 blur-[80px]" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "radial-gradient(oklch(0.82 0.16 155) 1px, transparent 1px)", backgroundSize: "28px 28px" }}
          />
        </div>

        <div className="relative z-10">
          <Link to="/" className="mb-16 flex items-center gap-2 text-primary">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/20">
              <Map className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">BisoMapTech</span>
          </Link>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            La carte des talents<br />
            <span className="text-primary">tech congolais.</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Rejoignez l'annuaire de référence des informaticiens de la République du Congo. Collaborez, construisez et grandissez ensemble.
          </p>

          {hasLiveStats && platformStats && (
            <div className="mt-10 grid grid-cols-2 gap-3">
              {[
                { icon: Users, value: platformStats.totalUsers.toLocaleString(), label: "Talents" },
                { icon: Code, value: `${platformStats.techCount}+`, label: "Technologies" },
                { icon: MapPin, value: `${platformStats.totalCities}+`, label: "Villes" },
                { icon: Handshake, value: `${platformStats.collaborationRate}%`, label: "En collab." },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="rounded-xl border border-white/8 bg-white/3 p-3">
                  <Icon className="mb-1.5 h-4 w-4 text-primary" aria-hidden="true" />
                  <p className="text-lg font-bold text-foreground">{value}</p>
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex -space-x-3">
            {["JM", "GM", "PN"].map((initials, i) => (
              <div
                key={i}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-primary/20 text-xs font-bold text-primary"
              >
                {initials}
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Rejoignez {hasLiveStats && platformStats ? `${platformStats.totalUsers.toLocaleString()}+` : "la communauté des"} talents congolais
          </p>
        </div>
      </div>

      {/* ── Form panel ── */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="pointer-events-none fixed left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[100px]" />

        <div className="relative z-10 w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="mb-8 flex items-center gap-2 text-primary lg:hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/20">
              <Map className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">BisoMapTech</span>
          </Link>

          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Rejoindre <span className="text-primary">l'écosystème</span>
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Connectez-vous pour apparaître sur la carte.
            </p>
          </div>

          {redirectNotice && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs leading-relaxed text-foreground"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{redirectNotice}</span>
            </div>
          )}

          <div className="glass-panel space-y-4 rounded-2xl border border-white/10 p-6">
            {/* GitHub CTA */}
            <Button
              onClick={handleSignIn}
              size="lg"
              className="w-full gap-2.5 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_4px_20px_oklch(0.82_0.16_155/30%)]"
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              Continuer avec GitHub
            </Button>
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Connexion en un clic avec votre compte GitHub — importe automatiquement vos projets publics.
            </p>

            <p className="border-t border-white/10 pt-3 text-center text-xs text-muted-foreground/80">
              Un compte GitHub est actuellement requis pour créer votre profil.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, LogOut, MapPin, Star, Trash2, UserRound } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { GlassCard } from "@/components/GlassCard";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";
import { useWeatherStore } from "@/store/useWeatherStore";
import { CROPS } from "@/algorithms/recommendationEngine";
import type { CropKey } from "@/algorithms/recommendationEngine";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Farm Profile — AgriWeather Alert" },
      {
        name: "description",
        content:
          "Manage your saved farm locations, default crop and alert preferences in AgriWeather Alert.",
      },
      { property: "og:title", content: "Your Farm Profile — AgriWeather Alert" },
      {
        property: "og:description",
        content: "Manage saved farm locations, default crop and alert preferences.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useWeatherStore((s) => s.location);
  const setLocation = useWeatherStore((s) => s.setLocation);
  const crop = useWeatherStore((s) => s.crop);
  const setCrop = useWeatherStore((s) => s.setCrop);
  const [alerts, setAlerts] = useState(true);

  const { data: saved = [] } = useQuery({
    queryKey: ["saved-locations", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_locations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("alerts_enabled, crop_type")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setAlerts(data.alerts_enabled);
          setCrop(data.crop_type as CropKey);
        }
      });
  }, [user, setCrop]);

  async function saveCurrentLocation() {
    if (!user) return;
    const { error } = await supabase.from("saved_locations").insert({
      user_id: user.id,
      city: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      crop_type: crop,
    });
    if (error) toast.error(error.message);
    else {
      toast.success(`${location.name} saved`);
      queryClient.invalidateQueries({ queryKey: ["saved-locations", user.id] });
    }
  }

  async function removeLocation(id: string) {
    const { error } = await supabase.from("saved_locations").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Location removed");
      queryClient.invalidateQueries({ queryKey: ["saved-locations", user?.id] });
    }
  }

  async function persistPreferences(next: { crop?: CropKey; alerts_enabled?: boolean }) {
    if (!user) return;
    await supabase
      .from("profiles")
      .update({
        ...(next.crop ? { crop_type: next.crop } : {}),
        ...(next.alerts_enabled !== undefined ? { alerts_enabled: next.alerts_enabled } : {}),
      })
      .eq("id", user.id);
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="wx-sunny">
          <div className="wx-surface rounded-[2rem] px-6 py-7">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/30">
                <UserRound className="h-7 w-7" aria-hidden />
              </span>
              <div className="min-w-0">
                <h1 className="truncate font-display text-2xl font-bold">
                  {user?.user_metadata?.full_name ?? user?.email ?? "Guest farmer"}
                </h1>
                <p className="truncate text-sm opacity-85">
                  {user ? user.email : "Sign in to sync locations and alert history"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {!user && !loading && (
          <GlassCard interactive={false} className="p-6 text-center">
            <h2 className="font-display text-lg font-bold">Save your farm</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm opacity-80">
              Create a free account to store multiple field locations, your default crop and a full
              history of weather alerts.
            </p>
            <Link
              to="/auth"
              search={{ redirect: "/profile" }}
              className="mt-5 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
            >
              Sign in or create account
            </Link>
          </GlassCard>
        )}

        <GlassCard interactive={false} className="p-6">
          <h2 className="font-display text-lg font-bold">Default crop</h2>
          <p className="text-sm opacity-75">Recommendations are tailored to this crop.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {CROPS.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={c.key === crop}
                onClick={() => {
                  setCrop(c.key);
                  void persistPreferences({ crop: c.key });
                }}
                className={
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors " +
                  (c.key === crop
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/25 hover:bg-white/40")
                }
              >
                <span aria-hidden className="mr-1">
                  {c.emoji}
                </span>
                {c.label}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard interactive={false} className="p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <Bell className="h-5 w-5" aria-hidden /> Risk alerts
              </h2>
              <p className="text-sm opacity-75">Highlight High and Critical days on the dashboard.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={alerts}
              aria-label="Toggle risk alerts"
              onClick={() => {
                setAlerts(!alerts);
                void persistPreferences({ alerts_enabled: !alerts });
              }}
              className={
                "relative h-7 w-12 shrink-0 rounded-full transition-colors " +
                (alerts ? "bg-primary" : "bg-white/35")
              }
            >
              <span
                className={
                  "absolute top-1 h-5 w-5 rounded-full bg-white transition-all " +
                  (alerts ? "left-6" : "left-1")
                }
              />
            </button>
          </div>
        </GlassCard>

        <GlassCard interactive={false} className="p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 className="truncate font-display text-lg font-bold">Saved locations</h2>
            {user && (
              <button
                type="button"
                onClick={saveCurrentLocation}
                className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
              >
                Save {location.name}
              </button>
            )}
          </div>

          {saved.length === 0 ? (
            <p className="mt-4 text-sm opacity-75">
              {user ? "No saved locations yet." : "Sign in to save your fields."}
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {saved.map((l) => (
                <li
                  key={l.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-white/20 px-4 py-3"
                >
                  <button
                    type="button"
                    className="min-w-0 text-left"
                    onClick={() => {
                      setLocation({
                        name: l.city,
                        country: l.country ?? "",
                        latitude: l.latitude,
                        longitude: l.longitude,
                      });
                      toast.success(`Switched to ${l.city}`);
                    }}
                  >
                    <span className="flex items-center gap-2 truncate text-sm font-semibold">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                      {l.city}
                      {l.is_primary && <Star className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                    </span>
                    <span className="truncate text-xs opacity-70">
                      {l.country} · {l.crop_type ?? "general"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLocation(l.id)}
                    aria-label={`Remove ${l.city}`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/30 text-destructive transition-colors hover:bg-white/50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        {user && (
          <button
            type="button"
            onClick={signOut}
            className="mx-auto flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Sign out
          </button>
        )}
      </div>
    </AppShell>
  );
}

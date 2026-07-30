import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { Loader2, Sprout } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" && s.redirect.startsWith("/") ? s.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — AgriWeather Alert" },
      {
        name: "description",
        content:
          "Sign in to AgriWeather Alert to save farm locations, crop preferences and your weather alert history.",
      },
      { property: "og:title", content: "Sign in — AgriWeather Alert" },
      {
        property: "og:description",
        content: "Save farm locations, crops and alert history with an AgriWeather account.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  const target = redirect ?? "/profile";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: target, replace: true });
    });
  }, [navigate, target]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${target}`,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        toast.success("Account created. You're all set!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back!");
      }
      navigate({ to: target, replace: true });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      toast.error("Google sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: target, replace: true });
  }

  return (
    <main className="wx-sunny grid min-h-screen place-items-center px-4 py-10">
      <div className="wx-surface absolute inset-0 -z-10" aria-hidden />
      <section className="glass w-full max-w-md rounded-[2rem] p-7">
        <div className="flex items-center gap-2">
          <Sprout className="h-6 w-6 text-primary" aria-hidden />
          <h1 className="font-display text-2xl font-bold">AgriWeather Alert</h1>
        </div>
        <p className="mt-2 text-sm opacity-80">
          {mode === "signin"
            ? "Sign in to sync your farm locations and alerts."
            : "Create an account to save locations, crops and alert history."}
        </p>

        <button
          type="button"
          onClick={google}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-card px-4 py-2.5 text-sm font-semibold text-card-foreground shadow-sm transition-transform hover:scale-[1.02]"
        >
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs opacity-60">
          <span className="h-px flex-1 bg-current" />
          or use email
          <span className="h-px flex-1 bg-current" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <Field
              id="fullName"
              label="Full name"
              value={fullName}
              onChange={setFullName}
              autoComplete="name"
            />
          )}
          <Field
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            required
          />
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            required
          />
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm opacity-80">
          {mode === "signin" ? "New to AgriWeather?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          >
            {mode === "signin" ? "Create one" : "Sign in"}
          </button>
        </p>
        <p className="mt-3 text-center text-xs opacity-70">
          <button type="button" onClick={() => navigate({ to: "/" })} className="underline underline-offset-4">
            Continue without an account
          </button>
        </p>
      </section>
    </main>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide opacity-70">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-white/40 bg-white/40 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary"
      />
    </div>
  );
}

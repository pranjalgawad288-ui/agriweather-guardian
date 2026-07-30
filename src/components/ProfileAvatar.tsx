import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/** Circular avatar with initials, linking to the profile page. */
export function ProfileAvatar() {
  const [initials, setInitials] = useState("AW");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const name =
        (data.user?.user_metadata?.full_name as string | undefined) ??
        data.user?.email ??
        "";
      if (!name) return;
      const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
      setInitials(
        (parts[0]?.[0] ?? "A").concat(parts[1]?.[0] ?? "").toUpperCase() || "AW",
      );
    });
  }, []);

  return (
    <Link
      to="/profile"
      aria-label="Open your profile"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/30 font-display text-sm font-bold ring-1 ring-white/40 transition-transform hover:scale-105"
    >
      {initials}
    </Link>
  );
}

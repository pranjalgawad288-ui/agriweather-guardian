// Lovable OAuth integration - simplified for SPA mode
import { supabase } from "../supabase/client";

type SignInOptions = {
  redirect_uri?: string;
  extraParams?: Record<string, string>;
};

export const lovable = {
  auth: {
    signInWithOAuth: async (provider: "google" | "apple" | "microsoft" | "lovable", opts?: SignInOptions) => {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider as "google",
        options: {
          redirectTo: opts?.redirect_uri ?? window.location.origin,
        },
      });

      if (error) {
        return { error, redirected: false };
      }

      if (data?.url) {
        window.location.href = data.url;
        return { redirected: true, error: null };
      }

      return { redirected: false, error: null };
    },
  },
};
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { AuthContext } from "../hooks/useAuth";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = initial load not done
  const [profile, setProfile] = useState(undefined); // undefined = not fetched yet, null = fetched but missing

  useEffect(() => {
    // onAuthStateChange fires immediately with INITIAL_SESSION on mount,
    // so getSession() is not needed to trigger the initial profile fetch.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session ?? null);
      if (session) fetchProfile(session.user.id);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) console.error("[AuthContext] fetchProfile failed:", error.message, error.code);
    setProfile(data ?? null);
  }

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    role: profile?.role ?? null,
    // loading until session resolves AND profile fetch completes
    loading: session === undefined || (session !== null && profile === undefined),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

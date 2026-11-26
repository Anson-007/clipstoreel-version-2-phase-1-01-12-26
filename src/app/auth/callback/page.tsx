"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "../../../lib/backend/supabaseClient";

function getSafeReturnPath(rawPath: string | null): string {
  if (!rawPath) return "/";
  if (rawPath.startsWith("/") && !rawPath.startsWith("//")) {
    return rawPath;
  }
  return "/";
}

export default function AuthCallbackPage() {
  const [status, setStatus] = useState("Completing sign-in...");

  useEffect(() => {
    let active = true;

    async function finishAuth() {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setStatus("Auth configuration missing.");
        return;
      }

      const { error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setStatus(`Sign-in failed: ${error.message}`);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      let nextPath = params.get("next");

      try {
        if (!nextPath) {
          nextPath = sessionStorage.getItem("ctr_auth_return_to");
        }
        sessionStorage.removeItem("ctr_auth_return_to");
      } catch {
        // ignore
      }

      window.location.replace(getSafeReturnPath(nextPath));
    }

    finishAuth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6 font-sans">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-200">{status}</p>
      </div>
    </div>
  );
}

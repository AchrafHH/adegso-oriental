import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { useDbStore } from "@/stores/dbStore";

export function DataBootstrap() {
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const refreshRemoteAdmin = useAuthStore((state) => state.refreshRemoteAdmin);
  const hydrateRemote = useDbStore((state) => state.hydrateRemote);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void (async () => {
      await hydrateRemote();
      await restoreSession();
      await refreshRemoteAdmin();
    })();
  }, [hydrateRemote, refreshRemoteAdmin, restoreSession]);

  return null;
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { createId } from "@/lib/ids";
import { fetchCustomerData, remoteBootstrapAdmin, remoteHasAdmin } from "@/lib/remote";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useDbStore } from "@/stores/dbStore";
import type { Account } from "@/types/commerce";

type AuthState = {
  userId: string | null;
  remoteAdminExists: boolean | null;
  refreshRemoteAdmin: () => Promise<void>;
  restoreSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<Account>;
  register: (input: { email: string; password: string; fullName: string; phone: string }) => Promise<Account>;
  logout: () => Promise<void>;
  setupAdmin: (input: { email: string; password: string; fullName: string; phone: string }) => Promise<Account>;
};

async function loadRemoteAccount(userId: string, email: string) {
  const customer = await fetchCustomerData(userId);
  const account = customer.account ?? {
    id: userId,
    email,
    passwordHash: "",
    fullName: "",
    phone: "",
    role: "customer" as const,
    createdAt: new Date().toISOString(),
  };
  useDbStore.getState().saveAccount(account);
  await useDbStore.getState().hydrateRemote(userId, account.role);
  return account;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      remoteAdminExists: null,
      refreshRemoteAdmin: async () => {
        if (!isSupabaseConfigured) {
          set({ remoteAdminExists: null });
          return;
        }
        try {
          set({ remoteAdminExists: await remoteHasAdmin() });
        } catch {
          set({ remoteAdminExists: false });
        }
      },
      restoreSession: async () => {
        if (!supabase) return;
        const { data } = await supabase.auth.getSession();
        const user = data.session?.user;
        if (!user) {
          set({ userId: null });
          return;
        }
        await loadRemoteAccount(user.id, user.email ?? "");
        set({ userId: user.id });
      },
      login: async (email, password) => {
        if (supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error || !data.user) throw new Error("INVALID_LOGIN");
          const account = await loadRemoteAccount(data.user.id, data.user.email ?? email);
          set({ userId: account.id });
          return account;
        }
        const accounts = useDbStore.getState().accounts;
        for (const account of accounts) {
          if (account.email.toLowerCase() === email.toLowerCase() && (await verifyPassword(password, account.passwordHash))) {
            set({ userId: account.id });
            return account;
          }
        }
        throw new Error("INVALID_LOGIN");
      },
      register: async ({ email, password, fullName, phone }) => {
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, phone } },
          });
          if (error || !data.user) throw new Error("EMAIL_TAKEN");
          const account = await loadRemoteAccount(data.user.id, email);
          const next = { ...account, fullName, phone, email };
          useDbStore.getState().saveAccount(next);
          set({ userId: next.id });
          return next;
        }
        const exists = useDbStore.getState().accounts.some((item) => item.email.toLowerCase() === email.toLowerCase());
        if (exists) throw new Error("EMAIL_TAKEN");
        const account: Account = {
          id: createId("usr"),
          email,
          passwordHash: await hashPassword(password),
          fullName,
          phone,
          role: "customer",
          createdAt: new Date().toISOString(),
        };
        useDbStore.getState().saveAccount(account);
        set({ userId: account.id });
        return account;
      },
      logout: async () => {
        if (supabase) await supabase.auth.signOut();
        set({ userId: null });
      },
      setupAdmin: async ({ email, password, fullName, phone }) => {
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, phone } },
          });
          if (error || !data.user) throw new Error("ADMIN_SETUP");
          if (!data.session) {
            const signed = await supabase.auth.signInWithPassword({ email, password });
            if (signed.error) throw new Error("ADMIN_SETUP");
          }
          await remoteBootstrapAdmin(fullName, phone);
          const account = await loadRemoteAccount(data.user.id, email);
          const next = { ...account, role: "admin" as const, fullName, phone, email };
          useDbStore.getState().saveAccount(next);
          useDbStore.getState().logActivity(next.id, "admin_setup", email);
          set({ userId: next.id, remoteAdminExists: true });
          return next;
        }
        const hasAdmin = useDbStore.getState().accounts.some((item) => item.role === "admin");
        if (hasAdmin) throw new Error("ADMIN_EXISTS");
        const account: Account = {
          id: createId("adm"),
          email,
          passwordHash: await hashPassword(password),
          fullName,
          phone,
          role: "admin",
          createdAt: new Date().toISOString(),
        };
        useDbStore.getState().saveAccount(account);
        useDbStore.getState().logActivity(account.id, "admin_setup", email);
        set({ userId: account.id });
        return account;
      },
    }),
    { name: "adegso-oriental-auth", partialize: (state) => ({ userId: state.userId }) },
  ),
);

export function useCurrentAccount() {
  const userId = useAuthStore((state) => state.userId);
  const accounts = useDbStore((state) => state.accounts);
  return accounts.find((account) => account.id === userId) ?? null;
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { createId } from "@/lib/ids";
import { useAuthStore, useCurrentAccount } from "@/stores/authStore";
import { useDbStore } from "@/stores/dbStore";

export function LoginPage() {
  const { t } = useI18n();
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("login")}</h1>
      <p className="mt-2 text-muted">{t("guestLead")}</p>
      <form
        className="mt-6 max-w-md space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            const account = await login(email, password);
            navigate(account.role === "admin" ? "/admin" : "/compte");
          } catch {
            setError(t("invalidLogin"));
          }
        }}
      >
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("email")} value={email} onChange={(event) => setEmail(event.target.value)} />
        <input type="password" className="w-full rounded-md border border-line px-3 py-2" placeholder={t("password")} value={password} onChange={(event) => setPassword(event.target.value)} />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button type="submit">{t("login")}</Button>
      </form>
      <p className="mt-4 text-sm">{t("noAccount")} <Link to="/inscription" className="font-semibold text-adegso">{t("register")}</Link></p>
    </Container>
  );
}

export function RegisterPage() {
  const { t } = useI18n();
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("register")}</h1>
      <form
        className="mt-6 max-w-md space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await register(form);
            navigate("/compte");
          } catch {
            setError(t("emailTaken"));
          }
        }}
      >
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("fullName")} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("phone")} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("email")} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input type="password" className="w-full rounded-md border border-line px-3 py-2" placeholder={t("password")} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button type="submit">{t("createAccount")}</Button>
      </form>
      <p className="mt-4 text-sm">{t("hasAccount")} <Link to="/connexion" className="font-semibold text-adegso">{t("login")}</Link></p>
    </Container>
  );
}

export function ProfilePage() {
  const account = useCurrentAccount();
  const saveAccount = useDbStore((state) => state.saveAccount);
  const logout = useAuthStore((state) => state.logout);
  const { t } = useI18n();
  const [fullName, setFullName] = useState(account?.fullName ?? "");
  const [phone, setPhone] = useState(account?.phone ?? "");
  const [saved, setSaved] = useState(false);

  if (!account) {
    return <Container className="py-8"><Link to="/connexion">{t("login")}</Link></Container>;
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("profile")}</h1>
      <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold text-adegso">
        <Link to="/compte/commandes">{t("orders")}</Link>
        <Link to="/compte/adresses">{t("addresses")}</Link>
        {account.role === "admin" ? <Link to="/admin">{t("admin")}</Link> : null}
      </div>
      <form
        className="mt-6 max-w-md space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          saveAccount({ ...account, fullName, phone });
          setSaved(true);
        }}
      >
        <input className="w-full rounded-md border border-line px-3 py-2" value={fullName} onChange={(event) => setFullName(event.target.value)} />
        <input className="w-full rounded-md border border-line px-3 py-2" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <Button type="submit">{t("save")}</Button>
        {saved ? <p className="text-sm text-emerald-700">{t("saved")}</p> : null}
      </form>
      <button type="button" className="mt-6 text-sm font-semibold text-adegso" onClick={() => logout()}>{t("logout")}</button>
    </Container>
  );
}

export function AddressesPage() {
  const account = useCurrentAccount();
  const allAddresses = useDbStore((state) => state.addresses);
  const addresses = allAddresses.filter((item) => item.userId === account?.id);
  const saveAddress = useDbStore((state) => state.saveAddress);
  const deleteAddress = useDbStore((state) => state.deleteAddress);
  const { t } = useI18n();
  const [form, setForm] = useState({ fullName: "", phone: "", city: "", address: "", postalCode: "" });

  if (!account) return <Container className="py-8"><Link to="/connexion">{t("login")}</Link></Container>;

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("addresses")}</h1>
      <div className="mt-6 space-y-3">
        {addresses.map((item) => (
          <article key={item.id} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{item.fullName}</p>
            <p className="text-sm text-muted">{item.address}, {item.city}</p>
            <button type="button" className="mt-2 text-sm font-semibold text-adegso" onClick={() => deleteAddress(item.id)}>{t("remove")}</button>
          </article>
        ))}
      </div>
      <form
        className="mt-6 max-w-md space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          saveAddress({ id: createId("adr"), userId: account.id, ...form, isDefault: addresses.length === 0 });
          setForm({ fullName: "", phone: "", city: "", address: "", postalCode: "" });
        }}
      >
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("fullName")} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("phone")} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("city")} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder={t("address")} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
        <Button type="submit">{t("addAddress")}</Button>
      </form>
    </Container>
  );
}

import { useState } from "react";
import { api } from "../api";
import { useStore } from "../store";

const field =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-3 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-200";

const ROLES = [
  ["CLIENT", "Client", "J’achète des produits"],
  ["PRODUCTEUR", "Producteur", "Je vends ma récolte"],
];

export default function Login({ go }) {
  const login = useStore((s) => s.login);
  const [isNew, setNew] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmValue, setConfirmValue] = useState("");
  const [caps, setCaps] = useState(false);

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const checkCaps = (e) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  async function submit(e) {
    e.preventDefault();
    const { confirm, ...body } = Object.fromEntries(new FormData(e.target));
    if (isNew && confirm !== body.password) {
      setError("Les deux mots de passe sont différents.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      login(await api(isNew ? "/auth/register" : "/auth/login", "POST", body));
      go("Accueil");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Serveur injoignable. Vérifiez votre connexion puis réessayez."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
      <aside className="relative hidden min-h-[34rem] bg-green-900 md:block">
        <img
          src="/images/hero.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-green-950 to-transparent" />
        <div className="absolute bottom-0 p-8 text-white">
          <h2 className="text-3xl font-extrabold">Du champ à votre cuisine</h2>
          <p className="mt-2">
            Commandez chez plusieurs producteurs avec un seul panier.
          </p>
        </div>
      </aside>

      <div className="p-8 md:p-10">
        <h1 className="text-2xl font-extrabold">
          {isNew ? "Créer un compte" : "Bon retour"}
        </h1>
        <p className="mb-6 text-gray-600">
          {isNew ? "Quelques informations suffisent." : "Connectez-vous pour continuer."}
        </p>

        <form onSubmit={submit} className="space-y-4">
          {isNew && (
            <>
              <fieldset className="grid grid-cols-2 gap-3">
                <legend className="mb-1 font-bold">Je suis</legend>
                {ROLES.map(([value, title, text]) => (
                  <label
                    key={value}
                    className="cursor-pointer rounded-lg border border-gray-300 p-3 has-checked:border-green-600 has-checked:bg-green-50"
                  >
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      defaultChecked={value === "CLIENT"}
                      className="accent-green-600"
                    />{" "}
                    <b>{title}</b>
                    <span className="block text-sm text-gray-600">{text}</span>
                  </label>
                ))}
              </fieldset>
              <label className="block font-bold">
                Nom complet
                <input
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  className={field}
                />
              </label>
            </>
          )}
          <label className="block font-bold">
            Adresse email
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.dz"
              required
              className={field}
            />
          </label>
          <label className="block font-bold">
            Mot de passe
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete={isNew ? "new-password" : "current-password"}
              minLength={8}
              maxLength={64}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={checkCaps}
              className={field}
            />
          </label>
          {caps && (
            <p className="text-sm text-amber-700">Verrouillage majuscule activé.</p>
          )}
          {isNew && password && (
            <div>
              <meter
                min="0"
                max="4"
                low="2"
                high="3"
                optimum="4"
                value={score}
                className="w-full"
              />
              <p className="text-sm text-gray-600">
                Sécurité du mot de passe :{" "}
                {score < 2 ? "faible" : score < 4 ? "moyenne" : "forte"}
              </p>
            </div>
          )}
          {isNew && (
            <label className="block font-bold">
              Confirmer le mot de passe
              <input
                name="confirm"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmValue}
                onChange={(e) => setConfirmValue(e.target.value)}
                className={field}
              />
            </label>
          )}
          {isNew && confirmValue && (
            <p role="status" className="text-sm font-bold">
              {confirmValue === password
                ? "Les mots de passe correspondent."
                : "Les mots de passe sont différents."}
            </p>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={show} onChange={() => setShow(!show)} />
            Afficher le mot de passe
          </label>
          {isNew && <p className="text-sm text-gray-600">8 caractères au minimum.</p>}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="w-full rounded-lg bg-green-600 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-60"
          >
            {busy ? "Patientez…" : isNew ? "Créer mon compte" : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center">
          {isNew ? "Déjà inscrit ?" : "Pas encore de compte ?"}{" "}
          <button
            type="button"
            onClick={() => {
              setNew(!isNew);
              setPassword("");
              setConfirmValue("");
              setError("");
            }}
            className="font-bold text-green-700 underline"
          >
            {isNew ? "Se connecter" : "Créer un compte"}
          </button>
        </p>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { api, API_URL } from "../api";

const field = "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2";
const button =
  "rounded-lg bg-green-700 px-4 py-2 font-bold text-white disabled:opacity-60";

function sendImage(id, file) {
  const data = new FormData();
  data.append("image", file);
  return api(`/products/${id}/image`, "PUT", data);
}

export default function MyProducts() {
  const [items, setItems] = useState(null);
  const [unit, setUnit] = useState("KG");
  const today = new Date().toLocaleDateString("en-CA");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => api("/products/mine").then(setItems);
  useEffect(() => {
    load().catch((e) => {
      setError(e.message);
      setItems([]);
    });
  }, []);

  async function run(action) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      await load().catch(() => {});
      setBusy(false);
    }
  }

  function add(e) {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const file = data.get("image");
    run(async () => {
      const product = await api("/products", "POST", {
        name: data.get("name"),
        unit: data.get("unit"),
        price: data.get("price"),
        stock: data.get("stock"),
        is_fresh: data.has("is_fresh"),
        harvest_date: data.get("harvest_date") || null,
      });
      form.reset();
      setUnit("KG");
      if (file.size) await sendImage(product.id, file);
    });
  }

  function update(e, p) {
    e.preventDefault();
    const data = new FormData(e.target);
    run(() =>
      api(`/products/${p.id}`, "PUT", {
        name: p.name,
        unit: p.unit,
        is_fresh: p.is_fresh,
        price: data.get("price"),
        stock: data.get("stock"),
        harvest_date: data.get("harvest_date") || null,
      }),
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Mes produits</h1>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={add} className="grid gap-3 rounded-xl bg-white p-4 md:grid-cols-2">
        <label>
          Nom
          <input name="name" required minLength={2} maxLength={100} className={field} />
        </label>
        <label>
          Unité
          <select
            name="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={field}
          >
            <option value="KG">Au kilo</option>
            <option value="UNITE">À l’unité</option>
          </select>
        </label>
        <label>
          Prix (DA)
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            className={field}
          />
        </label>
        <label>
          Stock
          <input
            name="stock"
            type="number"
            min="0"
            step={unit === "UNITE" ? 1 : 0.001}
            required
            className={field}
          />
        </label>
        <label>
          Date de récolte (produit frais)
          <input name="harvest_date" type="date" max={today} className={field} />
        </label>
        <label>
          Photo (JPG, PNG, WebP, 2 Mo max)
          <input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={field}
          />
        </label>
        <label className="flex items-center gap-2">
          <input name="is_fresh" type="checkbox" defaultChecked />
          Produit frais
        </label>
        <button disabled={busy} className={button}>
          {busy ? "Envoi…" : "Ajouter le produit"}
        </button>
      </form>

      {!items && <p role="status">Chargement…</p>}
      {items?.length === 0 && !error && <p>Aucun produit pour le moment.</p>}

      <ul className="grid gap-4 md:grid-cols-3">
        {items?.map((p) => (
          <li key={p.id} className="space-y-2 rounded-xl bg-white p-3">
            {p.image_url ? (
              <img
                src={API_URL + p.image_url}
                alt={p.name}
                className="aspect-square w-full rounded-md object-cover"
              />
            ) : (
              <p className="flex aspect-square items-center justify-center rounded-md bg-gray-100">
                Pas de photo
              </p>
            )}
            <h2 className="font-bold">{p.name}</h2>
            <label className="block text-sm">
              Changer la photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                className={field}
                onChange={(e) => {
                  const file = e.target.files[0];
                  e.target.value = "";
                  if (file) run(() => sendImage(p.id, file));
                }}
              />
            </label>
            <form
              key={`${p.price}-${p.stock}-${p.harvest_date}`}
              onSubmit={(e) => update(e, p)}
              className="space-y-2"
            >
              <label className="block text-sm">
                Prix (DA)
                <input
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={p.price}
                  required
                  className={field}
                />
              </label>
              <label className="block text-sm">
                Stock
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step={p.unit === "UNITE" ? 1 : 0.001}
                  defaultValue={p.stock}
                  required
                  className={field}
                />
              </label>
              <label className="block text-sm">
                Date de récolte
                <input
                  name="harvest_date"
                  type="date"
                  max={today}
                  defaultValue={p.harvest_date?.slice(0, 10) ?? ""}
                  className={field}
                />
              </label>
              <button disabled={busy} className={button}>
                Enregistrer
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

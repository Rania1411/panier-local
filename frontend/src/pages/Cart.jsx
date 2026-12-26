import { useState } from "react";
import { api } from "../api";
import { useStore } from "../store";

export default function Cart({ go }) {
  const { cart, clear, setItem } = useStore();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lines = Object.values(cart);
  const total = lines.reduce((sum, l) => sum + l.quantity * l.product.final_price, 0);

  async function checkout() {
    setError("");
    setBusy(true);
    try {
      const items = lines.map((l) => ({
        product_id: l.product.id,
        quantity: l.quantity,
      }));
      await api("/orders", "POST", { items });
      clear();
      go("Commandes");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (!lines.length)
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="mb-4">Votre panier est vide.</p>
        <button
          onClick={() => go("Produits")}
          className="rounded-lg bg-green-700 px-5 py-2 font-bold text-white"
        >
          Voir les produits
        </button>
      </div>
    );
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-extrabold">Mon panier</h1>
      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="mr-auto font-bold">{product.name}</span>
            <input
              key={quantity}
              type="number"
              aria-label={`Quantité de ${product.name}`}
              min={product.unit === "UNITE" ? 1 : 0.001}
              step={product.unit === "UNITE" ? 1 : 0.001}
              defaultValue={quantity}
              onBlur={(e) => setItem(product, e.target.value || quantity)}
              className="w-24 rounded-lg border border-gray-300 px-2 py-1"
            />
            <span className="w-12">{product.unit === "KG" ? "kg" : "unité"}</span>
            <button onClick={() => setItem(product, 0)} className="text-red-700">
              Retirer
            </button>
          </li>
        ))}
      </ul>
      <p className="my-4 text-right text-xl font-bold">
        Total estimé : {total.toFixed(2)} DA
      </p>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        onClick={checkout}
        className="w-full rounded-lg bg-green-700 py-3 font-bold text-white disabled:opacity-60"
      >
        {busy ? "Envoi…" : "Valider le panier"}
      </button>
    </div>
  );
}

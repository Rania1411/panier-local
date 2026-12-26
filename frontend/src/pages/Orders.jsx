import { useEffect, useState } from "react";
import { api } from "../api";
import { useStore } from "../store";

const NEXT = {
  EN_ATTENTE: ["CONFIRMEE", "ANNULEE"],
  CONFIRMEE: ["PRETE", "ANNULEE"],
  PRETE: ["LIVREE"],
};

const LABELS = {
  EN_ATTENTE: "En attente",
  CONFIRMEE: "Confirmée",
  PRETE: "Prête",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};

export default function Orders() {
  const user = useStore((s) => s.user);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    api("/sub-orders")
      .then(setOrders)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  async function change(id, status) {
    setActionError("");
    setBusyId(id);
    try {
      await api(`/sub-orders/${id}`, "PATCH", { status });
      await load();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <p role="alert">{error}</p>;
  if (!orders) return <p>Chargement…</p>;
  if (!orders.length) return <p>Aucune commande pour le moment.</p>;
  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">Commandes</h1>
      {actionError && <p role="alert">{actionError}</p>}
      {orders.map((o) => (
        <div
          key={o.id}
          className="mb-3 flex flex-wrap gap-3 rounded-xl border border-gray-200 bg-white p-4"
        >
          <div className="mr-auto">
            <p>
              Commande {o.order_id}, lot {o.id} : {Number(o.total).toFixed(2)} DA
            </p>
            {o.producer_name && <p>Producteur : {o.producer_name}</p>}
            <ul className="text-sm">
              {o.items?.map((i) => (
                <li key={i.id ?? i.product_id}>
                  {i.product_name} : {Number(i.quantity)} {i.unit === "KG" ? "kg" : ""}
                </li>
              ))}
            </ul>
          </div>
          <b className="self-start rounded-full bg-green-50 px-3 py-1 text-sm text-green-800">
            {LABELS[o.status] ?? o.status}
          </b>
          {user.role === "PRODUCTEUR" &&
            NEXT[o.status]?.map((s) => (
              <button
                key={s}
                disabled={busyId === o.id}
                onClick={() => change(o.id, s)}
                className="self-start rounded-lg border border-gray-300 px-3 py-1 text-sm disabled:opacity-60"
              >
                {s === "ANNULEE" ? "Annuler" : `Marquer « ${LABELS[s]} »`}
              </button>
            ))}
        </div>
      ))}
    </>
  );
}

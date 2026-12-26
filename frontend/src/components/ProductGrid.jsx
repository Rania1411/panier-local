import { API_URL } from "../api";
import { useStore } from "../store";

const PHOTOS = [
  "tomate",
  "pomme-de-terre",
  "orange",
  "datte",
  "fraise",
  "pasteque",
  "miel",
];

function photo(name) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replaceAll(" ", "-");
  return `/images/${PHOTOS.find((key) => slug.startsWith(key)) || "hero"}.jpg`;
}

export default function ProductGrid({ items }) {
  const { user, cart, setItem } = useStore();
  if (!items.length) return <p>Aucun produit ne correspond. Essayez un autre filtre.</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((p) => {
        const qty = Number(cart[p.id]?.quantity || 0);
        const step = p.unit === "KG" ? 0.5 : 1;
        const stock = Number(p.stock);
        const set = (value) => setItem(p, Math.min(stock, Math.max(0, value)));
        return (
          <li
            key={p.id}
            className="relative flex flex-col rounded-xl border border-green-100 bg-white p-3 hover:shadow-lg"
          >
            {p.discounted && (
              <span className="absolute top-5 left-5 rounded bg-red-600 px-2 text-sm text-white">
                -40 %
              </span>
            )}
            <img
              src={p.image_url ? API_URL + p.image_url : photo(p.name)}
              alt={p.name}
              loading="lazy"
              className="mb-3 aspect-square w-full rounded-md object-cover"
            />
            <h3 className="font-bold">{p.name}</h3>
            <p>
              <b className="text-red-600">{Number(p.final_price).toFixed(2)} DA</b>
              {p.discounted && <s className="ml-2 text-gray-500">{Number(p.price)} DA</s>}
              <span className="text-sm"> / {p.unit === "KG" ? "kg" : "unité"}</span>
            </p>
            <p className="text-sm text-green-700">
              {stock > 0 ? "En stock" : "Rupture de stock"}
              {p.in_season && ", de saison"}
            </p>
            {user?.role === "CLIENT" && stock > 0 && (
              <div className="mt-2 flex items-center justify-end gap-3">
                {qty > 0 && (
                  <>
                    <button
                      onClick={() => set(qty - step)}
                      aria-label={`Retirer ${p.name}`}
                    >
                      −
                    </button>
                    <span>{qty}</span>
                  </>
                )}
                <button
                  onClick={() => set(qty + step)}
                  aria-label={`Ajouter ${p.name}`}
                  className="h-8 w-8 rounded-full bg-green-600 text-xl text-white"
                >
                  +
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

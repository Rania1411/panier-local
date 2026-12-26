import { useState } from "react";
import Unavailable from "../components/Unavailable.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import useProducts from "../components/useProducts.js";

const CATEGORIES = [
  { name: "Tous", text: "Tout le marché", image: "/images/hero.jpg", keywords: [] },
  {
    name: "Fruits",
    text: "Frais et de saison",
    image: "/images/Fruit.jpg",
    keywords: ["orange", "fraise", "pomme", "datte", "pasteque", "banane"],
  },
  {
    name: "Légumes",
    text: "Du champ à la cuisine",
    image: "/images/legumes.jpg",
    keywords: ["tomate", "pomme de terre", "carotte", "oignon", "courgette"],
  },
  {
    name: "Miel",
    text: "Produit par des apiculteurs",
    image: "/images/miel.jpg",
    keywords: ["miel"],
  },
];

const SORTS = {
  name: ["Nom (A à Z)", (a, b) => a.name.localeCompare(b.name, "fr")],
  cheap: ["Prix croissant", (a, b) => a.final_price - b.final_price],
  expensive: ["Prix décroissant", (a, b) => b.final_price - a.final_price],
};

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function inCategory(product, category) {
  if (!category.keywords.length) return true;
  let name = normalize(product.name);
  // "pomme de terre" is a vegetable, not a "pomme"
  if (category.name === "Fruits") name = name.replace(/pommes? de terre/g, "");
  return category.keywords.some((k) => name.includes(normalize(k)));
}

export default function Categories({ search = "" }) {
  const { items, error } = useProducts();
  const [selected, setSelected] = useState("Tous");

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("name");
  const [season, setSeason] = useState(false);
  const [deals, setDeals] = useState(false);

  const category = CATEGORIES.find((c) => c.name === selected);
  const filtered = (items ?? [])
    .filter((p) => inCategory(p, category))
    .filter((p) => normalize(p.name).includes(normalize(search)))
    .filter((p) => normalize(p.name).includes(normalize(query)))
    .filter((p) => (!season || p.in_season) && (!deals || p.discounted))
    .sort(SORTS[sort][1]);

  function reset() {
    setSelected("Tous");
    setQuery("");
    setSort("name");
    setSeason(false);
    setDeals(false);
  }

  const dirty = selected !== "Tous" || query || season || deals || sort !== "name";
  const chip = (active) =>
    `rounded-full border px-4 py-2 text-sm font-bold ${
      active
        ? "border-[#244C3C] bg-[#244C3C] text-white"
        : "border-[#D5DED7] bg-white text-[#244C3C]"
    }`;

  return (
    <div className="space-y-8">
      {/* Full-width panels: the selected one opens */}
      {/* Stops the full-width header from causing sideways scroll */}
      <style>{"html { overflow-x: clip; }"}</style>
      <header className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 bg-[#0C1B15]">
        <h1 className="sr-only">Catégories</h1>
        <div className="flex h-[78vh] min-h-[34rem] flex-col gap-1 md:flex-row">
          {CATEGORIES.map((item) => {
            const active = selected === item.name;
            return (
              <button
                key={item.name}
                onClick={() => setSelected(item.name)}
                aria-pressed={active}
                className={`group relative min-h-0 min-w-0 basis-0 overflow-hidden text-left text-white transition-[flex-grow] duration-500 motion-reduce:transition-none ${
                  active ? "grow-[4]" : "grow"
                } ${item.image ? "" : "bg-[#8A5610]"}`}
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${
                      active ? "" : "brightness-50 group-hover:brightness-75"
                    }`}
                  />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 md:p-8">
                  <span
                    className={`block font-extrabold uppercase leading-none tracking-tight ${
                      active ? "text-4xl md:text-8xl" : "text-xl md:text-3xl"
                    }`}
                  >
                    {item.name}
                  </span>
                  {active && (
                    <span className="mt-2 block text-base text-[#F3D9A8] md:text-2xl">
                      {item.text}
                      {items &&
                        `, ${items.filter((p) => inCategory(p, item)).length} produit(s)`}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-y border-[#DDE5DF] py-4">
        <input
          type="search"
          aria-label="Chercher dans cette catégorie"
          placeholder="Chercher un produit"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-48 flex-1 rounded-full border border-[#D5DED7] bg-white px-5 py-2"
        />
        <button
          aria-pressed={season}
          onClick={() => setSeason(!season)}
          className={chip(season)}
        >
          De saison
        </button>
        <button
          aria-pressed={deals}
          onClick={() => setDeals(!deals)}
          className={chip(deals)}
        >
          Anti-gaspi
        </button>
        <select
          aria-label="Trier"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-full border border-[#D5DED7] bg-white px-4 py-2 text-sm"
        >
          {Object.entries(SORTS).map(([key, [label]]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        {dirty && (
          <button onClick={reset} className="text-sm font-bold text-[#244C3C] underline">
            Effacer les filtres
          </button>
        )}
      </div>

      <section aria-live="polite">
        <h2 className="mb-4 text-xl font-extrabold text-[#244C3C]">
          {selected === "Tous" ? "Tous les produits" : selected}
          {items && (
            <span className="ml-2 text-base font-normal text-[#78847B]">
              ({filtered.length})
            </span>
          )}
        </h2>
        {error ? (
          <Unavailable message={error} />
        ) : !items ? (
          <div
            role="status"
            aria-label="Chargement"
            className="grid gap-4 md:grid-cols-4"
          >
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-[#E5EBE6]" />
            ))}
          </div>
        ) : filtered.length ? (
          <ProductGrid items={filtered} />
        ) : (
          <div className="rounded-2xl bg-white p-10 text-center">
            <p className="mb-3">Aucun produit ne correspond à votre choix.</p>
            <button onClick={reset} className="font-bold text-[#244C3C] underline">
              Voir tous les produits
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

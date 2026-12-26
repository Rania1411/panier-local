import { useState } from "react";
import ProductGrid from "../components/ProductGrid.jsx";
import useProducts from "../components/useProducts.js";

const FILTERS = {
  Tous: () => true,
  "De saison": (p) => p.in_season,
  "Anti-gaspi": (p) => p.discounted,
  "Au poids": (p) => p.unit === "KG",
  "À l’unité": (p) => p.unit === "UNITE",
};

const SORTS = {
  name: ["Nom (A à Z)", (a, b) => a.name.localeCompare(b.name, "fr")],
  cheap: ["Prix croissant", (a, b) => a.final_price - b.final_price],
  expensive: ["Prix décroissant", (a, b) => b.final_price - a.final_price],
};

export default function Catalog({ search }) {
  const { items, error } = useProducts();
  const [filter, setFilter] = useState("Tous");
  const [sort, setSort] = useState("name");

  const shown = (items ?? [])
    .filter(FILTERS[filter])
    .filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort(SORTS[sort][1]);

  return (
    <div className="space-y-8 rounded-[2rem] bg-[#F5F2E9] p-4 text-[#454D40] md:p-8">
      <header className="rounded-[2rem] bg-[#E8EDDF] px-7 py-14 md:px-14 md:py-16">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#829276]">
          Notre sélection
        </span>
        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#394638] md:text-6xl">
          Les produits <span className="italic text-[#829276]">du marché.</span>
        </h1>
        <p className="mt-5 max-w-lg leading-8 text-[#77796D]">
          Parcourez les produits de nos producteurs locaux et composez votre panier.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {Object.keys(FILTERS).map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
              filter === name
                ? "border-[#526B4D] bg-[#526B4D] text-white"
                : "border-[#d8ddcf] text-[#526b4d] hover:border-[#526b4d] hover:bg-[#e8eddf]"
            }`}
          >
            {name}
          </button>
        ))}
        <select
          aria-label="Trier les produits"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="ml-auto rounded-full border border-[#d8ddcf] bg-transparent px-5 py-2.5 text-sm text-[#526b4d]"
        >
          {Object.entries(SORTS).map(([key, [label]]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end justify-between border-t border-[#cbd5c1] pt-6">
        <h2 className="font-serif text-3xl font-semibold text-[#394638]">
          {filter === "Tous" ? "Tous les produits" : filter}
        </h2>
        <p className="text-sm text-[#858779]">
          {items ? `${shown.length} produit(s)` : ""}
        </p>
      </div>

      {error ? (
        <div role="alert" className="border border-[#d8ddcf] bg-white p-12 text-center">
          <p className="font-serif text-3xl text-[#394638]">
            Le marché est fermé pour le moment
          </p>
          <p className="mt-2 text-[#5F6B63]">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-[#526B4D] px-7 py-3 text-sm font-semibold text-white"
          >
            Réessayer
          </button>
        </div>
      ) : !items ? (
        <div role="status" aria-label="Chargement" className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-2xl bg-[#E5EBE6]" />
          ))}
        </div>
      ) : shown.length ? (
        <ProductGrid items={shown} />
      ) : (
        <div className="border border-[#d8ddcf] bg-white p-12 text-center">
          <p>Aucun produit ne correspond à votre recherche.</p>
          <button onClick={() => setFilter("Tous")} className="mt-3 font-bold underline">
            Retirer le filtre
          </button>
        </div>
      )}
    </div>
  );
}

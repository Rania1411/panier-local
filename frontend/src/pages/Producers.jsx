import Unavailable from "../components/Unavailable.jsx";
import { useState } from "react";
import ProductGrid from "../components/ProductGrid.jsx";
import useProducts from "../components/useProducts.js";

export default function Producers() {
  const { items, error } = useProducts();
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("name");
  const [only, setOnly] = useState("all");
  const producers = new Map();
  for (const p of items ?? []) {
    const name = p.producer_name ?? p.producer?.name ?? "Producteur non renseigné";
    producers.set(name, [...(producers.get(name) ?? []), p]);
  }

  const visible = [...producers]
    .filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter(([, list]) => only === "all" || list.some((p) => p[only]))
    .sort(([a, x], [b, y]) =>
      sort === "count" ? y.length - x.length : a.localeCompare(b, "fr"),
    );
  const current = visible.some(([name]) => name === selected) ? selected : null;

  return (
    <section className="space-y-8">
      <div className="grid items-center gap-8 py-6 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight text-[#244C3C] md:text-5xl">
            Les gens derrière vos légumes
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-[#5F6B63]">
            Choisissez un producteur pour voir ce qu’il propose en ce moment.
          </p>
        </div>
        <img
          src="/images/hero.jpg"
          alt="Étal de légumes au marché"
          className="h-80 w-full rounded-3xl object-cover"
        />
      </div>

      {error && <Unavailable message={error} />}
      {!items && !error && <p role="status">Chargement…</p>}
      {items && !producers.size && <p>Aucun producteur à afficher.</p>}

      {producers.size > 0 && (
        <div>
          <h2 className="mb-4 text-2xl font-extrabold text-[#244C3C]">
            Liste des producteurs ({visible.length})
          </h2>
          <div className="mb-5 flex flex-wrap gap-3">
            <input
              type="search"
              aria-label="Chercher un producteur"
              placeholder="Chercher un producteur"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-48 flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2"
            />
            <select
              aria-label="Filtrer les producteurs"
              value={only}
              onChange={(e) => setOnly(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2"
            >
              <option value="all">Tous les producteurs</option>
              <option value="in_season">Avec produits de saison</option>
              <option value="discounted">Avec offres anti-gaspi</option>
            </select>
            <select
              aria-label="Trier les producteurs"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2"
            >
              <option value="name">Nom (A à Z)</option>
              <option value="count">Plus de produits</option>
            </select>
          </div>
          {!visible.length && <p className="mb-4">Aucun producteur trouvé.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {visible.map(([name, products]) => (
              <li key={name}>
                <button
                  onClick={() => setSelected(selected === name ? null : name)}
                  aria-pressed={selected === name}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-5 text-left ${
                    selected === name
                      ? "border-[#244C3C] bg-[#E5F0E8]"
                      : "border-[#E5EBE6] bg-white"
                  }`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#244C3C] font-bold text-white">
                    {name.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="block font-bold text-[#244C3C]">{name}</span>
                    <span className="text-sm text-[#78847B]">
                      {products.length} produit(s),{" "}
                      {products.filter((p) => p.in_season).length} de saison
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {visible
        .filter(([name]) => !current || name === current)
        .map(([name, products]) => (
          <div key={name}>
            <h2 className="mb-4 text-xl font-bold text-[#244C3C]">{name}</h2>
            <ProductGrid items={products} />
          </div>
        ))}
    </section>
  );
}

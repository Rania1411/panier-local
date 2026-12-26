import { useState } from "react";
import Unavailable from "../components/Unavailable.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import useProducts from "../components/useProducts.js";

const STEPS = [
  {
    number: "01",
    title: "Choisissez",
    description:
      "Parcourez une sélection de produits frais proposés par des producteurs locaux.",
    icon: "01",
  },
  {
    number: "02",
    title: "Commandez",
    description: "Composez votre panier en toute simplicité et validez votre commande.",
    icon: "02",
  },
  {
    number: "03",
    title: "Profitez",
    description: "Suivez vos commandes et profitez de produits locaux et de saison.",
    icon: "03",
  },
];

function Section({ title, subtitle, items, go, label }) {
  if (!items.length) return null;

  return (
    <section className="mt-20 md:mt-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#829276]">
            {label}
          </span>

          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#394638] md:text-4xl">
            {title}
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#858779] md:text-base">
            {subtitle}
          </p>
        </div>

        <button
          onClick={() => go("Produits")}
          className="rounded-full border border-[#d8ddcf] px-5 py-2.5 text-sm font-semibold text-[#526b4d] transition hover:border-[#526b4d] hover:bg-[#e8eddf]"
        >
          Tout découvrir →
        </button>
      </div>

      <ProductGrid items={items} />
    </section>
  );
}

export default function Home({ go }) {
  const { items, error } = useProducts();
  const [seasonOnly, setSeasonOnly] = useState(false);
  const shown = items?.filter((p) => !seasonOnly || p.in_season);

  return (
    <main className="overflow-hidden bg-[#F5F2E9] text-[#454D40]">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* HERO TEXT */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[#E8EDDF] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#829276]" />
              <span className="text-xs font-semibold tracking-wide text-[#526b4d]">
                Le meilleur du terroir algérien
              </span>
            </div>

            <h1 className="max-w-xl font-serif text-5xl leading-[1.15] font-semibold tracking-tight text-[#394638] md:text-6xl lg:text-[4.5rem]">
              Le goût du
              <span className="block italic text-[#829276]">local,</span>
              tout simplement.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#77796D] md:text-lg">
              Retrouvez les produits de nos producteurs locaux. Découvrez une autre façon
              de faire votre marché, plus proche de la nature et de ceux qui la cultivent.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={() => go("Produits")}
                className="rounded-full bg-[#526B4D] px-7 py-4 text-sm font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-[#435b40] hover:shadow-lg"
              >
                Explorer le marché
                <span className="ml-3">→</span>
              </button>

              <span className="text-sm font-medium text-[#858779]">
                Frais. Local. Authentique.
              </span>
            </div>

            {/* SMALL VALUES */}
            <div className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-[#dedfd3] pt-7">
              <div>
                <p className="font-serif text-xl font-semibold text-[#526b4d]">Local</p>
                <p className="mt-1 text-xs text-[#929386]">Circuit court</p>
              </div>

              <div>
                <p className="font-serif text-xl font-semibold text-[#526b4d]">Frais</p>
                <p className="mt-1 text-xs text-[#929386]">Produits de saison</p>
              </div>

              <div>
                <p className="font-serif text-xl font-semibold text-[#526b4d]">Direct</p>
                <p className="mt-1 text-xs text-[#929386]">Producteurs</p>
              </div>
            </div>
          </div>

          {/* HERO IMAGES */}
          <div className="relative">
            <div className="grid h-[420px] grid-cols-5 grid-rows-5 gap-3 md:h-[540px]">
              <img
                src="/images/hero.jpg"
                alt="Marché de produits frais"
                className="col-span-3 row-span-5 h-full w-full rounded-[2rem] object-cover"
              />

              <img
                src="/images/tomate.jpg"
                alt="Tomates fraîches"
                className="col-span-2 row-span-2 h-full w-full rounded-[2rem] object-cover"
              />

              <div className="col-span-2 row-span-1 flex items-center justify-center rounded-2xl bg-[#E8EDDF] p-3 text-center">
                <p className="font-serif text-sm font-semibold leading-6 text-[#526b4d]">
                  Du producteur
                  <br />à votre panier.
                </p>
              </div>

              <img
                src="/images/orange.jpg"
                alt="Oranges fraîches"
                className="col-span-2 row-span-2 h-full w-full rounded-[2rem] object-cover"
              />
            </div>

            <div className="absolute -bottom-5 left-4 rounded-2xl border border-[#efeee5] bg-[#FFFEFA] px-5 py-4 shadow-md md:-left-7">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#929386]">
                Notre philosophie
              </p>
              <p className="mt-1 font-serif text-lg font-semibold text-[#526b4d]">
                Consommer autrement.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-5 rounded-[2rem] bg-[#E8EDDF] px-7 py-14 md:mx-8 md:px-14 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#829276]">
              Comment ça marche ?
            </span>

            <h2 className="mt-4 font-serif text-3xl font-semibold text-[#394638] md:text-4xl">
              Votre marché,
              <span className="italic text-[#829276]"> en toute simplicité.</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#77796D]">
              Quelques étapes suffisent pour profiter des bons produits de votre région.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="border-t border-[#cbd5c1] pt-6">
                <span className="font-serif text-4xl font-medium text-[#91A087]">
                  {step.number}
                </span>

                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#394638]">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-7 text-[#77796D]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {error && (
          <div className="mt-10">
            <Unavailable message={error} />
          </div>
        )}

        {!items && !error && (
          <p className="my-16 text-center text-sm text-[#858779]">
            Chargement des produits...
          </p>
        )}

        {items && (
          <>
            <label className="mt-10 flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={seasonOnly}
                onChange={() => setSeasonOnly(!seasonOnly)}
              />
              Afficher seulement les produits de saison
            </label>

            <Section
              label="Anti-gaspillage"
              title="À sauver aujourd'hui"
              subtitle="De bons produits méritent une seconde chance. Découvrez les offres disponibles."
              items={shown.filter((p) => p.discounted).slice(0, 4)}
              go={go}
            />

            <Section
              label="Au fil des saisons"
              title="C'est la saison"
              subtitle="Des produits frais qui suivent le rythme de la nature et des récoltes."
              items={shown.filter((p) => p.in_season).slice(0, 4)}
              go={go}
            />

            <Section
              label="Notre sélection"
              title="Les produits du marché"
              subtitle="Explorez notre sélection de produits proposés par les producteurs locaux."
              items={shown.slice(0, 8)}
              go={go}
            />
          </>
        )}
      </div>

      <section className="mx-5 my-24 rounded-[2rem] bg-[#EAE5D8] px-7 py-14 md:mx-8 md:px-14 md:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#829276]">
              Le marché vous attend
            </span>

            <h2 className="mt-4 font-serif text-3xl leading-tight font-semibold text-[#394638] md:text-4xl">
              Et si votre prochain achat avait une histoire locale ?
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#77796D]">
              Découvrez les producteurs et les saveurs qui font la richesse de notre
              terroir.
            </p>
          </div>

          <button
            onClick={() => go("Produits")}
            className="shrink-0 rounded-full bg-[#526B4D] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#435b40]"
          >
            Découvrir les produits →
          </button>
        </div>
      </section>

      <footer className="bg-[#394638] px-7 py-12 text-[#F5F2E9] md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <p className="font-serif text-2xl font-semibold">
                panier<span className="text-[#B9C5AA]">local</span>.
              </p>

              <p className="mt-4 max-w-sm text-sm leading-7 text-[#D4DACD]">
                Le lien entre les producteurs locaux et les consommateurs en Algérie. Des
                produits frais, une consommation plus proche et plus responsable.
              </p>
            </div>

            <div className="md:text-right">
              <p className="font-serif text-xl italic text-[#C7D1BB]">
                Le goût du local.
              </p>

              <p className="mt-4 text-sm text-[#D4DACD]">
                Projet de génie logiciel 2025/2026
              </p>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 text-xs text-[#B9C5AA]">
            © 2026 PanierLocal. Tous droits réservés.
          </div>
        </div>
      </footer>
    </main>
  );
}

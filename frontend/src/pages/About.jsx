import { useStore } from "../store";

const PRINCIPLES = [
  ["Savoir d’où ça vient", "Chaque produit est rattaché à un producteur."],
  ["Un seul panier", "Vous commandez chez plusieurs producteurs en une fois."],
  [
    "Moins de gaspillage",
    "Certains produits frais sont remisés pour être vendus à temps.",
  ],
];

export default function About({ go }) {
  const user = useStore((s) => s.user);

  return (
    <div className="space-y-20 py-6 text-[#2B362E]">
      <section className="grid items-center gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="text-4xl font-extrabold leading-tight text-[#244C3C] md:text-5xl">
            Entre le champ et la table, le chemin peut être court.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8">
            PanierLocal met en relation les petits producteurs algériens et les personnes
            qui cuisinent leurs fruits et légumes. On voit qui vend, on choisit, et chaque
            producteur prépare sa part de la commande.
          </p>
        </div>
        <img
          src="/images/tomate.jpg"
          alt="Caisses de tomates fraîchement récoltées"
          className="h-[28rem] w-full rounded-3xl object-cover md:col-span-5"
        />
      </section>

      <section className="grid gap-8 md:grid-cols-12">
        <h2 className="text-2xl font-extrabold text-[#244C3C] md:col-span-4">
          Ce qui compte pour nous
        </h2>
        <dl className="divide-y divide-[#DDE5DF] border-y border-[#DDE5DF] md:col-span-8">
          {PRINCIPLES.map(([title, text]) => (
            <div key={title} className="grid gap-2 py-6 sm:grid-cols-2">
              <dt className="font-bold">{title}</dt>
              <dd className="leading-7 text-[#5F6B63]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#244C3C] p-8 text-white md:p-12">
        <p className="max-w-md text-2xl font-bold">
          Envie de voir ce qu’il y a au marché ?
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => go("Produits")}
            className="rounded-full bg-white px-6 py-3 font-bold text-[#244C3C]"
          >
            Voir les produits
          </button>
          {!user && (
            <button
              onClick={() => go("Connexion")}
              className="rounded-full border border-white/50 px-6 py-3 font-bold"
            >
              Vendre ma récolte
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

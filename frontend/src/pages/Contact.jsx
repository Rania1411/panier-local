import { useState } from "react";

const FAQ = [
  [
    "Puis-je commander chez plusieurs producteurs ?",
    "Oui. Vous validez un seul panier et chaque producteur reçoit sa partie.",
  ],
  [
    "Comment suivre ma commande ?",
    "Connectez-vous puis ouvrez la page Commandes pour voir le statut de chaque lot.",
  ],
  [
    "Comment vendre sur PanierLocal ?",
    "Créez un compte producteur, puis ajoutez vos produits dans Mes produits.",
  ],
];

const field =
  "mt-1 block w-full rounded-lg border border-[#CBD6CE] bg-white px-4 py-3 font-normal outline-none focus:border-[#244C3C]";

export default function Contact() {
  const [notice, setNotice] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setNotice("L’envoi de messages n’est pas encore disponible.");
  }

  return (
    <div className="space-y-16 py-6 text-[#2B362E]">
      <section className="grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-5">
        <img
          src="/images/hero.jpg"
          alt="Cagettes d’oranges au marché"
          className="h-56 w-full object-cover md:col-span-2 md:h-full"
        />
        <form onSubmit={handleSubmit} className="space-y-5 p-7 md:col-span-3 md:p-12">
          <div>
            <h1 className="text-3xl font-extrabold text-[#244C3C]">Écrivez-nous</h1>
            <p className="mt-2 text-[#5F6B63]">
              Une question sur un produit ou une commande ? Expliquez-nous.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block font-bold">
              Nom complet
              <input name="name" autoComplete="name" required className={field} />
            </label>
            <label className="block font-bold">
              Adresse email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className={field}
              />
            </label>
          </div>
          <label className="block font-bold">
            Message
            <textarea name="message" rows="5" required className={field} />
          </label>
          {notice && (
            <p role="status" className="rounded-lg bg-[#E5F0E8] p-3">
              {notice}
            </p>
          )}
          <button className="rounded-full bg-[#244C3C] px-7 py-3 font-bold text-white">
            Envoyer le message
          </button>
        </form>
      </section>

      <section className="mx-auto max-w-3xl">
        <h2 className="mb-4 text-2xl font-extrabold text-[#244C3C]">
          Questions fréquentes
        </h2>
        {FAQ.map(([question, answer]) => (
          <details key={question} className="border-b border-[#DDE5DF] py-4">
            <summary className="cursor-pointer font-bold">{question}</summary>
            <p className="mt-2 leading-7 text-[#5F6B63]">{answer}</p>
          </details>
        ))}
      </section>
    </div>
  );
}

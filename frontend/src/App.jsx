import { useEffect, useState } from "react";
import { api } from "./api";
import ErrorBoundary from "./ErrorBoundary.jsx";
import Cart from "./pages/Cart.jsx";
import Catalog from "./pages/Catalog.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import MyProducts from "./pages/MyProducts.jsx";
import Orders from "./pages/Orders.jsx";
import Categories from "./pages/Categories.jsx";
import Producers from "./pages/Producers.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import { useStore } from "./store";

export default function App() {
  const { user, cart, slow, expired, logout } = useStore();
  const [page, setPage] = useState("Accueil");
  const [search, setSearch] = useState("");

  // Wake the server as soon as the site opens
  useEffect(() => {
    api("/health").catch(() => {});
  }, []);

  const pages = {
    Accueil: Home,
    Produits: Catalog,
    Catégories: Categories,
    Producteurs: Producers,
    "À propos": About,
    Contact: Contact,
  };

  if (user?.role === "CLIENT") pages.Panier = Cart;
  if (user?.role === "PRODUCTEUR") pages["Mes produits"] = MyProducts;
  if (user) pages.Commandes = Orders;
  else pages.Connexion = Login;

  const current = pages[page] ? page : expired ? "Connexion" : "Accueil";
  const Page = pages[current];

  return (
    <div className="min-h-screen bg-[#F8FAF8]">
      <header className="bg-[#244C3C] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <button onClick={() => setPage("Accueil")} className="flex items-center gap-3">
            <span className="text-2xl font-extrabold tracking-tight">
              Panier<span className="text-[#B8D5C0]">Local</span>
              <span className="text-[#E7B66A]">.</span>
            </span>
          </button>

          <div className="w-full flex-1 md:max-w-md">
            <input
              type="search"
              aria-label="Rechercher un produit"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage("Produits");
              }}
              className="w-full rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm text-white outline-none transition placeholder:text-white/60 focus:border-[#B8D5C0] focus:bg-white/15"
            />
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B8D5C0] font-bold text-[#244C3C]">
                {user.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <p className="text-xs text-[#B8D5C0]">Bienvenue</p>
                <p className="font-semibold">{user.name}</p>
              </div>
            </div>
          )}
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 border-t border-white/10 px-4 py-4 text-sm font-semibold md:gap-x-9">
          {Object.keys(pages).map((name) => (
            <button
              key={name}
              onClick={() => setPage(name)}
              className={`relative py-2 transition-colors ${
                current === name ? "text-white" : "text-[#C2D5C6] hover:text-white"
              }`}
            >
              {name}

              {name === "Panier" && (
                <span className="ml-1 rounded-full bg-[#B8D5C0] px-2 py-0.5 text-xs font-bold text-[#244C3C]">
                  {Object.keys(cart).length}
                </span>
              )}

              {current === name && (
                <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-[#E7B66A]" />
              )}
            </button>
          ))}

          {user && (
            <button
              onClick={() => {
                logout();
                setPage("Accueil");
              }}
              className="py-2 text-[#C2D5C6] transition hover:text-white"
            >
              Déconnexion
            </button>
          )}
        </nav>
      </header>

      {slow && (
        <p
          role="status"
          className="bg-[#E5F0E8] px-4 py-3 text-center text-sm font-medium text-[#244C3C]"
        >
          Le serveur se réveille, patientez quelques secondes…
        </p>
      )}

      <main className="mx-auto max-w-7xl px-6 py-8">
        {expired && !user && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
            Session expirée. Reconnectez-vous.
          </p>
        )}
        <ErrorBoundary key={current}>
          <Page go={setPage} search={search} />
        </ErrorBoundary>
      </main>
    </div>
  );
}

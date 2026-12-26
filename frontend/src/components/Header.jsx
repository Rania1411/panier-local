export default function Header({ go }) {
  const links = ["Accueil", "Produits"];

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e6dc] bg-[#FFFEFA]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <button onClick={() => go("Accueil")} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EDDF]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-6 w-6 text-[#526B4D]"
            >
              <path d="M12 21V11" />
              <path d="M12 14C5 14 4 8 4 8s6-2 8 6Z" />
              <path d="M12 11c0-6 7-7 7-7s1 7-7 7Z" />
            </svg>
          </div>

          <span className="text-xl font-bold tracking-tight text-[#394638]">
            panier<span className="font-medium text-[#829276]">local</span>.
          </span>
        </button>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <button
              key={link}
              onClick={() => go(link)}
              className="text-sm font-medium text-[#77796D] transition hover:text-[#526B4D]"
            >
              {link}
            </button>
          ))}
        </nav>

        <button
          onClick={() => go("Produits")}
          className="rounded-full bg-[#526B4D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#435B40]"
        >
          Explorer le marché →
        </button>
      </div>
    </header>
  );
}

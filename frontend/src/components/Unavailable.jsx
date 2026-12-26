export default function Unavailable({ message }) {
  return (
    <div
      role="alert"
      className="grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2"
    >
      <img src="/images/orange.jpg" alt="" className="h-72 w-full object-cover md:h-96" />
      <div className="flex flex-col items-start justify-center gap-4 p-8">
        <h2 className="text-2xl font-extrabold text-[#244C3C]">
          Les produits ne sont pas disponibles
        </h2>
        <p className="text-[#78847B]">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-full bg-[#244C3C] px-6 py-3 font-bold text-white"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}

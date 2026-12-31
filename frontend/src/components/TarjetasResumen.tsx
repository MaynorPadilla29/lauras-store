interface Item {
  titulo: string;
  valor: string;
  tono?: "bueno" | "malo";
}

export default function TarjetasResumen({ items }: { items: Item[] }) {
  return (
    <div className="evitar-corte mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((i) => (
        <div key={i.titulo} className="rounded-xl border border-arena bg-marfil px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-taupe">{i.titulo}</p>
          <p
            className={`font-titulo text-xl ${
              i.tono === "malo" ? "text-red-700" : i.tono === "bueno" ? "text-green-800" : ""
            }`}
          >
            {i.valor}
          </p>
        </div>
      ))}
    </div>
  );
}
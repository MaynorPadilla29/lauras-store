import { MESES, mesActual } from "../data/formato";

const CAMPO =
  "rounded-xl border border-dorado/50 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";

  interface Props {
  valor: string;
  onCambio: (mes: string) => void;
}

export default function SelectorMes({ valor, onCambio }: Props) {
  const [anio, mes] = valor.split("-");
  const anioActual = Number(mesActual().slice(0, 4));
  const anios = Array.from(
    { length: Math.max(anioActual, 2026) - 2026 + 1 },
    (_, i) => 2026 + i,
  );

  return (
    <div className="flex items-end gap-2">
      <div>
        <label htmlFor="sel-mes" className="block text-xs text-taupe">
          Mes
        </label>
        <select
          id="sel-mes"
          value={mes}
          onChange={(e) => onCambio(`${anio}-${e.target.value}`)}
          className={CAMPO}
        >
          {MESES.map((nombre, i) => (
            <option key={nombre} value={String(i + 1).padStart(2, "0")}>
              {nombre}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sel-anio" className="block text-xs text-taupe">
          Año
        </label>
        <select
          id="sel-anio"
          value={anio}
          onChange={(e) => onCambio(`${e.target.value}-${mes}`)}
          className={CAMPO}
        >
          {anios.map((a) => (
            <option key={a} value={String(a)}>
              {a}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
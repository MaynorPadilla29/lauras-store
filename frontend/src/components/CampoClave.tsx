import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import ErrorCampo from "./ErrorCampo";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";

interface Props {
  id: string;
  valor: string;
  onCambio: (valor: string) => void;
  error: string;
  autoComplete?: "new-password" | "current-password";
}

export default function CampoClave({
  id,
  valor,
  onCambio,
  error,
  autoComplete = "new-password",
}: Props) {
  const [ver, setVer] = useState(false);

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={ver ? "text" : "password"}
          autoComplete={autoComplete}
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          className={CAMPO}
        />
        <button
          type="button"
          onClick={() => setVer(!ver)}
          aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute right-2 top-[calc(50%+2px)] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-taupe transition hover:bg-arena"
        >
          {ver ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <ErrorCampo texto={error} />
    </div>
  );
}
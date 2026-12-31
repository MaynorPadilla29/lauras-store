import type { ReactNode } from "react";

interface Props {
  titulo: string;
  descripcion: string;
  derecha?: ReactNode;
}

export default function EncabezadoPagina({ titulo, descripcion, derecha }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="w-fit max-w-full">
          <h1 className="font-titulo text-3xl leading-tight">{titulo}</h1>
          <div className="mt-2 h-0.5 w-full rounded-full bg-dorado" />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-taupe">{descripcion}</p>
      </div>
      {derecha}
    </div>
  );
}
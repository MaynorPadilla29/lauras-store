interface Props {
  secciones: string[]
  activa: string
  alElegir: (seccion: string) => void
}

export default function FiltroSecciones({ secciones, activa, alElegir }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-5 [scrollbar-width:none] md:justify-center">
      {secciones.map((s) => (
        <button
          key={s}
          onClick={() => alElegir(s)}
          aria-pressed={activa === s}
          className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
            activa === s
              ? 'bg-negro-calido text-marfil shadow-md'
              : 'border border-arena bg-white text-negro-calido hover:border-dorado'
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  )
}
interface Props {
  secciones: string[]
  activa: string
  alElegir: (seccion: string) => void
}

export default function FiltroSecciones({ secciones, activa, alElegir }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-4 [scrollbar-width:none]">
      {secciones.map((s) => (
        <button
          key={s}
          onClick={() => alElegir(s)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm ${
            activa === s ? 'bg-negro-calido text-marfil' : 'bg-arena text-negro-calido'
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  )
}
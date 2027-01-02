import { MessageCircle } from 'lucide-react'
import { NEGOCIO } from '../data/negocio'

interface Props {
  pieza: string
  compacto?: boolean
}

export default function BotonWhatsApp({ pieza, compacto = false }: Props) {
  const mensaje = `Hola, me interesa esta pieza: ${pieza}`
  const enlace = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`

  if (compacto) {
    return (
      <a
        href={enlace}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-negro-calido py-2 text-sm font-semibold text-marfil transition hover:bg-dorado"
      >
        <MessageCircle size={16} />
        Consultar
      </a>
    )
  }

  return (
    <div className="mt-6 rounded-2xl border border-dorado/30 bg-white p-5 text-center shadow-sm">
      <p className="text-sm text-taupe">
        ¿Te gustó esta pieza? Consulta disponibilidad y todos los detalles.
      </p>
      <a
        href={enlace}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-2 rounded-full bg-negro-calido px-8 py-3 font-semibold text-marfil transition hover:bg-dorado"
      >
        <MessageCircle size={18} />
        Consultar por WhatsApp
      </a>
    </div>
  )
}
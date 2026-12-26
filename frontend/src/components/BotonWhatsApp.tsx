import { NEGOCIO } from '../data/negocio'

export default function BotonWhatsApp({ pieza }: { pieza: string }) {
  const mensaje = `Hola, me interesa esta pieza: ${pieza}`
  const enlace = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`

  return (
    <div className="mt-6 rounded-2xl bg-arena p-5 text-center">
      <p className="text-sm text-taupe">
        ¿Te gustó esta pieza? Consulta disponibilidad y todos los detalles.
      </p>
      <a
        href={enlace}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block rounded-full bg-negro-calido px-8 py-3 font-semibold text-marfil transition hover:bg-dorado"
      >
        Consultar por WhatsApp
      </a>
    </div>
  )
}
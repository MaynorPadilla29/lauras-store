import { CreditCard, MapPin } from 'lucide-react'
import { NEGOCIO } from '../data/negocio'

export default function Visitanos() {
  return (
    <section id="ubicacion" className="scroll-mt-16 bg-arena/60">
      <div className="mx-auto max-w-3xl px-6 py-14">
        <h2 className="text-center font-titulo text-3xl md:text-4xl">Visítanos</h2>
        <div className="mx-auto my-5 h-0.5 w-16 bg-dorado" />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-arena bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold">
              <MapPin size={18} className="text-dorado" />
              Dirección
            </h3>
            <p className="mt-3 text-sm text-taupe">{NEGOCIO.direccion}</p>
            <a
              href={NEGOCIO.enlaceMapa}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block rounded-full bg-negro-calido px-5 py-2 text-sm text-marfil transition hover:bg-dorado"
            >
              Cómo llegar
            </a>
          </div>

          <div className="rounded-2xl border border-arena bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold">
              <CreditCard size={18} className="text-dorado" />
              Pagos y política
            </h3>
            <p className="mt-3 text-sm text-taupe">
              Aceptamos efectivo o POS (tarjeta) en tienda. Sin devoluciones: revisa con calma tu
              pieza antes de pagar.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
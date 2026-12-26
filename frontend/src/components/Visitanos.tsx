import { NEGOCIO } from '../data/negocio'

export default function Visitanos() {
  return (
    <section id="ubicacion" className="mx-auto max-w-3xl scroll-mt-16 px-6 pb-12 pt-6">
      <h2 className="text-center font-titulo text-3xl">Visítanos</h2>
      <div className="mx-auto my-5 h-px w-16 bg-dorado" />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-arena p-5">
          <h3 className="font-semibold">Dirección</h3>
          <p className="mt-2 text-sm text-taupe">{NEGOCIO.direccion}</p>
          <a
            href={NEGOCIO.enlaceMapa}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block rounded-full bg-negro-calido px-5 py-2 text-sm text-marfil"
          >
            Cómo llegar
          </a>
        </div>

        <div className="rounded-2xl border border-taupe/30 p-5">
          <h3 className="font-semibold">Pagos y política</h3>
          <p className="mt-2 text-sm text-taupe">
            Aceptamos efectivo o POS (tarjeta) en tienda. Sin devoluciones: revisa
            con calma tu pieza antes de pagar.
          </p>
        </div>
      </div>
    </section>
  )
}
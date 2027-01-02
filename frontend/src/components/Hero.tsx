import { NEGOCIO } from '../data/negocio'

const CATEGORIAS = ['Ropa', 'Calzado', 'Gorras', 'Accesorios']

export default function Hero() {
  return (
    <section
      id="inicio"
      className="relative scroll-mt-16 overflow-hidden bg-negro-calido text-marfil"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(180,154,90,0.25),_transparent_60%)]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-dorado/10" />

      <div className="relative mx-auto max-w-3xl px-6 py-16 text-center md:py-24">
        <p className="text-xs uppercase tracking-[0.3em] text-dorado">
          Choloma, Cortés · Más de 13 años
        </p>
        <h1 className="mt-4 font-titulo text-4xl leading-tight md:text-6xl">
          Piezas escogidas para toda la familia
        </h1>
        <div className="mx-auto my-6 h-0.5 w-16 bg-dorado" />
        <p className="mx-auto max-w-xl text-marfil/80">
          Ropa, calzado, gorras y accesorios para ella, para él y para todos. Mira lo que tenemos
          y escríbenos por WhatsApp.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {CATEGORIAS.map((c) => (
            <span
              key={c}
              className="rounded-full border border-dorado/40 px-3 py-1 text-xs tracking-wide text-marfil/80"
            >
              {c}
            </span>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#piezas"
            className="rounded-full bg-dorado px-8 py-3 font-semibold text-negro-calido transition hover:bg-marfil"
          >
            Ver piezas
          </a>
          <a
            href={`https://wa.me/${NEGOCIO.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-marfil/40 px-8 py-3 font-semibold text-marfil transition hover:border-dorado hover:text-dorado"
          >
            Escríbenos
          </a>
        </div>
      </div>
    </section>
  )
}
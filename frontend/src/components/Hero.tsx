export default function Hero() {
  return (
    <section id="inicio" className="scroll-mt-16 bg-negro-calido text-marfil">
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-dorado">
          Choloma, Cortés · Más de 13 años
        </p>
        <h1 className="mt-4 font-titulo text-4xl leading-tight md:text-5xl">
          Piezas escogidas para toda la familia
        </h1>
        <div className="mx-auto my-6 h-px w-16 bg-dorado" />
        <p className="text-marfil/80">
          Ropa, calzado, gorras y accesorios para ella, para él y para todos.
          Mira lo que tenemos y escríbenos por WhatsApp.
        </p>
        <a
          href="#piezas"
          className="mt-8 inline-block rounded-full bg-dorado px-8 py-3 font-semibold text-negro-calido transition hover:bg-marfil"
        >
          Ver piezas
        </a>
      </div>
    </section>
  )
}
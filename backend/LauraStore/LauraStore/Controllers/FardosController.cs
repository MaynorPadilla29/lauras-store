using System.Security.Claims;
using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using LauraStore.Models.Enums;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/fardos")]
[Authorize(Roles = "Administrador")]
public class FardosController(AppDbContext db) : ControllerBase
{
    private const int MaxLineas = 30;
    private const decimal PrecioMaximo = 50_000m;
    private const int MaxCantidad = 9_999;

    private int UsuarioActualId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static FardoDto Mapear(Fardo f)
    {
        var piezas = f.Piezas
            .OrderBy(p => p.Precio)
            .Select(p => new FardoPiezaDto(p.Precio, p.Cantidad, p.Precio * p.Cantidad))
            .ToList();

        var totalPiezas = piezas.Sum(p => p.Cantidad);
        var valor = piezas.Sum(p => p.Subtotal);

        return new FardoDto(
            f.Id, f.GastoId, f.Gasto.Fecha, f.Tipo, f.Gasto.Monto,
            f.PiezasMerma, totalPiezas, valor, valor - f.Gasto.Monto,
            f.Nota, f.FechaClasificacion, f.Gasto.Estado,
            f.Gasto.NumeroFactura, f.Gasto.Rtn, f.Gasto.FotoUrl, piezas);
    }

    [HttpGet]
    public async Task<ActionResult<ListaFardosDto>> Listar(
        [FromQuery] DateOnly? desde,
        [FromQuery] DateOnly? hasta,
        [FromQuery] TipoFardo? tipo,
        CancellationToken ct)
    {
        var hoy = HoraHonduras.Hoy();
        var d = desde ?? new DateOnly(hoy.Year, hoy.Month, 1);
        var h = hasta ?? hoy;

        if (d > h)
            return BadRequest(new { error = "La fecha inicial no puede ser mayor que la final." });

        var consulta = db.Fardos.AsNoTracking()
            .Include(f => f.Gasto)
            .Include(f => f.Piezas)
            .Where(f => f.Gasto.Fecha >= d && f.Gasto.Fecha <= h);

        if (tipo is not null)
            consulta = consulta.Where(f => f.Tipo == tipo);

        var fardos = await consulta
            .OrderByDescending(f => f.Gasto.Fecha)
            .ThenByDescending(f => f.Id)
            .ToListAsync(ct);

        var lista = fardos.Select(Mapear).ToList();
        var activos = lista.Where(f => f.EstadoGasto == EstadoGasto.Activo).ToList();

        return new ListaFardosDto(
            d, h, activos.Sum(f => f.Costo), activos.Sum(f => f.ValorProyectado), lista);
    }

    [HttpPost]
    public async Task<IActionResult> Crear(CrearFardoRequest req, CancellationToken ct)
    {
        var costo = decimal.Round(req.CostoTotal, 2);
        var nota = ValidacionGasto.Texto(req.Nota);
        var factura = ValidacionGasto.Texto(req.NumeroFactura);
        var rtn = ValidacionGasto.Texto(req.Rtn);

        var error = ValidacionGasto.Validar(req.Fecha, costo, null, factura, rtn);
        if (error is not null)
            return BadRequest(new { error });

        if (nota is { Length: > 200 })
            return BadRequest(new { error = "La nota admite máximo 200 caracteres." });

        if (req.PiezasMerma < 0 || req.PiezasMerma > MaxCantidad)
            return BadRequest(new { error = $"La merma debe estar entre 0 y {MaxCantidad}." });

        if (req.FechaClasificacion is { } fc && fc > HoraHonduras.Hoy())
            return BadRequest(new { error = "La fecha de clasificación no puede ser futura." });

        var lineas = req.Piezas ?? [];
        if (lineas.Count == 0 || lineas.Count > MaxLineas)
            return BadRequest(new { error = $"Agrega entre 1 y {MaxLineas} rangos de precio." });

        var piezas = new List<FardoPieza>();
        foreach (var l in lineas)
        {
            var precio = decimal.Round(l.Precio, 2);

            if (precio <= 0 || precio > PrecioMaximo)
                return BadRequest(new { error = $"El precio debe estar entre 0.01 y L{PrecioMaximo:N0}." });

            if (l.Cantidad < 1 || l.Cantidad > MaxCantidad)
                return BadRequest(new { error = $"La cantidad debe estar entre 1 y {MaxCantidad}." });

            if (piezas.Any(p => p.Precio == precio))
                return BadRequest(new
                {
                    error = $"El precio L{precio:N2} está repetido; suma las cantidades en una sola línea."
                });

            piezas.Add(new FardoPieza { Precio = precio, Cantidad = l.Cantidad });
        }

        var usuarioId = UsuarioActualId();
        var ahora = DateTime.UtcNow;

        var gasto = new Gasto
        {
            Fecha = req.Fecha,
            Categoria = CategoriaGasto.Fardo,
            Monto = costo,
            Descripcion = $"Fardo {req.Tipo}",
            NumeroFactura = factura,
            Rtn = rtn,
            Estado = EstadoGasto.Activo,
            CreadoPorId = usuarioId,
            CreadoEn = ahora
        };

        var fardo = new Fardo
        {
            Gasto = gasto,
            Tipo = req.Tipo,
            PiezasMerma = req.PiezasMerma,
            Nota = nota,
            FechaClasificacion = req.FechaClasificacion,
            CreadoPorId = usuarioId,
            CreadoEn = ahora,
            Piezas = piezas
        };

        var totalPiezas = piezas.Sum(p => p.Cantidad);
        var valor = piezas.Sum(p => p.Precio * p.Cantidad);

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        db.Fardos.Add(fardo);
        await db.SaveChangesAsync(ct);

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            Accion = "CrearFardo",
            Entidad = "Fardo",
            EntidadId = fardo.Id,
            Fecha = ahora,
            Detalle = $"{req.Tipo}; costo L{costo:N2}; piezas {totalPiezas}; valor proyectado L{valor:N2}"
        });
        await db.SaveChangesAsync(ct);

        await tx.CommitAsync(ct);

        return Created($"/api/fardos/{fardo.Id}", new { id = fardo.Id, gastoId = gasto.Id });
    }

    private static (List<FardoPieza>? Piezas, string? Error) ConstruirPiezas(
    List<FardoPiezaRequest>? lineas)
    {
        lineas ??= [];
        if (lineas.Count == 0 || lineas.Count > MaxLineas)
            return (null, $"Agrega entre 1 y {MaxLineas} rangos de precio.");

        var piezas = new List<FardoPieza>();
        foreach (var l in lineas)
        {
            var precio = decimal.Round(l.Precio, 2);

            if (precio <= 0 || precio > PrecioMaximo)
                return (null, $"El precio debe estar entre 0.01 y L{PrecioMaximo:N0}.");

            if (l.Cantidad < 1 || l.Cantidad > MaxCantidad)
                return (null, $"La cantidad debe estar entre 1 y {MaxCantidad}.");

            if (piezas.Any(p => p.Precio == precio))
                return (null, $"El precio L{precio:N2} está repetido; suma las cantidades en una sola línea.");

            piezas.Add(new FardoPieza { Precio = precio, Cantidad = l.Cantidad });
        }

        return (piezas, null);
    }

    private static string Resumen(IEnumerable<FardoPieza> piezas) =>
        string.Join(", ", piezas
            .OrderBy(p => p.Precio)
            .Select(p => $"{p.Cantidad}xL{p.Precio:0.##}"));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(
        int id, ActualizarFardoRequest req, CancellationToken ct)
    {
        var fardo = await db.Fardos
            .Include(f => f.Gasto)
            .Include(f => f.Piezas)
            .FirstOrDefaultAsync(f => f.Id == id, ct);

        if (fardo is null)
            return NotFound(new { error = "Fardo no encontrado." });

        if (fardo.Gasto.Estado == EstadoGasto.Anulado)
            return Conflict(new { error = "El fardo está anulado y no se puede editar." });

        var nota = ValidacionGasto.Texto(req.Nota);
        if (nota is { Length: > 200 })
            return BadRequest(new { error = "La nota admite máximo 200 caracteres." });

        if (req.PiezasMerma < 0 || req.PiezasMerma > MaxCantidad)
            return BadRequest(new { error = $"La merma debe estar entre 0 y {MaxCantidad}." });

        if (req.FechaClasificacion is { } fc && fc > HoraHonduras.Hoy())
            return BadRequest(new { error = "La fecha de clasificación no puede ser futura." });

        var (nuevas, error) = ConstruirPiezas(req.Piezas);
        if (error is not null)
            return BadRequest(new { error });

        var antes = $"{Resumen(fardo.Piezas)}; merma {fardo.PiezasMerma}";

        foreach (var existente in fardo.Piezas.ToList())
        {
            var nueva = nuevas!.FirstOrDefault(p => p.Precio == existente.Precio);
            if (nueva is null)
                db.FardoPiezas.Remove(existente);
            else
                existente.Cantidad = nueva.Cantidad;
        }

        var preciosActuales = fardo.Piezas.Select(p => p.Precio).ToHashSet();
        foreach (var nueva in nuevas!.Where(p => !preciosActuales.Contains(p.Precio)))
            fardo.Piezas.Add(nueva);

        fardo.Tipo = req.Tipo;
        fardo.PiezasMerma = req.PiezasMerma;
        fardo.FechaClasificacion = req.FechaClasificacion;
        fardo.Nota = nota;

        var detalle = $"Antes: {antes}. Después: {Resumen(nuevas!)}; merma {req.PiezasMerma}";

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "EditarFardo",
            Entidad = "Fardo",
            EntidadId = fardo.Id,
            Fecha = DateTime.UtcNow,
            Detalle = detalle.Length > 500 ? detalle[..500] : detalle
        });

        await db.SaveChangesAsync(ct);
        return Ok(Mapear(fardo));
    }
}